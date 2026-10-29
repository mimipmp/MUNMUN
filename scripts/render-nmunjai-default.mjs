import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
import { createPreviewServer } from './serve.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.MUNJAI_PLAYWRIGHT_MODULE || 'playwright');
const server = createPreviewServer();
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
let browser;
try {
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/nmunjai/`);
  const encoded = await page.evaluate(async () => {
    const { renderOutfitBlob } = await import('/assets/js/nmunjai/export.js');
    const { createDefaultOutfit } = await import('/assets/js/nmunjai/outfit.js');
    const blob = await renderOutfitBlob(createDefaultOutfit(), 'png', document);
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  });
  await writeFile('assets/images/nmunjai/default-look.png', Buffer.from(encoded, 'base64'));
  console.log('Rendered default-look.png using the same compositor as downloads.');
} finally {
  if (browser) await browser.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
