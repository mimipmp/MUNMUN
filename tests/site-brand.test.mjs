import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { sitePages } from '../assets/js/site-structure.js';

const brandRoot = '/assets/images/brand/';
const sizes = { 'munmun-logo.png': 1024, 'favicon-16.png': 16, 'favicon-32.png': 32, 'apple-touch-icon.png': 180 };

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
