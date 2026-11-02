import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { readLanguagePreference, saveLanguagePreference, initLanguage } from '../assets/js/language.js';

test('current project text and filenames use only the MUNMUN brand', async () => {
  const historical = execFileSync('git', ['show', '81c8e6b:assets/js/language.js'], {encoding:'utf8'});
  const previous = historical.match(/getItem\('([^']+)'\)/)[1].split('.')[0];
  const expression = new RegExp(previous, 'i');
  const paths = [...new Set(execFileSync('git', ['ls-files','--cached','--others','--exclude-standard'], {encoding:'utf8'}).trim().split(/\r?\n/))];
  const issues = [];
  for (const path of paths) {
    let bytes;
    try { bytes = await readFile(path); } catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    if (expression.test(path)) issues.push(path + ' (filename)');
    if (!bytes.includes(0) && expression.test(bytes.toString('utf8'))) issues.push(path + ' (text)');
  }
  assert.deepEqual(issues, [], 'Previous branding must not remain in current project files');
});

test('language reads and saves the canonical MUNMUN preference', () => {
  assert.equal(readLanguagePreference({getItem(key) { return key === 'munmun.language' ? 'th' : null; }}), 'th');
  const writes = [];
  assert.equal(saveLanguagePreference('th', {setItem(...args) {writes.push(args);}}), true);
  assert.deepEqual(writes, [['munmun.language','th']]);
  assert.equal(readLanguagePreference(null), 'en');
  assert.equal(readLanguagePreference({getItem() {throw Error('denied');}}), 'en');
});

test('language changes publish the canonical event and preserve the chosen locale', () => {
  const events = [];
  const buttons = ['en','th'].map(language => ({dataset:{language}, setAttribute(){}, addEventListener(type,fn){this.click=fn;}}));
  const root = {
    documentElement:{lang:'en'}, defaultView:{localStorage:null, CustomEvent:class {constructor(type,options){this.type=type;this.detail=options.detail;}}},
    querySelectorAll(selector){return selector === '[data-language]' ? buttons : [];},
    querySelector(){return {};}, dispatchEvent(event){events.push(event);}
  };
  const language = initLanguage(root);
  buttons[1].click();
  assert.equal(language.getLanguage(), 'th');
  assert.equal(root.documentElement.lang, 'th');
  assert.deepEqual(events.map(event => [event.type,event.detail]), [['munmun:languagechange',{language:'th'}]]);
});

test('renamed documentation destinations exist', async () => {
  for (const path of ['docs/assets/munmun-assets.md','docs/qa/munmun-parts-1-to-5.md','docs/qa/munmun-prelaunch.md','docs/superpowers/plans/2026-10-05-munmun-prelaunch.md','docs/superpowers/specs/2026-10-05-munmun-prelaunch-design.md']) {
    assert.equal((await stat(path)).isFile(), true);
  }
});
