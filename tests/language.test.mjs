import test from 'node:test';
import assert from 'node:assert/strict';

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
