import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';

async function fixture() {
  const { sitePages } = await import('../assets/js/site-structure.js');
  const root = await mkdtemp(join(tmpdir(), 'munmun-chrome-'));
  for (const page of sitePages) {
    const file = join(root, page.file);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, '<!-- site-header:start -->old header<!-- site-header:end --><main>KEEP MAIN</main><!-- site-footer:start -->old footer<!-- site-footer:end -->' + (page.id === 'contact' ? '<!-- contact-channels:start -->old cards<!-- contact-channels:end -->' : ''));
  }
  return root;
}

test('check mode detects drift without writing, write mode preserves main content and becomes idempotent', async () => {
  const { syncSiteChrome } = await import('../scripts/sync-site-chrome.mjs');
  const root = await fixture();
  try {
    const file = join(root, 'index.html');
    const original = await readFile(file, 'utf8');
    const check = await syncSiteChrome({ projectRoot: root, check: true });
    assert.ok(check.errors.some(error => error.includes('index.html')));
    assert.equal(await readFile(file, 'utf8'), original);
    assert.deepEqual((await syncSiteChrome({ projectRoot: root, check: false })).errors, []);
    assert.match(await readFile(file, 'utf8'), /<main>KEEP MAIN<\/main>/);
    assert.deepEqual((await syncSiteChrome({ projectRoot: root, check: true })).errors, []);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('missing, duplicate, or nested generated markers prevent every write', async () => {
  const { syncSiteChrome } = await import('../scripts/sync-site-chrome.mjs');
  const root = await fixture();
  try {
    const file = join(root, 'index.html');
    const other = join(root, 'nmunjai/index.html');
    const before = await readFile(other, 'utf8');
    for (const invalid of [
      '<main>NO MARKERS</main>',
      '<!-- site-header:start --><!-- site-header:start --><!-- site-header:end --><!-- site-footer:start --><!-- site-footer:end -->',
      '<!-- site-footer:start --><main>KEEP MAIN</main><!-- site-header:start -->old header<!-- site-header:end --><!-- site-footer:end -->',
    ]) {
      await writeFile(file, invalid);
      const result = await syncSiteChrome({ projectRoot: root, check: false });
      assert.ok(result.errors.length > 0);
      assert.equal(await readFile(file, 'utf8'), invalid);
      assert.equal(await readFile(other, 'utf8'), before);
    }
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('footer fallback escapes configured attributes and does not turn invalid values into links', async () => {
  const { renderSiteFooter } = await import('../scripts/lib/site-chrome.mjs');
  const html = renderSiteFooter('home', { instagramUrl: 'https://instagram.com/account?tag="hello"&x=1', contactEmail: null, tiktokUrl: null });
  assert.match(html, /&quot;hello&quot;&amp;x=1/);
  assert.doesNotMatch(html, /href="#"/);
  assert.doesNotMatch(html, /mailto:/);
});
