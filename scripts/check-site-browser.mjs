import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { createPreviewServer } from './serve.mjs';
import { sitePages as pages } from '../assets/js/site-structure.js';
import { siteConfig } from '../assets/js/site-config.js';

const require = createRequire(import.meta.url);
const playwright = require(process.env.MUNMUN_PLAYWRIGHT_MODULE || 'playwright');
const engine = process.env.MUNMUN_BROWSER || 'chromium';
if (!['chromium', 'webkit', 'firefox'].includes(engine)) throw new Error(`Unsupported browser: ${engine}`);
const output = 'output/playwright/site-experience-refresh';
await mkdir(output, { recursive: true });
const server = createPreviewServer();
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
let browser;
let passed = 0;
const failures = [];
async function check(name, action) {
  try { await action(); passed++; }
  catch (error) { failures.push({ name, message: error.message }); console.error(`FAIL ${name}: ${error.message}`); }
}

try {
  browser = await playwright[engine].launch(engine === 'chromium' ? { channel: 'msedge', headless: true } : { headless: true });
  console.log(`Browser engine: ${engine}${engine === 'chromium' ? ' (installed Edge)' : ''}`);
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const sitePage of pages) {
    for (const language of ['en', 'th']) {
      await page.goto(base + sitePage.pathname);
      await page.locator('#language-controls').waitFor({ state: 'visible' });
      await page.locator(`[data-language="${language}"]`).click();
      if (sitePage.id === 'home') await check(`headline ${language}`, async () => {
        assert.equal(await page.locator('#hero-title').innerText(), language === 'en' ? 'Munjai with MUNMUN' : 'มั่นใจกับมันมัน');
      });
      for (const width of [390, 1199, 1200, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await check(`${sitePage.id} ${language} header ${width}`, async () => {
          const compact = width < 1200;
          assert.equal(await page.locator('#menu-toggle').isVisible(), compact);
          const box = await page.locator('.site-header').boundingBox();
          assert.ok(box.height <= (compact ? 57 : 65), `header is ${box.height}px`);
          for (const control of await page.locator('.language-controls button, #menu-toggle, #primary-navigation a').all()) {
            if (await control.isVisible()) {
              const rect = await control.boundingBox();
              assert.ok(rect.width >= 43.9 && rect.height >= 43.9, `small target: ${await control.innerText()} ${rect.width}×${rect.height}`);
            }
          }
        });
      }
    }
  }
  await check('menu Escape and resize return focus to a reachable control', async () => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator('#primary-navigation a').first().focus();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForFunction(() => document.activeElement.id === 'menu-toggle');
    await page.locator('#menu-toggle').click();
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#menu-toggle').getAttribute('aria-expanded'), 'false');
    assert.equal(await page.locator('#menu-toggle').evaluate(el => el === document.activeElement), true);
  });
  for (const sitePage of pages) {
    await page.goto(base + sitePage.pathname);
    await page.locator('#language-controls').waitFor({ state: 'visible' });
    await check(`${sitePage.id} synchronized footer menus and social-only links`, async () => {
      const hrefs = selector => page.locator(selector).evaluateAll(links => links.map(link => link.getAttribute('href')));
      assert.deepEqual(await hrefs('.footer-navigation a'), await hrefs('#primary-navigation a'));
      assert.equal(await page.locator('.footer-brand > *').count(), 3);
      assert.deepEqual(await page.locator('.footer-social-links [data-external]').evaluateAll(links => links.map(link => link.dataset.external)), ['instagram', 'tiktok']);
      assert.equal(await page.locator('.site-footer a[href^="mailto:"]').count(), 0);
      for (const link of await page.locator('.footer-social-links a').all()) {
        assert.equal(await link.getAttribute('target'), '_blank');
        assert.equal(await link.getAttribute('rel'), 'noopener noreferrer');
        assert.match(await link.getAttribute('href'), /^https:/);
      }
    });
    for (const width of [390, 1024]) await check(`${sitePage.id} footer grids ${width}`, async () => {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await page.locator('.footer-main').count(), 1);
      const geometry = await page.locator('.footer-main').evaluate(el => ({
        outer: getComputedStyle(el).gridTemplateColumns.split(' ').length,
        menus: getComputedStyle(el.querySelector('.footer-navigation')).gridTemplateColumns.split(' ').length,
        social: getComputedStyle(el.querySelector('.footer-social-links')).gridTemplateColumns.split(' ').length,
      }));
      assert.deepEqual(geometry, { outer: width < 768 ? 1 : 2, menus: 2, social: 3 });
    });
  }
  await check('script-disabled footer contains directly usable social destinations', async () => {
    const nojs = await browser.newContext({ javaScriptEnabled: false });
    try {
      const fallback = await nojs.newPage();
      await fallback.goto(base + '/nmunjai/');
      assert.equal(await fallback.locator('.footer-social-links a[href^="https:"]').count(), 2);
    } finally { await nojs.close(); }
  });
  await check('all page menus include Contact Us last', async () => {
    for (const sitePage of pages) {
      await page.goto(base + sitePage.pathname);
      assert.deepEqual(await page.locator('#primary-navigation a').evaluateAll(links => links.map(link => link.getAttribute('href'))), ['/#home', '/#why-freshher', '/#how-it-works', '/#our-story', '/#coming-soon', '/nmunjai/', '/contact/']);
    }
  });
  await check('Contact Us has actionable email, synchronized social cards, and localized metadata', async () => {
    const response = await page.goto(base + '/contact/');
    assert.equal(response.status(), 200);
    await page.locator('#language-controls').waitFor({ state: 'visible' });
    await page.locator('[data-language="en"]').click();
    assert.equal(await page.locator('#contact-email-value').innerText(), 'wearesheeo@gmail.com');
    assert.equal(await page.locator('.contact-channels [data-external="contact"]').getAttribute('href'), 'mailto:wearesheeo%40gmail.com');
    for (const channel of ['instagram', 'tiktok']) assert.equal(await page.locator(`.contact-channels [data-external="${channel}"]`).getAttribute('href'), await page.locator(`.footer-social-links [data-external="${channel}"]`).getAttribute('href'));
    assert.equal(await page.title(), 'Contact Us — MUNMUN');
    await page.locator('[data-language="th"]').click();
    assert.equal(await page.title(), 'ติดต่อเรา — MUNMUN');
    assert.equal(await page.locator('#primary-navigation [aria-current="page"]').getAttribute('href'), '/contact/');
  });
  await check('copy-email success/failure feedback tracks language and retains the address', async () => {
    await page.goto(base + '/contact/');
    await page.locator('#copy-contact-email').waitFor({ state: 'visible' });
    await page.locator('[data-language="en"]').click();
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { async writeText(value) { window.contactCopiedValue = value; } } }));
    await page.locator('#copy-contact-email').click();
    await page.waitForFunction(() => document.querySelector('#contact-copy-status').textContent === 'Email address copied.');
    assert.equal(await page.evaluate(() => window.contactCopiedValue), 'wearesheeo@gmail.com');
    await page.locator('[data-language="th"]').click();
    assert.equal(await page.locator('#contact-copy-status').innerText(), 'คัดลอกอีเมลแล้ว');
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { async writeText() { throw new Error('Denied'); } } }));
    await page.locator('#copy-contact-email').click();
    await page.waitForFunction(() => document.querySelector('#contact-copy-status').textContent.includes('คัดลอกอัตโนมัติไม่สำเร็จ'));
    assert.equal(await page.locator('#contact-email-value').innerText(), 'wearesheeo@gmail.com');
    assert.equal(await page.locator('#copy-contact-email').isEnabled(), true);
  });
  await check('Contact Us remains actionable without JavaScript', async () => {
    const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    try {
      const fallback = await nojs.newPage(); await fallback.goto(base + '/contact/');
      assert.equal(await fallback.locator('#copy-contact-email').isVisible(), false);
      assert.equal(await fallback.locator('#contact-email-value').innerText(), 'wearesheeo@gmail.com');
      assert.equal(await fallback.locator('.contact-channels a[href]').count(), 3);
      assert.equal(await fallback.locator('#primary-navigation a[href="/contact/"]').count(), 1);
      await fallback.screenshot({ path: `${output}/contact-no-javascript.png`, fullPage: true });
    } finally { await nojs.close(); }
  });
  await check('invalid contact configuration disables actions and synchronizes footer notices', async () => {
    const invalid = await browser.newContext();
    try {
      await invalid.route('**/assets/js/site-config.js', route => route.fulfill({ contentType: 'text/javascript', body: `export const siteConfig = ${JSON.stringify({ ...siteConfig, contactEmail: null, instagramUrl: 'javascript:alert(1)' })};` }));
      const invalidPage = await invalid.newPage(); await invalidPage.goto(base + '/contact/');
      await invalidPage.locator('#language-controls').waitFor({ state: 'visible' });
      assert.equal(await invalidPage.locator('#copy-contact-email').isVisible(), false);
      assert.equal(await invalidPage.locator('.contact-channels [data-external="contact"]').getAttribute('href'), null);
      for (const selector of ['.contact-channels [data-external="instagram"]', '.footer-social-links [data-external="instagram"]']) assert.equal(await invalidPage.locator(selector).getAttribute('href'), null);
      await invalidPage.locator('[data-language="th"]').click();
      assert.equal(await invalidPage.locator('#contact-email-value').innerText(), 'ช่องทางนี้ยังไม่พร้อมใช้งาน');
    } finally { await invalid.close(); }
  });
  await check('mobile Contact navigation and Back/Forward retain the chosen language', async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(base + '/');
    await page.locator('#language-controls').waitFor({ state: 'visible' });
    await page.locator('[data-language="th"]').click();
    await page.locator('#menu-toggle').click();
    await page.locator('#primary-navigation a[href="/contact/"]').click();
    await page.waitForURL(base + '/contact/');
    await page.locator('#language-controls').waitFor({ state: 'visible' });
    assert.equal(await page.title(), 'ติดต่อเรา — MUNMUN');
    assert.equal(await page.locator('#menu-toggle').getAttribute('aria-expanded'), 'false');
    await page.locator('#menu-toggle').click();
    await page.locator('#primary-navigation a[href="/#our-story"]').click();
    await page.waitForURL(base + '/#our-story');
    await page.goBack(); await page.locator('#copy-contact-email').waitFor({ state: 'visible' });
    assert.equal(await page.title(), 'ติดต่อเรา — MUNMUN');
    await page.goForward(); await page.waitForURL(base + '/#our-story');
  });
  await check('normal pages have no uncaught JavaScript errors', async () => assert.deepEqual(errors, []));
  await context.close();
} finally {
  if (browser) await browser.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
console.log(`Site browser checks: ${passed} passed, ${failures.length} failed.`);
if (failures.length) process.exitCode = 1;
