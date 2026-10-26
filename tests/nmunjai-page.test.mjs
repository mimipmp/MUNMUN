import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateContent } from '../scripts/check-content.mjs';
import { translations } from '../assets/js/content.js';

test('intro shows approved default before explicitly opening the editor', async () => {
 const html=await readFile('nmunjai/index.html','utf8');
 assert.match(html,/id="munjai-editor"[^>]*hidden/);
 assert.match(html,/id="munjai-export"[^>]*hidden/);
 assert.match(html,/id="dress-up-form"[^>]*hidden/);
 assert.match(html,/id="dress-up-fallback"/);
 assert.match(html,/src="\/assets\/images\/nmunjai\/default-look.png"[^>]+alt="[^"]+"/);
 assert.match(html,/id="customize-munjai"/);
 assert.ok(html.indexOf('munjai.nameMeaning')<html.indexOf('id="munjai-editor"'));
 assert.match(html,/id="outfit-status"[^>]*role="status"/);
 assert.match(html,/<!-- site-header:start -->/); assert.match(html,/<!-- site-footer:start -->/);
 assert.deepEqual(validateContent(html,translations),[]);
 assert.equal(translations.en['munjai.customize'],'custom your own n’munjai');
 for(const key of ['munjai.style.double-buns','munjai.color.red','munjai.download.failed','munjai.chooseStyle','munjai.defaultAlt']) {
  assert.ok(translations.en[key]);assert.ok(translations.th[key]);
 }
});
