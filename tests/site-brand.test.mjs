import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { sitePages } from '../assets/js/site-structure.js';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const brandRoot = '/assets/images/brand/';
const sizes = { 'munmun-logo.png': 1024, 'favicon-16.png': 16, 'favicon-32.png': 32, 'apple-touch-icon.png': 180 };

test('supplied font archives are protected from Windows Git line-ending conversion', () => {
  const file = 'assets/fonts/chulanarak/ChulaNarak Regular/readme.html';
  const attributes = execFileSync('git', ['check-attr', 'text', '--', file], { encoding: 'utf8' });
  assert.ok(attributes.trim().endsWith(': text: unset'), 'Supplied archive files need -text to preserve original bytes on checkout');
});

test('ChulaNarak fonts and supplied readmes retain their original bytes and local face mapping', async () => {
  const hashes = {
    Bold: '59b96dbaed8fc27c0c21115f4656dd28c388bab6fd340cb9a5371d0f6f334542',
    Italic: 'fd378d9b936b66c104e95d27488367b735143f833ed3703767e5d6fb22a8f08f',
    Regular: '204d6e02bc71d4f95af0443f11edfacdbc434c903ffc304d4b44e1c6b4907e41',
  };
  const readmeHash = '88aa42553c716a868f2cb944f10e903066f31d213a760981e55d3d5bad48a4f1';
  for (const [style, hash] of Object.entries(hashes)) {
    for (const [filename, expected] of [[`ChulaNarak ${style}.ttf`, hash], ['readme.html', readmeHash]]) {
      const bytes = await readFile(new URL(`../assets/fonts/chulanarak/ChulaNarak ${style}/${filename}`, import.meta.url));
      assert.equal(createHash('sha256').update(bytes).digest('hex'), expected, filename);
    }
  }
  const css = await readFile(new URL('../assets/css/site.css', import.meta.url), 'utf8');
  const tokens = await readFile(new URL('../assets/css/tokens.css', import.meta.url), 'utf8');
  assert.doesNotMatch(css + tokens, /Itim/);
  for (const [style, weight, faceStyle] of [['Regular', 400, 'normal'], ['Bold', 700, 'normal'], ['Italic', 400, 'italic']]) {
    assert.ok(css.includes(`ChulaNarak%20${style}/ChulaNarak%20${style}.ttf`));
    assert.ok(css.includes(`font-weight: ${weight}; font-style: ${faceStyle}; font-display: swap`));
  }
  assert.match(tokens, /--font-thai: "ChulaNarak", Tahoma, sans-serif/);
});

test('supplied logo and browser icons are real square PNGs at their declared resolutions', async () => {
  for (const [name, size] of Object.entries(sizes)) {
    const bytes = await readFile(new URL(`..${brandRoot}${name}`, import.meta.url));
    assert.deepEqual([...bytes.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
    assert.equal(bytes.readUInt32BE(16), size, name);
    assert.equal(bytes.readUInt32BE(20), size, name);
    assert.equal(bytes[25], 6, `${name} must retain RGBA transparency`);
  }
});

test('all pages expose root-relative browser icons and accessible supplied-image Home links', async () => {
  for (const page of sitePages) {
    const html = await readFile(new URL(`../${page.file}`, import.meta.url), 'utf8');
    assert.doesNotMatch(html, /href="data:,"|class="wordmark-dot"/);
    for (const [name, size] of Object.entries(sizes).filter(([name]) => name !== 'munmun-logo.png')) {
      const tag = [...html.matchAll(/<link\b[^>]+>/g)].map(match => match[0]).find(tag => tag.includes(`${brandRoot}${name}`));
      assert.ok(tag, `${page.id} ${name}`);
      assert.match(tag, new RegExp(`sizes="${size}x${size}"`));
      assert.match(tag, /rel="(?:icon|apple-touch-icon)"/);
    }
    const logos = [...html.matchAll(/<a class="brand-link"[^>]*>[\s\S]*?<\/a>/g)].map(match => match[0]);
    assert.equal(logos.length, 2, page.id);
    for (const logo of logos) {
      assert.match(logo, /href="\/"/);
      assert.match(logo, /aria-label="MUNMUN — Home" data-i18n-aria-label="a11y.brandHome"/);
      assert.match(logo, /src="\/assets\/images\/brand\/munmun-logo.png" alt="MUNMUN"/);
    }
    for (const caption of html.matchAll(/<figcaption class="asset-signature"[\s\S]*?<\/figcaption>/g)) {
      assert.match(caption[0], /munmun-logo.png" alt=""/);
    }
  }
});
