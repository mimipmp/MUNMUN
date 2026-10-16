import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createPreviewServer } from './serve.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.MUNJAI_PLAYWRIGHT_MODULE || 'playwright');

(async () => {
  const server = createPreviewServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  let browser;
  const results = [];
  const pass = name => { results.push(name); console.log('PASS', name); };
  try {
    browser = await chromium.launch({ channel: 'msedge', headless: true });
    const context = await browser.newContext({ viewport: { width: 1440, height: 1080 } });
    const page = await context.newPage();
    const errors = [];
    const missing = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => { if (response.status() >= 400) missing.push(response.url()); });
    const ready = async () => {
      await page.locator('#dress-up-form').waitFor({ state: 'visible' });
      await page.waitForFunction(() => document.querySelector('#mascot-stage').getAttribute('aria-busy') === 'false');
    };
    const values = () => page.locator('input:checked').evaluateAll(inputs => Object.fromEntries(inputs.map(input => [input.name, input.value])));
    const pick = async (category, id) => {
      await page.locator(`label[for="wardrobe-${category}-${id}"]`).click();
      await ready();
      assert.equal((await values())[category], id);
    };
    await page.goto(base + '/nmunjai/'); await ready();
    assert.deepEqual(await values(), { hair: 'bob', shirt: 'green-tunic', accessory: 'none' });
    pass('initial outfit and direct route');

    const looks = [];
    for (const hair of ['bob', 'ponytail', 'bun']) for (const shirt of ['green-tunic', 'pink-tee', 'cream-blouse']) for (const accessory of ['none', 'bow', 'headband']) {
      await pick('hair', hair); await pick('shirt', shirt); await pick('accessory', accessory);
      assert.deepEqual(await values(), { hair, shirt, accessory });
      assert.equal(await page.locator('#mascot-stage img').count(), accessory === 'none' ? 4 : 5);
      const loaded = await page.locator('#mascot-stage img').evaluateAll(imgs => imgs.every(img => img.complete && img.naturalWidth > 0));
      assert.ok(loaded);
      looks.push({ name: `${hair} / ${shirt} / ${accessory}`, html: await page.locator('#mascot-stage').innerHTML() });
    }
    pass('all 27 combinations load and independently preserve all choices');
    const sheet = await context.newPage();
    await sheet.setContent(`<base href="${base}/"><style>body{margin:0;padding:12px;background:#fff5d0;color:#294337;font:10px sans-serif;display:grid;grid-template-columns:repeat(9,1fr);gap:8px}.card{background:#e3ecd8;text-align:center;padding:6px;border-radius:8px}.stage{position:relative;aspect-ratio:794/776}.stage img{position:absolute;inset:0;width:100%;height:100%}</style>${looks.map(look => `<div class="card"><div class="stage">${look.html}</div>${look.name}</div>`).join('')}`);
    await sheet.setViewportSize({ width: 1800, height: 800 });
    await sheet.locator('img').evaluateAll(imgs => Promise.all(imgs.map(img => img.decode())));
    await sheet.screenshot({ path: 'output/playwright/nmunjai/27-combinations.png', fullPage: true });
    await sheet.close();

    await page.locator('#reset-outfit').click(); await ready();
    assert.deepEqual(await values(), { hair: 'bob', shirt: 'green-tunic', accessory: 'none' });
    await page.locator('#wardrobe-hair-bob').focus();
    await page.keyboard.press('ArrowRight'); await ready();
    assert.equal((await values()).hair, 'ponytail');
    assert.equal(await page.locator('#wardrobe-hair-ponytail').evaluate(input => document.activeElement === input), true);
    await page.locator('#wardrobe-accessory-bow').focus(); await page.keyboard.press('Space'); await ready();
    assert.equal((await values()).accessory, 'bow');
    pass('reset and native keyboard arrows/Space with retained focus');

    const beforeLanguage = await values();
    await page.locator('[data-language="th"]').click();
    assert.deepEqual(await values(), beforeLanguage);
    assert.match(await page.title(), /N'Munjai/);
    assert.match(await page.locator('#mascot-stage').getAttribute('aria-label'), /น้องมั่นใจ/);
    await page.locator('[data-language="en"]').click();
    assert.equal(await page.title(), "Dress up N'Munjai — MUNMUN");
    pass('EN/TH switches preserve the outfit and localize dynamic descriptions and metadata');

    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const language of ['en', 'th']) {
        await page.locator(`[data-language="${language}"]`).click();
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `overflow ${width} ${language}`);
      }
      if (width === 390 || width === 1440) await page.screenshot({ path: `output/playwright/nmunjai/${width}-thai.png`, fullPage: true });
    }
    pass('no overflow at 320, 390, 768, 1024, 1440px in both languages');
    await page.setViewportSize({ width: 720, height: 540 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    assert.equal(await page.locator('.wardrobe-option label').first().evaluate(el => getComputedStyle(el).transitionDuration), '0s');
    pass('200% effective desktop layout and reduced-motion styling');

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(base + '/');
    await page.locator('#menu-toggle').click();
    await page.locator('#primary-navigation a[href="/nmunjai/"]').click(); await ready();
    assert.equal(new URL(page.url()).pathname, '/nmunjai/');
    await page.locator('#menu-toggle').click();
    await page.locator('#primary-navigation a[href="/#our-story"]').click();
    await page.waitForURL(base + '/#our-story');
    await page.goBack(); await ready();
    await page.goForward(); await page.waitForURL(base + '/#our-story');
    pass('mobile homepage/mascot menu links and Back/Forward navigation');
    assert.deepEqual(errors, []); assert.deepEqual(missing, []);
    pass('normal interaction has no uncaught errors or HTTP failures');

    const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    const fallbackPage = await nojs.newPage(); await fallbackPage.goto(base + '/nmunjai/');
    assert.equal(await fallbackPage.locator('#dress-up-fallback').isVisible(), true);
    assert.equal(await fallbackPage.locator('#dress-up-form').isVisible(), false);
    await fallbackPage.screenshot({ path: 'output/playwright/nmunjai/no-javascript.png', fullPage: true });
    pass('JavaScript-disabled draft fallback'); await nojs.close();

    const denied = await browser.newContext();
    await denied.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('Denied'); } }));
    const deniedPage = await denied.newPage(); await deniedPage.goto(base + '/nmunjai/');
    await deniedPage.locator('#dress-up-form').waitFor({ state: 'visible' });
    await deniedPage.locator('[data-language="th"]').click();
    assert.equal(await deniedPage.locator('html').getAttribute('lang'), 'th');
    pass('denied storage does not block language switching or the game'); await denied.close();

    const failing = await browser.newContext();
    const failurePage = await failing.newPage();
    await failurePage.route('**/base.png', route => route.abort());
    await failurePage.goto(base + '/nmunjai/');
    await failurePage.waitForFunction(() => document.querySelector('#outfit-status').textContent.includes('could not load'));
    assert.equal(await failurePage.locator('#dress-up-fallback').isVisible(), true);
    assert.equal(await failurePage.locator('#dress-up-form').isVisible(), false);
    await failurePage.unroute('**/base.png'); await failurePage.reload();
    await failurePage.locator('#dress-up-form').waitFor({ state: 'visible' });
    await failurePage.route('**/hair/bun-front.svg', route => route.abort());
    await failurePage.locator('label[for="wardrobe-hair-bun"]').click();
    await failurePage.waitForFunction(() => document.querySelector('#outfit-status').textContent.includes('could not load'));
    assert.equal(await failurePage.locator('#wardrobe-hair-bob').isChecked(), true);
    assert.match(await failurePage.locator('#mascot-stage').getAttribute('aria-label'), /Classic bob/);
    pass('initial-image failure keeps fallback; later failure retains complete prior outfit and controls');
    await failing.close();

    const race = await browser.newContext();
    const racePage = await race.newPage();
    let releaseBun;
    const bunGate = new Promise(resolve => { releaseBun = resolve; });
    await racePage.route('**/hair/bun-*.svg', async route => { await bunGate; await route.continue(); });
    await racePage.goto(base + '/nmunjai/', { waitUntil: 'domcontentloaded' }); await racePage.locator('#dress-up-form').waitFor({ state: 'visible' });
    await racePage.locator('label[for="wardrobe-hair-bun"]').click();
    assert.equal(await racePage.locator('#mascot-stage').getAttribute('aria-busy'), 'true');
    await racePage.locator('label[for="wardrobe-hair-ponytail"]').click();
    await racePage.waitForFunction(() => document.querySelector('#wardrobe-hair-ponytail').checked && document.querySelector('#mascot-stage').getAttribute('aria-busy') === 'false');
    releaseBun();
    await new Promise(resolve => setTimeout(resolve, 300));
    assert.equal(await racePage.locator('#wardrobe-hair-ponytail').isChecked(), true);
    assert.match(await racePage.locator('#mascot-stage').getAttribute('aria-label'), /Playful ponytail/);
    pass('slow obsolete image request cannot overwrite the latest outfit'); await race.close();

    const cancellation = await browser.newContext();
    const cancelPage = await cancellation.newPage();
    let releaseCancelledBun;
    const cancelledBunGate = new Promise(resolve => { releaseCancelledBun = resolve; });
    await cancelPage.route('**/hair/bun-*.svg', async route => { await cancelledBunGate; await route.continue(); });
    await cancelPage.goto(base + '/nmunjai/', { waitUntil: 'domcontentloaded' });
    await cancelPage.locator('#dress-up-form').waitFor({ state: 'visible' });
    await cancelPage.locator('label[for="wardrobe-hair-bun"]').click();
    assert.equal(await cancelPage.locator('#mascot-stage').getAttribute('aria-busy'), 'true');
    await cancelPage.locator('label[for="wardrobe-hair-bob"]').click();
    releaseCancelledBun();
    await new Promise(resolve => setTimeout(resolve, 300));
    assert.equal(await cancelPage.locator('#wardrobe-hair-bob').isChecked(), true);
    assert.match(await cancelPage.locator('#mascot-stage').getAttribute('aria-label'), /Classic bob/);
    pass('reselecting the committed hairstyle cancels a pending replacement'); await cancellation.close();

    await page.goto(base + '/nmunjai/'); await ready();
    await page.setViewportSize({ width: 1440, height: 1080 });
    await page.locator('[data-language="en"]').click();
    await page.screenshot({ path: 'output/playwright/nmunjai/desktop-final.png', fullPage: true });
    console.log(`Browser QA: ${results.length} checks passed.`);
  } finally {
    if (browser) await browser.close();
    server.closeAllConnections(); await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
