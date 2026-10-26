import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { createPreviewServer } from './serve.mjs';
import { homeSocialPosts } from '../assets/js/home-social-config.js';
import { siteConfig } from '../assets/js/site-config.js';
import { resolveSocialPost } from '../assets/js/home-social.js';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.MUNMUN_PLAYWRIGHT_MODULE || 'playwright');
const output = 'output/playwright/home-social';
await mkdir(output, { recursive: true });
const server = createPreviewServer();
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
let browser;
let checks = 0;
const pass = name => { checks++; console.log('PASS', name); };
const providerRoutes = ['https://www.instagram.com/**', 'https://www.tiktok.com/**'];

async function mockProviders(context, handler) {
  for (const pattern of providerRoutes) await context.route(pattern, handler || (route => route.fulfill({
    contentType: 'text/html',
    body: '<!doctype html><html><body style="margin:0;background:#f0f0e8;display:grid;place-items:center;height:100vh;font:16px sans-serif"><p>Provider fixture for automated layout checks</p></body></html>',
  })));
}

try {
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  await mockProviders(context);
  const page = await context.newPage();
  const errors = [];
  const missing = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400 && response.url().startsWith(base)) missing.push(response.url()); });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(base + '/');
  await page.locator('#language-controls').waitFor({ state: 'visible' });
  assert.equal(await page.locator('[data-social-frame]').count(), 2);
  for (const platform of ['instagram', 'tiktok']) {
    const frame = page.locator(`[data-social-frame="${platform}"]`);
    assert.equal(await frame.getAttribute('src'), resolveSocialPost(platform, homeSocialPosts[platform]).embedSrc);
    assert.equal(await frame.getAttribute('loading'), 'lazy');
    assert.ok(!(await frame.getAttribute('allow')).includes('autoplay'));
    assert.equal(await page.locator(`[data-social-item="${platform}"]`).getAttribute('href'), homeSocialPosts[platform].permalink);
    assert.equal(await page.locator(`#social-media [data-external="${platform}"]`).getAttribute('href'), siteConfig[platform + 'Url']);
  }
  assert.equal(await page.locator('main > section').last().getAttribute('id'), 'social-media');
  assert.deepEqual(await page.locator('[data-social-platform]').evaluateAll(nodes => nodes.map(x => x.dataset.socialPlatform)), ['instagram', 'tiktok']);
  pass('two exact selected-item frames and independent profile links precede the footer');

  await page.evaluate(async () => {
    window.originalSocialFrames = [...document.querySelectorAll('[data-social-frame]')];
    const { initHomeSocialPreviews } = await import('/assets/js/home-social.js');
    const { homeSocialPosts } = await import('/assets/js/home-social-config.js');
    initHomeSocialPreviews(document, homeSocialPosts);
    initHomeSocialPreviews(document, homeSocialPosts);
  });
  await page.locator('[data-language="th"]').click();
  assert.equal(await page.locator('[data-social-frame]').count(), 2);
  assert.ok(await page.evaluate(() => [...document.querySelectorAll('[data-social-frame]')].every((node, i) => node === window.originalSocialFrames[i])));
  assert.match(await page.locator('[data-social-frame="tiktok"]').getAttribute('title'), /วิดีโอ/);
  await page.locator('[data-language="en"]').click();
  pass('reinitialization and locale changes preserve iframe identity');

  for (const blocked of [['instagram'], ['instagram', 'tiktok']]) {
    const failed = await browser.newContext();
    await mockProviders(failed, route => blocked.some(platform => route.request().url().includes(`www.${platform}.com`)) ? route.abort() : route.fulfill({ contentType: 'text/html', body: '<p>Provider test fixture</p>' }));
    const failedPage = await failed.newPage();
    await failedPage.goto(base + '/');
    await failedPage.locator('#social-media').scrollIntoViewIfNeeded();
    for (const platform of ['instagram', 'tiktok']) {
      assert.equal(await failedPage.locator(`[data-social-item="${platform}"]`).isVisible(), true);
      assert.equal(await failedPage.locator(`#social-media [data-external="${platform}"]`).isVisible(), true);
    }
    await failedPage.locator('[data-language="th"]').click();
    assert.equal(await failedPage.locator('html').getAttribute('lang'), 'th');
    assert.equal(await failedPage.locator('.social-preview-hint').count(), 2);
    await failed.close();
  }
  pass('one or both blocked providers preserve item/profile links and language controls');

  const slow = await browser.newContext();
  let releaseSlow;
  const slowGate = new Promise(resolve => { releaseSlow = resolve; });
  await mockProviders(slow, async route => { await slowGate; await route.fulfill({ contentType: 'text/html', body: '<p>Delayed provider fixture</p>' }); });
  const slowPage = await slow.newPage();
  try {
    await slowPage.goto(base + '/', { waitUntil: 'domcontentloaded' });
    await slowPage.locator('#social-media').scrollIntoViewIfNeeded();
    assert.equal(await slowPage.locator('[data-social-item="instagram"]').isVisible(), true);
    assert.equal(await slowPage.locator('[data-social-item="tiktok"]').isVisible(), true);
    assert.equal(await slowPage.locator('.social-preview-hint').count(), 2);
  } finally { releaseSlow(); await slow.close(); }
  pass('slow provider requests do not block local fallbacks');

  const absent = await browser.newContext();
  await mockProviders(absent);
  await absent.route('**/assets/js/home-social-config.js', route => route.fulfill({ contentType: 'text/javascript', body: `export const homeSocialPosts = ${JSON.stringify({ instagram: null, tiktok: homeSocialPosts.tiktok })};` }));
  const absentPage = await absent.newPage();
  await absentPage.goto(base + '/');
  assert.equal(await absentPage.locator('[data-social-frame="instagram"]').count(), 0);
  assert.equal(await absentPage.locator('[data-social-frame="tiktok"]').count(), 1);
  await absent.close();
  pass('a missing selection does not suppress the other platform');

  const nojs = await browser.newContext({ javaScriptEnabled: false });
  const nojsPage = await nojs.newPage();
  await nojsPage.goto(base + '/');
  assert.equal(await nojsPage.locator('[data-social-frame]').count(), 0);
  assert.equal(await nojsPage.locator('[data-social-item]').count(), 2);
  assert.equal(await nojsPage.locator('#social-media [data-external]').count(), 2);
  await nojs.close();
  pass('saved selected-item and account links work without JavaScript');
  assert.deepEqual(errors, []); assert.deepEqual(missing, []);
  pass('Home initializes without page errors or missing local assets');
  console.log(`Home social browser: ${checks} groups passed (provider fixtures).`);
} finally {
  if (browser) await browser.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
