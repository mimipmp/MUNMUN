import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { translations } from '../assets/js/content.js';

test('Home routine has exactly Press Comb Fresh in static HTML and both languages', async () => {
  const html = await readFile('index.html', 'utf8');
  const section = html.match(/<section id="how-it-works"[\s\S]*?<\/section>/)[0];
  assert.equal((section.match(/<li class="step-card"/g) || []).length, 3);
  assert.match(section, />Press\. Comb\. Fresh\.<\/h2>/);
  assert.deepEqual(['press','comb','fresh'].map(id => translations.en[`how.${id}.title`]), ['01 — Press','02 — Comb','03 — Fresh']);
  assert.deepEqual(['press','comb','fresh'].map(id => translations.th[`how.${id}.title`]), ['01 — กด','02 — หวี','03 — เฟรช']);
  const expected = {
    en: ['Press. Comb. Fresh.', 'Press the control to release powder from the chamber.', 'Comb through the area you want to refresh, spreading the powder as you style.', 'A little refresh. A little more confidence for whatever comes next.'],
    th: ['กด หวี เฟรช', 'กดปุ่มเพื่อจ่ายแป้งจากช่องแป้งภายในหวี', 'หวีบริเวณที่ต้องการรีเฟรช เพื่อกระจายแป้งพร้อมจัดทรง', 'เติมความเฟรช พร้อมความมั่นใจ แล้วไปต่อกับโมเมนต์ถัดไป'],
  };
  for (const locale of ['en','th']) {
    assert.deepEqual(['how.title','how.press.body','how.comb.body','how.fresh.body'].map(key => translations[locale][key]), expected[locale]);
    for (const retired of ['how.brush.title','how.brush.body','how.go.title','how.go.body']) assert.equal(retired in translations[locale], false);
  }
  for (const id of ['press','comb','fresh']) for (const suffix of ['title','body']) {
    const key = `how.${id}.${suffix}`;
    assert.ok(section.includes(`data-i18n="${key}">${translations.en[key]}<`));
  }
  assert.doesNotMatch(section, /how\.(brush|go)\./);
  assert.deepEqual([...section.matchAll(/data-asset-slot="([^"]+)"/g)].map(x => x[1]), ['step-press','step-brush','step-go']);
});
