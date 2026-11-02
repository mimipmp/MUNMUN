import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('wardrobe release status distinguishes prototype art from owner-approved final art', async () => {
  const { collectWardrobeReleaseIssues } = await import('../scripts/check-release.mjs');
  assert.equal(collectWardrobeReleaseIssues({ artworkStatus: 'draft' }).length, 1);
  assert.deepEqual(collectWardrobeReleaseIssues({ artworkStatus: 'final' }), []);
});

test('mascot page root-relative image paths retain image-file and containment validation', async () => {
  const { validateImageFile } = await import('../scripts/check-release.mjs');
  const projectRoot = new URL('../', import.meta.url);
  const { fileURLToPath } = await import('node:url');
  assert.equal(await validateImageFile('/assets/images/nmunjai/base.png', fileURLToPath(projectRoot)), null);
  for (const path of ['/assets/images/nmunjai/missing-layer.png', '/assets/../../README.md', '/assets/%2e%2e/README.md']) assert.ok(await validateImageFile(path, fileURLToPath(projectRoot)));
});

const slots = ['hero-product', 'meet-product', 'step-press', 'step-brush', 'step-go', 'moment-commute', 'moment-classes', 'moment-presentation', 'moment-friends', 'story-team'];
const config = { waitlistUrl: 'https://example.org/signup', contactEmail: 'team@example.org', instagramUrl: 'https://instagram.com/example/', tiktokUrl: 'https://tiktok.com/@example' };
const imageMarkup = slots.map(slot => `<figure class="asset-media" data-asset-slot="${slot}"><img src="assets/images/${slot}.webp" alt="Approved photograph" data-i18n-alt="image.${slot}" width="800" height="1000"></figure>`).join('');

test('the selected-photo preview reserves only product views and Press', async () => {
  const { collectReleaseIssues } = await import('../scripts/check-release.mjs');
  const { siteConfig } = await import('../assets/js/site-config.js');
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const issues = collectReleaseIssues(html, siteConfig);
  assert.equal(issues.filter(issue => issue.startsWith('Destination:')).length, 0);
  assert.deepEqual(issues.filter(issue => issue.startsWith('Image slot:')).map(issue => issue.split(' ')[2]), ['hero-product', 'meet-product', 'step-press']);
});

test('complete destinations and properly labeled replacement images pass structural release checks', async () => {
  const { collectReleaseIssues } = await import('../scripts/check-release.mjs');
  assert.deepEqual(collectReleaseIssues(imageMarkup, config), []);
});

test('missing, duplicated, still-labeled, and unlabeled image slots fail release checks', async () => {
  const { collectReleaseIssues } = await import('../scripts/check-release.mjs');
  const variants = [
    imageMarkup.replace(/<figure[^>]+hero-product[\s\S]*?<\/figure>/, ''),
    imageMarkup + '<figure data-asset-slot="hero-product"><img src="assets/images/hero.webp" alt="Product"></figure>',
    imageMarkup.replace('class="asset-media"', 'class="asset-placeholder"'),
    imageMarkup.replace('alt="Approved photograph"', 'alt=""'),
  ];
  for (const html of variants) assert.ok(collectReleaseIssues(html, config).some(issue => issue.includes('hero-product')));
});

test('release image files must exist inside deployed assets and must not be directories or documents', async () => {
  const { validateImageFile } = await import('../scripts/check-release.mjs');
  const root = await mkdtemp(join(tmpdir(), 'munmun-release-'));
  try {
    await mkdir(join(root, 'assets/images'), { recursive: true });
    await writeFile(join(root, 'assets/images/product.webp'), 'file-existence fixture, not a decodable image');
    await writeFile(join(root, 'README.md'), 'not deployed');
    await writeFile(join(root, 'assets/document.html'), 'not an image');
    assert.equal(await validateImageFile('assets/images/product.webp', root), null);
    for (const source of ['./', '#hero', 'README.md', 'docs/qa/munmun-prelaunch.md', 'assets/images/', 'assets/document.html', 'assets/../README.md', 'assets/%2e%2e/README.md', 'assets/images/missing.webp', 'https://example.org/product.webp']) {
      assert.ok(await validateImageFile(source, root), `reject ${source}`);
    }
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('release comb checks require valid local model manifest and fallback assets', async () => {
  const {collectCombReleaseIssues}=await import('../scripts/check-release.mjs');
  assert.equal(typeof collectCombReleaseIssues,'function');
  const root=await mkdtemp(join(tmpdir(),'munmun-comb-release-'));
  try{
    const fs=await import('node:fs/promises');
    for(const path of ['assets/models/comb/munmun-comb-v1.glb','assets/models/comb/assembly.json','assets/images/comb/assembled-reference.jpg']){
      await mkdir(join(root,path.substring(0,path.lastIndexOf('/'))),{recursive:true});
      await fs.copyFile(path,join(root,path));
    }
    assert.deepEqual(await collectCombReleaseIssues(root),[]);
    const modelPath=join(root,'assets/models/comb/munmun-comb-v1.glb'),original=await readFile(modelPath);
    await fs.unlink(modelPath);assert.ok((await collectCombReleaseIssues(root)).some(issue=>issue.includes('GLB')));
    await writeFile(modelPath,'bad');assert.ok((await collectCombReleaseIssues(root)).some(issue=>issue.includes('GLB')));
    await writeFile(modelPath,Buffer.alloc(5*1024*1024+1));assert.ok((await collectCombReleaseIssues(root)).some(issue=>issue.includes('5 MiB')));
    await writeFile(modelPath,original);
    const manifestPath=join(root,'assets/models/comb/assembly.json'),manifest=JSON.parse(await readFile(manifestPath,'utf8'));manifest.parts.pop();
    await writeFile(manifestPath,JSON.stringify(manifest));assert.ok((await collectCombReleaseIssues(root)).some(issue=>/part/i.test(issue)));
    await fs.unlink(join(root,'assets/images/comb/assembled-reference.jpg'));assert.ok((await collectCombReleaseIssues(root)).some(issue=>issue.includes('reference image')));
  }finally{await rm(root,{recursive:true,force:true});}
});
