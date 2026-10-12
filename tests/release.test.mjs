import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const slots = ['hero-product', 'meet-product', 'step-press', 'step-brush', 'step-go', 'moment-commute', 'moment-classes', 'moment-presentation', 'moment-friends', 'story-team'];
const config = { waitlistUrl: 'https://example.org/signup', contactEmail: 'team@example.org', instagramUrl: 'https://instagram.com/example/', tiktokUrl: 'https://tiktok.com/@example' };
const imageMarkup = slots.map(slot => `<figure class="asset-media" data-asset-slot="${slot}"><img src="assets/images/${slot}.webp" alt="Approved photograph" data-i18n-alt="image.${slot}" width="800" height="1000"></figure>`).join('');

test('the updated placeholder preview reports two missing destinations and ten unreplaced slots', async () => {
  const { collectReleaseIssues } = await import('../scripts/check-release.mjs');
  const { siteConfig } = await import('../assets/js/site-config.js');
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const issues = collectReleaseIssues(html, siteConfig);
  assert.equal(issues.filter(issue => issue.startsWith('Destination:')).length, 2);
  assert.equal(issues.filter(issue => issue.startsWith('Image slot:')).length, 10);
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
  const root = await mkdtemp(join(tmpdir(), 'freshher-release-'));
  try {
    await mkdir(join(root, 'assets/images'), { recursive: true });
    await writeFile(join(root, 'assets/images/product.webp'), 'file-existence fixture, not a decodable image');
    await writeFile(join(root, 'README.md'), 'not deployed');
    await writeFile(join(root, 'assets/document.html'), 'not an image');
    assert.equal(await validateImageFile('assets/images/product.webp', root), null);
    for (const source of ['./', '#hero', 'README.md', 'docs/qa/freshher-prelaunch.md', 'assets/images/', 'assets/document.html', 'assets/../README.md', 'assets/%2e%2e/README.md', 'assets/images/missing.webp', 'https://example.org/product.webp']) {
      assert.ok(await validateImageFile(source, root), `reject ${source}`);
    }
  } finally { await rm(root, { recursive: true, force: true }); }
});
