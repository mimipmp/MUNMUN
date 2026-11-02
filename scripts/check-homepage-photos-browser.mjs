import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createPreviewServer } from './serve.mjs';
import { translations } from '../assets/js/content.js';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.MUNMUN_PLAYWRIGHT_MODULE || 'playwright');
const output = 'output/playwright/homepage-photos/2026-11-03';
await mkdir(output, { recursive: true });
const expected = {
  'moment-commute': 12940116, 'moment-classes': 5538003,
  'moment-presentation': 7710113, 'moment-friends': 7780653,
  'step-go': 6791639, 'step-brush': 9475321, 'story-team': 6457565,
};
const manifest = JSON.parse(await readFile('docs/assets/homepage-photo-sources.json', 'utf8'));
const server = createPreviewServer();
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
let browser;
try {
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  // Photo checks do not depend on the unrelated external social providers.
  for (const host of ['www.instagram.com', 'www.tiktok.com']) {
    await context.route(`https://${host}/**`, route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Social fixture</title>' }));
  }
  const page = await context.newPage();
  const errors = [], missing = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.url().startsWith('http://127.0.0.1:') && response.status() >= 400) missing.push(response.url()); });
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  assert.equal(await page.locator('.asset-photo').count(), 7);
  assert.deepEqual(await page.locator('.asset-placeholder[data-asset-slot]').evaluateAll(xs => xs.map(x => x.dataset.assetSlot)), ['hero-product', 'meet-product', 'step-press']);
  const results = [];
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const language of ['en', 'th']) {
      await page.locator(`[data-language="${language}"]`).click();
      for (const [slot, photoId] of Object.entries(expected)) {
        const figure = page.locator(`[data-asset-slot="${slot}"]`), image = figure.locator('img');
        await figure.scrollIntoViewIfNeeded();
        await image.evaluate(x => x.decode());
        const entry = manifest.find(x => x.slot === slot);
        assert.equal(await figure.getAttribute('data-photo-id'), String(photoId));
        assert.equal(await image.getAttribute('src'), '/' + entry.deployed);
        assert.equal(await image.getAttribute('alt'), translations[language]['image.' + slot]);
        assert.deepEqual(await image.evaluate(x => [x.naturalWidth, x.naturalHeight]), [entry.width, entry.height]);
        assert.equal(await image.evaluate(x => getComputedStyle(x).objectFit), 'cover');
        assert.equal(await figure.locator('.asset-center, .asset-number, .asset-signature, [data-i18n^="placeholder."]').count(), 0);
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${width} ${language}`);
      if (width === 390 || width === 1440) {
        for (const [name, selector] of [['routine', '#how-it-works'], ['moments', '#everyday-moments'], ['story', '#our-story']]) {
          // Keep floating chrome out of section-only crops; page behavior remains unchanged.
          await page.locator(selector).screenshot({ path: `${output}/${name}-${width}-${language}.png`, animations: 'disabled', style: '.site-header, .skip-link { visibility: hidden !important; }' });
        }
      }
      results.push({ width, language, photos: 7, overflow: false });
    }
  }
  assert.deepEqual(errors, []); assert.deepEqual(missing, []);
  const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const fallback = await nojs.newPage();
  await fallback.goto(`http://127.0.0.1:${server.address().port}/`);
  for (const image of await fallback.locator('.asset-photo img').all()) { await image.scrollIntoViewIfNeeded(); await image.evaluate(x => x.decode()); }
  assert.equal(await fallback.locator('.asset-photo img').count(), 7);
  assert.equal(await fallback.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  await nojs.close();
  await writeFile(output + '/browser-results.json', JSON.stringify({ results, noJavaScript: 'pass', errors, missing }, null, 2));
  console.log('PASS: seven exact owner-selected images; three reserved placeholders; EN/TH at five widths; local images and crops; no-JavaScript fallback; no local errors.');
} finally {
  if (browser) await browser.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
