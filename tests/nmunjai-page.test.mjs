import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateContent } from '../scripts/check-content.mjs';
import { translations } from '../assets/js/content.js';

test('mascot page retains an accessible draft fallback before the interactive wardrobe loads', async () => {
  const html = await readFile(new URL('../nmunjai/index.html', import.meta.url), 'utf8');
  assert.match(html, /id="dress-up-form"[^>]*hidden/);
  assert.match(html, /id="dress-up-fallback"/);
  assert.match(html, /src="\/assets\/images\/nmunjai\/draft-reference.png"[^>]+alt="[^"]+"/);
  assert.equal((html.match(/<fieldset/g) || []).length, 3);
  assert.match(html, /id="outfit-status"[^>]*role="status"/);
  assert.match(html, /src="\/assets\/js\/nmunjai\/main.js"/);
  assert.deepEqual(validateContent(html, translations), []);
  assert.equal(translations.en['nav.munjai'], "N'Munjai");
  assert.equal(translations.th['nav.munjai'], "N'Munjai");
});
