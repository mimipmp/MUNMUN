import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { wardrobe } from '../assets/js/nmunjai/catalog.js';

test('supplied hair offers three styles and five registered colors', async () => {
  assert.deepEqual(wardrobe.hair.map(x => x.id), ['bob', 'braids', 'double-buns']);
  for (const style of wardrobe.hair) {
    assert.deepEqual(style.variants.map(x => x.color), ['black', 'brown', 'lightbrown', 'blond', 'red']);
    for (const variant of style.variants) {
      const layer = variant.layers[0];
      const bytes = await readFile(layer.src);
      assert.equal(bytes.readUInt32BE(16), 2048);
      assert.equal(bytes.readUInt32BE(20), 2048);
      assert.deepEqual(({ ...layer, src: '' }), { ...style.variants[0].layers[0], src: '' });
    }
  }
});

test('every variant has existing registered art and element thumbnail metadata', async () => {
  assert.equal(wardrobe.shirt.flatMap(x => x.variants).length, 9);
  assert.equal(wardrobe.accessory.flatMap(x => x.variants).length, 6);
  assert.deepEqual(wardrobe.accessory[0].variants, []);
  for (const category of ['hair', 'shirt', 'accessory']) for (const style of wardrobe[category]) {
    if (style.id === 'none') continue;
    assert.ok((await readFile(style.thumbnailSrc)).length);
    for (const rect of [style.thumbnailViewBox, ...style.variants.flatMap(x => x.layers)]) {
      for (const value of [rect.x, rect.y, rect.width, rect.height]) assert.ok(Number.isFinite(value));
      assert.ok(rect.width > 0 && rect.height > 0);
    }
    for (const layer of style.variants.flatMap(x => x.layers)) assert.ok((await readFile(layer.src)).length);
  }
});

test('release checks enumerate every variant and default image once', async () => {
  const { collectWardrobeAssetSources } = await import('../scripts/check-release.mjs');
  assert.equal(typeof collectWardrobeAssetSources, 'function');
  const sources = collectWardrobeAssetSources(wardrobe);
  assert.equal(sources.length, new Set(sources).size);
  assert.ok(sources.includes(wardrobe.defaultSrc));
  assert.ok(sources.includes(wardrobe.baseLayer.src));
  for (const source of sources) assert.ok((await readFile(source)).length);
  for (const category of ['hair', 'shirt', 'accessory']) for (const style of wardrobe[category]) {
    for (const variant of style.variants) for (const layer of variant.layers) assert.ok(sources.includes(layer.src));
  }
});

test('deployed hair retains every source file SHA-256', async () => {
  const hashes = JSON.parse(await readFile('docs/assets/nmunjai-hair-sha256.json', 'utf8'));
  assert.equal(Object.keys(hashes).length, 15);
  for (const [path, hash] of Object.entries(hashes)) {
    assert.equal(createHash('sha256').update(await readFile(path)).digest('hex'), hash);
  }
});
