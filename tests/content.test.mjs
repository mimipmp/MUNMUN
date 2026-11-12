import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Contact Us fallback and page-specific metadata have complete matching translations', async () => {
  const { translations } = await import('../assets/js/content.js');
  const { validateContent } = await import('../scripts/check-content.mjs');
  const html = await readFile(new URL('../contact/index.html', import.meta.url), 'utf8');
  const metadata = { titleKey: 'contact.meta.title', descriptionKey: 'contact.meta.description' };
  assert.deepEqual(validateContent(html, translations, metadata), []);
  const missing = { en: { ...translations.en }, th: { ...translations.th } };
  delete missing.en['contact.meta.title']; delete missing.th['contact.meta.title'];
  assert.ok(validateContent(html, missing, metadata).includes('en: missing translation contact.meta.title'));
  assert.ok(validateContent(html, missing, metadata).includes('th: missing translation contact.meta.title'));
});

test('Home uses the final pitch slogan in both languages and matching tab titles', async () => {
  const { translations } = await import('../assets/js/content.js');
  assert.equal(translations.en['hero.title'], 'From oily hair to confidence');
  assert.equal(translations.th['hero.title'], 'เปลี่ยนผมมัน เป็นมั่นใจ');
  assert.equal(translations.en['meta.title'], 'From oily hair to confidence | MUNMUN');
  assert.equal(translations.th['meta.title'], 'เปลี่ยนผมมัน เป็นมั่นใจ | MUNMUN');
});

test('mascot content validation detects missing Thai dynamic outfit labels', async () => {
  const { translations } = await import('../assets/js/content.js');
  const { validateContent } = await import('../scripts/check-content.mjs');
  const html = await readFile(new URL('../nmunjai/index.html', import.meta.url), 'utf8');
  const th = { ...translations.th };
  delete th['munjai.style.double-buns'];
  assert.ok(validateContent(html, { en: translations.en, th }).includes('th: missing translation munjai.style.double-buns'));
});

test('every visible translation hook has a nonempty English and Thai translation', async () => {
  const { translations } = await import('../assets/js/content.js');
  const { validateContent } = await import('../scripts/check-content.mjs');
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.deepEqual(validateContent(html, translations), []);
  assert.deepEqual(Object.keys(translations.en).sort(), Object.keys(translations.th).sort());
});

test('content validation catches missing accessible labels and empty Thai translations', async () => {
  const { validateContent } = await import('../scripts/check-content.mjs');
  const errors = validateContent('<p data-i18n="body"></p><button data-i18n-aria-label="label"></button>', {
    en: { body: 'Hello', label: 'Open' }, th: { body: '' },
  });
  assert.ok(errors.includes('th: empty translation body'));
  assert.ok(errors.includes('th: missing translation label'));
});

test('content validation rejects an unknown hook instead of allowing a partially translated page', async () => {
  const { validateContent } = await import('../scripts/check-content.mjs');
  assert.deepEqual(validateContent('<span data-i18n="missing"></span>', { en: {}, th: {} }), [
    'en: missing translation missing', 'th: missing translation missing',
  ]);
});

test('a page with metadata requires translated title and description even when both dictionaries omit them', async () => {
  const { validateContent } = await import('../scripts/check-content.mjs');
  const errors = validateContent('<title>MUNMUN</title><meta name="description" content="MUNMUN">', { en: {}, th: {} });
  assert.deepEqual(errors, [
    'en: missing translation meta.title', 'th: missing translation meta.title',
    'en: missing translation meta.description', 'th: missing translation meta.description',
  ]);
});

test('future image replacement alt text is included in bilingual hook validation', async () => {
  const { validateContent } = await import('../scripts/check-content.mjs');
  assert.deepEqual(validateContent('<img data-i18n-alt="image.heroAlt">', { en: {}, th: {} }), [
    'en: missing translation image.heroAlt', 'th: missing translation image.heroAlt',
  ]);
});

