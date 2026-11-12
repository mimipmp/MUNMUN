import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { createPreviewServer } from './serve.mjs';
import { sitePages as pages } from '../assets/js/site-structure.js';
import { siteConfig } from '../assets/js/site-config.js';

const require = createRequire(import.meta.url);
const playwright = require(process.env.MUNMUN_PLAYWRIGHT_MODULE || 'playwright');
const engine = process.env.MUNMUN_BROWSER || 'chromium';
if (!['chromium', 'webkit', 'firefox'].includes(engine)) throw new Error(`Unsupported browser: ${engine}`);
const output = 'output/playwright/brand-assets-home-flow';
await mkdir(output, { recursive: true });
const server = createPreviewServer();
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
let browser;
let passed = 0;
const failures = [];
const profileResults = [];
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
  for (const origin of pages) await check(`${origin.id} menu follows the four Home groups in both languages`, async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const language of ['en', 'th']) {
      for (const id of ['home', 'why-munmun', 'how-it-works', 'our-story']) {
        await page.goto(base + origin.pathname);
        await page.locator('#language-controls').waitFor({ state: 'visible' });
        await page.locator(`[data-language="${language}"]`).click();
        await page.evaluate(() => document.fonts.ready);
        await page.locator('#menu-toggle').click();
        await page.locator(`#primary-navigation a[href="/#${id}"]`).click();
        await page.waitForURL(`${base}/#${id}`);
        await page.evaluate(() => document.fonts.ready);
        await page.waitForFunction(id => {
          const rect = document.getElementById(id).getBoundingClientRect();
          return rect.top >= document.querySelector('.site-header').getBoundingClientRect().height - 1 && rect.top < innerHeight;
        }, id);
        assert.equal(await page.locator('html').getAttribute('lang'), language);
      }
    }
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  });
  await check('all historical Home fragments retain visible content and the launch/signup flow', async () => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const id of ['home', 'problem', 'meet-munmun', 'why-munmun', 'how-it-works', 'everyday-moments', 'our-story', 'coming-soon']) {
      await page.goto(`${base}/#${id}`);
      assert.equal(await page.locator(`#${id}`).count(), 1);
      assert.equal(await page.locator(`#${id}`).isVisible(), true);
    }
    assert.match(await page.locator('#coming-soon [data-external="waitlist"]').getAttribute('href'), /^https:/);
    await page.goto(`${base}/#our-story`);
    await page.locator('#our-story a[href="#coming-soon"]').click();
    await page.waitForURL(`${base}/#coming-soon`);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  });
  for (const sitePage of pages) await check(`${sitePage.id} uses real ChulaNarak faces in Thai and Montserrat in English`, async () => {
    await page.goto(base + sitePage.pathname);
    await page.locator('#language-controls').waitFor({ state: 'visible' });
    let outfit;
    if (sitePage.id === 'munjai') {
      await page.locator('#customize-munjai').waitFor({ state: 'visible' });
      await page.locator('#customize-munjai').click();
      await page.locator('#dress-up-form').waitFor({ state: 'visible' });
      outfit = await page.locator('#dress-up-form input:checked').evaluateAll(inputs => inputs.map(input => input.value));
    }
    await page.locator('[data-language="th"]').click();
    const faces = await page.evaluate(async () => {
      await Promise.all(['16px ChulaNarak', '700 16px ChulaNarak', 'italic 16px ChulaNarak'].map(face => document.fonts.load(face, 'มั่นใจกับมันมัน')));
      await document.fonts.ready;
      return [...document.fonts].filter(face => face.family === 'ChulaNarak').map(face => ({ status: face.status, weight: face.weight, style: face.style }));
    });
    assert.deepEqual(faces.map(face => [face.weight, face.style, face.status]).sort(), [['400', 'italic', 'loaded'], ['400', 'normal', 'loaded'], ['700', 'normal', 'loaded']]);
    assert.match(await page.locator('body').evaluate(el => getComputedStyle(el).fontFamily), /^ChulaNarak/);
    const thaiInkHeight = await page.evaluate(() => {
      const canvas = document.createElement('canvas').getContext('2d');
      canvas.font = '16px ChulaNarak';
      const metrics = canvas.measureText('มั่นใจกับมันมัน');
      return metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
    });
    assert.ok(thaiInkHeight >= 16, `Thai body-size glyphs too small: ${thaiInkHeight}px`);
    await page.screenshot({ path: `${output}/${sitePage.id}-font-th.png`, fullPage: sitePage.id !== 'home', animations: 'disabled' });
    for (const style of ['Regular', 'Bold', 'Italic']) {
      const response = await context.request.get(`${base}/assets/fonts/chulanarak/ChulaNarak%20${style}/ChulaNarak%20${style}.ttf`);
      assert.equal(response.status(), 200); assert.match(response.headers()['content-type'], /^font\/ttf/);
    }
    await page.locator('[data-language="en"]').click();
    assert.match(await page.locator('body').evaluate(el => getComputedStyle(el).fontFamily), /^Montserrat/);
    if (outfit) assert.deepEqual(await page.locator('#dress-up-form input:checked').evaluateAll(inputs => inputs.map(input => input.value)), outfit);
  });
  await check('missing Thai fonts retain readable fallback, navigation and contact actions', async () => {
    const fallback = await browser.newContext({ viewport: { width: 390, height: 844 } });
    try {
      await fallback.route('**/assets/fonts/chulanarak/**', route => route.abort());
      const fallbackPage = await fallback.newPage();
      for (const sitePage of pages) {
        await fallbackPage.goto(base + sitePage.pathname);
        await fallbackPage.locator('#language-controls').waitFor({ state: 'visible' });
        await fallbackPage.locator('[data-language="th"]').click();
        await fallbackPage.evaluate(() => document.fonts.ready);
        assert.equal(await fallbackPage.evaluate(() => document.fonts.check('16px ChulaNarak', 'มั่นใจกับมันมัน')), false);
        assert.equal(await fallbackPage.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
        assert.ok((await fallbackPage.locator('h1').innerText()).length > 0);
        if (sitePage.id === 'contact') {
          assert.match(await fallbackPage.locator('[data-external="contact"]').getAttribute('href'), /^mailto:/);
          assert.equal(await fallbackPage.locator('#copy-contact-email').isVisible(), true);
        }
        await fallbackPage.locator('#menu-toggle').click();
        await fallbackPage.locator('#primary-navigation a[href="/#our-story"]').click();
        await fallbackPage.waitForURL(`${base}/#our-story`);
      }
      await fallbackPage.screenshot({ path: `${output}/home-missing-thai-font.png`, animations: 'disabled' });
    } finally { await fallback.close(); }
  });
  await check('supplied branding and browser icons work from every route', async () => {
    for (const sitePage of pages) {
      await page.goto(base + sitePage.pathname);
      await page.locator('#language-controls').waitFor({ state: 'visible' });
      await page.locator('[data-language="en"]').click();
      for (const [selector, size] of [['.site-header .brand-logo', 44], ['.site-footer .brand-logo', 96]]) {
        const logo = page.locator(selector);
        await logo.evaluate(el => el.decode());
        const box = await logo.boundingBox();
        assert.equal(box.width, size); assert.equal(box.height, size);
        assert.equal(await logo.evaluate(el => el.naturalWidth), 1024);
      }
      assert.equal(await page.getByRole('link', { name: 'MUNMUN — Home', exact: true }).count(), 2);
      for (const href of await page.locator('link[rel="icon"], link[rel="apple-touch-icon"]').evaluateAll(links => links.map(link => link.href))) {
        const response = await context.request.get(href);
        assert.equal(response.status(), 200); assert.match(response.headers()['content-type'], /^image\/png/);
      }
      await page.locator('.site-header .brand-link').click();
      assert.equal(new URL(page.url()).pathname, '/');
    }
  });
  await check('missing logo retains an accessible, usable Home link', async () => {
    const broken = await browser.newContext();
    try {
      await broken.route('**/assets/images/brand/munmun-logo.png', route => route.abort());
      const brokenPage = await broken.newPage();
      await brokenPage.goto(base + '/contact/');
      const link = brokenPage.locator('.site-header .brand-link');
      await link.waitFor();
      assert.equal(await link.getAttribute('aria-label'), 'MUNMUN — Home');
      const box = await link.boundingBox(); assert.ok(box.width >= 44 && box.height >= 44);
      await link.click(); assert.equal(new URL(brokenPage.url()).pathname, '/');
    } finally { await broken.close(); }
  });
  for (const sitePage of pages) {
    for (const language of ['en', 'th']) {
      await page.goto(base + sitePage.pathname);
      await page.locator('#language-controls').waitFor({ state: 'visible' });
      await page.locator(`[data-language="${language}"]`).click();
      if (sitePage.id === 'home') await check(`headline ${language}`, async () => {
        assert.equal(await page.locator('#hero-title').innerText(), language === 'en' ? 'From oily hair to confidence' : 'เปลี่ยนผมมัน เป็นมั่นใจ');
      });
      for (const width of [390, 1199, 1200, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await check(`${sitePage.id} ${language} header ${width}`, async () => {
          const compact = width < 1200;
          assert.equal(await page.locator('#menu-toggle').isVisible(), compact);
          const box = await page.locator('.site-header').boundingBox();
          assert.ok(box.height <= (compact ? 57 : 65), `header is ${box.height}px`);
          const active = page.locator('#primary-navigation [aria-current="page"]');
          assert.equal(await active.count(), 1);
          assert.ok(await active.evaluate(el => Number(getComputedStyle(el).fontWeight) >= 600), 'current page is not visually distinguished');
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
    for (const language of ['en', 'th']) {
      await page.locator(`[data-language="${language}"]`).click();
      await page.evaluate(() => document.fonts.ready);
      for (const width of [320, 390, 768, 1024, 1440]) await check(`${sitePage.id} ${language} compact footer block ${width}`, async () => {
        await page.setViewportSize({ width, height: 900 });
        const geometry = await page.locator('.footer-main').evaluate(el => {
          const main = el.getBoundingClientRect(), css = getComputedStyle(el);
          const menu = el.querySelector('.footer-navigation').getBoundingClientRect();
          const brand = el.querySelector('.footer-brand').getBoundingClientRect();
          const links = [...el.querySelectorAll('.footer-navigation a')].map(link => {
            const rect = link.getBoundingClientRect();
            return { x: rect.x, y: rect.y, width: rect.width, height: rect.height, clipped: link.scrollWidth > link.clientWidth + 1 };
          });
          return { menu: { x: menu.x, right: menu.right, width: menu.width, top: menu.top }, brand: { right: brand.right, bottom: brand.bottom },
            insideLeft: main.left + parseFloat(css.paddingLeft), insideRight: main.right - parseFloat(css.paddingRight), links,
            overflow: document.documentElement.scrollWidth > innerWidth };
        });
        assert.equal(geometry.overflow, false);
        assert.ok(geometry.menu.width <= 384.1, `menu too wide: ${geometry.menu.width}px`);
        if (width >= 768) {
          assert.ok(Math.abs(geometry.menu.right - geometry.insideRight) <= 1, 'menu is not aligned with inside right edge');
          assert.ok(geometry.brand.right < geometry.menu.x, 'footer sections overlap');
        } else {
          assert.ok(Math.abs(geometry.menu.x - geometry.insideLeft) <= 1, 'stacked menu is not left-aligned');
          assert.ok(geometry.menu.top >= geometry.brand.bottom, 'stacked sections overlap');
        }
        for (const link of geometry.links) {
          assert.ok(link.width >= 43.9 && link.height >= 43.9, 'small footer link');
          assert.equal(link.clipped, false, 'clipped footer label');
        }
        assert.ok(geometry.links[0].x < geometry.links[1].x && Math.abs(geometry.links[0].y - geometry.links[1].y) < 1);
        assert.ok(geometry.links[2].y > geometry.links[0].y && geometry.links[4].y > geometry.links[2].y);
      });
    }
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
      for (const sitePage of pages) {
        await fallback.goto(base + sitePage.pathname);
        assert.equal(await fallback.locator('.footer-social-links a[href^="https:"]').count(), 2);
        assert.equal(await fallback.getByRole('link', { name: 'MUNMUN — Home', exact: true }).count(), 2);
        for (const image of await fallback.locator('.brand-logo').all()) await image.evaluate(el => el.decode());
      }
    } finally { await nojs.close(); }
  });
  await check('all page menus include Contact Us last', async () => {
    for (const sitePage of pages) {
      await page.goto(base + sitePage.pathname);
      assert.deepEqual(await page.locator('#primary-navigation a').evaluateAll(links => links.map(link => link.getAttribute('href'))), ['/#home', '/#why-munmun', '/#how-it-works', '/#our-story', '/nmunjai/', '/contact/']);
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
  await check('denied language storage leaves all pages switchable', async () => {
    const denied = await browser.newContext();
    try {
      await denied.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('Denied'); } }));
      const deniedPage = await denied.newPage();
      for (const sitePage of pages) {
        await deniedPage.goto(base + sitePage.pathname);
        await deniedPage.locator('#language-controls').waitFor({ state: 'visible' });
        assert.equal(await deniedPage.locator('html').getAttribute('lang'), 'en');
        await deniedPage.locator('[data-language="th"]').click();
        assert.equal(await deniedPage.locator('html').getAttribute('lang'), 'th');
      }
    } finally { await denied.close(); }
  });
  await check('keyboard focus is visible and reduced-motion anchors clear the shorter sticky header', async () => {
    await page.goto(base + '/');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('#language-controls').waitFor({ state: 'visible' });
    await page.keyboard.press('Tab'); await page.locator('#menu-toggle').focus();
    assert.equal(await page.locator('#menu-toggle').evaluate(el => getComputedStyle(el).outlineStyle), 'solid');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('#menu-toggle').click();
    await page.locator('#primary-navigation a[href="/#our-story"]').click();
    await page.waitForFunction(() => {
      const section = document.getElementById('our-story').getBoundingClientRect();
      return section.top >= document.querySelector('.site-header').getBoundingClientRect().height && section.top < innerHeight;
    });
    assert.equal(await page.locator('.scroll-reveal').first().evaluate(el => getComputedStyle(el).transitionDuration), '0s');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  });

  const named = ['iPhone SE (3rd gen)', 'iPhone 13', 'iPhone 15 Pro Max', 'Galaxy S24', 'Pixel 7', 'iPad Mini', 'iPad Pro 11', 'iPhone 13 landscape', 'iPad Mini landscape', 'iPad Pro 11 landscape'];
  const profiles = named.map(name => {
    assert.ok(playwright.devices[name], `Missing device profile: ${name}`);
    const { defaultBrowserType, ...options } = playwright.devices[name];
    return { name, options, referenceEngine: defaultBrowserType };
  });
  for (const [name, width, height] of [
    ['Reflow 320', 320, 568], ['Boundary 767', 767, 900], ['Boundary 768', 768, 1024],
    ['Tablet 1024', 1024, 768], ['Boundary 1199', 1199, 900], ['Boundary 1200', 1200, 900],
    ['Desktop 1366', 1366, 768], ['Desktop 1440', 1440, 900], ['Desktop 1920', 1920, 1080],
    ['Effective 200% desktop', 720, 450],
  ]) profiles.push({ name, options: { viewport: { width, height } }, referenceEngine: engine });

  for (const profile of process.argv.includes('--quick') ? [] : profiles) {
    const profileContext = await browser.newContext(profile.options);
    const profilePage = await profileContext.newPage();
    const profileErrors = [];
    profilePage.on('pageerror', error => profileErrors.push(error.message));
    profilePage.on('response', response => { if (response.status() >= 400) profileErrors.push(`${response.status()} ${response.url()}`); });
    for (const sitePage of pages) {
      await profilePage.goto(base + sitePage.pathname);
      await profilePage.locator('#language-controls').waitFor({ state: 'visible' });
      await profilePage.evaluate(() => document.fonts.ready);
      for (const language of ['en', 'th']) {
        await profilePage.locator(`[data-language="${language}"]`).click();
        await profilePage.evaluate(() => document.fonts.ready);
        await check(`${profile.name} ${sitePage.id} ${language} layout`, async () => {
          const width = profile.options.viewport.width;
          assert.equal(await profilePage.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'horizontal page overflow');
          assert.equal(await profilePage.locator('.site-footer').count(), 1);
          assert.equal(await profilePage.locator('footer').count(), 1, 'single footer landmark');
          assert.equal(await profilePage.locator('#menu-toggle').isVisible(), width < 1200);
          const hrefs = selector => profilePage.locator(selector).evaluateAll(links => links.map(link => link.getAttribute('href')));
          assert.deepEqual(await hrefs('.footer-navigation a'), await hrefs('#primary-navigation a'));
          const targets = profilePage.locator('.brand-link, .language-controls button, #menu-toggle, #primary-navigation a, .footer-navigation a, .social-link[href], .button[href], #copy-contact-email, .contact-social-action[href], .wardrobe-option label');
          for (const target of await targets.all()) if (await target.isVisible()) {
            const box = await target.boundingBox();
            assert.ok(box.width >= 43.9 && box.height >= 43.9, `target below 44px: ${await target.innerText()} ${box.width}×${box.height}`);
          }
          if (width < 1200) {
            await profilePage.locator('#menu-toggle').click();
            assert.equal(await profilePage.locator('#primary-navigation').isVisible(), true);
            for (const link of await profilePage.locator('#primary-navigation a').all()) {
              const box = await link.boundingBox();
              assert.ok(box.width >= 43.9 && box.height >= 43.9);
              assert.ok(box.x >= 0 && box.x + box.width <= width + 1, 'menu link clipped');
            }
            await profilePage.locator('#menu-toggle').click();
          }
          if (sitePage.id === 'contact') assert.equal(await profilePage.locator('#contact-email-value').evaluate(el => el.scrollWidth <= el.clientWidth + 1), true, 'email clipped');
        });
        if (['iPhone SE (3rd gen)', 'iPad Mini', 'Desktop 1440'].includes(profile.name)) {
          const stem = `${output}/${sitePage.id}-${profile.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-${language}`;
          if (sitePage.id === 'home') {
            // Element capture can scroll a tall hero under the sticky header.
            // Capture its actual initial viewport with no leftover test focus.
            await profilePage.evaluate(() => { document.activeElement.blur(); window.scrollTo({ top: 0, behavior: 'instant' }); });
            await profilePage.waitForFunction(() => scrollY === 0);
            await profilePage.screenshot({ path: `${stem}-hero.png`, scale: 'css', animations: 'disabled' });
            await profilePage.locator('.site-footer').screenshot({ path: `${stem}-footer.png`, scale: 'css', animations: 'disabled' });
          } else await profilePage.screenshot({ path: `${stem}.png`, fullPage: true, scale: 'css', animations: 'disabled' });
        }
      }
    }
    await check(`${profile.name} no unexpected errors or missing assets`, async () => assert.deepEqual(profileErrors, []));
    profileResults.push({ name: profile.name, viewport: profile.options.viewport, screen: profile.options.screen || null, actualEngine: engine, referenceEngine: profile.referenceEngine });
    console.log(`Checked ${profile.name}: ${profile.options.viewport.width}×${profile.options.viewport.height}, three pages × EN/TH.`);
    await profileContext.close();
  }
  await check('normal pages have no uncaught JavaScript errors', async () => assert.deepEqual(errors, []));
  await context.close();
} finally {
  if (browser) await browser.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
console.log(`Site browser checks: ${passed} passed, ${failures.length} failed.`);
await writeFile(`${output}/results.json`, JSON.stringify({ engine, mode: process.argv.includes('--quick') ? 'quick' : 'full', passed, failures, profiles: profileResults }, null, 2));
if (failures.length) process.exitCode = 1;
