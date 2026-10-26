import test from 'node:test';
import assert from 'node:assert/strict';

function documentFixture() {
  const description = {};
  const languageButtons = ['en', 'th'].map(language => ({ dataset: { language }, setAttribute() {}, addEventListener(type, handler) { this.handler = handler; } }));
  return {
    description, languageButtons, documentElement: { lang: 'en' },
    defaultView: { localStorage: null, CustomEvent: class { constructor(type, options) { this.type = type; this.detail = options.detail; } } },
    querySelectorAll(selector) { return selector === '[data-language]' ? languageButtons : []; },
    querySelector(selector) { return selector === 'meta[name="description"]' ? description : {}; },
    dispatchEvent() {},
  };
}

test('mascot metadata stays page-specific when changing languages while homepage defaults stay compatible', async () => {
  const { applyLanguage, initLanguage } = await import('../assets/js/language.js');
  const { translations } = await import('../assets/js/content.js');
  const root = documentFixture();
  const metadata = { titleKey: 'munjai.meta.title', descriptionKey: 'munjai.meta.description' };
  initLanguage(root, metadata);
  root.languageButtons[1].handler();
  assert.equal(root.title, translations.th['munjai.meta.title']);
  assert.equal(root.description.content, translations.th['munjai.meta.description']);
  assert.equal(root.title, translations.th['munjai.meta.title']);
  applyLanguage('en', root);
  assert.equal(root.title, translations.en['meta.title']);
});

test('first visits and invalid saved values default to English', async () => {
  const { resolveLanguage, readLanguagePreference } = await import('../assets/js/language.js');
  for (const value of [null, undefined, '', 'TH', 'fr', 'th-TH', {}, 0]) assert.equal(resolveLanguage(value), 'en');
  assert.equal(resolveLanguage('en'), 'en');
  assert.equal(readLanguagePreference(null), 'en');
});

test('Thai restores only from the explicit freshher.language preference', async () => {
  const { readLanguagePreference } = await import('../assets/js/language.js');
  const storage = { getItem(key) { return key === 'freshher.language' ? 'th' : null; } };
  assert.equal(readLanguagePreference(storage), 'th');
});

test('denied storage reads fall back to English without throwing', async () => {
  const { readLanguagePreference } = await import('../assets/js/language.js');
  assert.equal(readLanguagePreference({ getItem() { throw new Error('Access denied'); } }), 'en');
});

test('denied storage writes report failure without throwing', async () => {
  const { saveLanguagePreference } = await import('../assets/js/language.js');
  assert.equal(saveLanguagePreference('th', null), false);
  assert.equal(saveLanguagePreference('th', { setItem() { throw new Error('Access denied'); } }), false);
});

test('explicit locale choices persist under the expected preference key', async () => {
  const { saveLanguagePreference } = await import('../assets/js/language.js');
  const saved = new Map();
  assert.equal(saveLanguagePreference('th', { setItem(key, value) { saved.set(key, value); } }), true);
  assert.equal(saved.get('freshher.language'), 'th');
});

