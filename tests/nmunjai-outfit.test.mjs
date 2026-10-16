import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('changing one wardrobe category preserves other choices and the input outfit', async () => {
  const { createDefaultOutfit, selectWardrobeItem } = await import('../assets/js/nmunjai/outfit.js');
  const original = createDefaultOutfit();
  assert.deepEqual(original, { hair: 'bob', shirt: 'green-tunic', accessory: 'none' });
  assert.deepEqual(selectWardrobeItem(original, 'hair', 'bun'), { hair: 'bun', shirt: 'green-tunic', accessory: 'none' });
  assert.equal(original.hair, 'bob');
  for (const [category, id] of [['shirt', 'bun'], ['missing', 'bun'], ['__proto__', 'bob']]) {
    assert.deepEqual(selectWardrobeItem(original, category, id), original);
  }
});

test('compositing orders hair behind the body and accessories above the outfit', async () => {
  const { getOutfitLayers, createDefaultOutfit } = await import('../assets/js/nmunjai/outfit.js');
  const initial = createDefaultOutfit();
  assert.deepEqual(getOutfitLayers(initial).map(x => x.slot), ['hair-back', 'body', 'shirt', 'hair-front']);
  assert.deepEqual(getOutfitLayers({ ...initial, accessory: 'bow' }).map(x => x.slot), ['hair-back', 'body', 'shirt', 'hair-front', 'accessory']);
  assert.deepEqual(getOutfitLayers({ hair: 'unknown', shirt: null, accessory: 'bad' }), getOutfitLayers(initial));
});

test('all 27 wardrobe combinations use existing local artwork and the reference remains unchanged', async () => {
  const { wardrobe } = await import('../assets/js/nmunjai/catalog.js');
  const { getOutfitLayers } = await import('../assets/js/nmunjai/outfit.js');
  let combinations = 0;
  for (const hair of wardrobe.hair) for (const shirt of wardrobe.shirt) for (const accessory of wardrobe.accessory) {
    const layers = getOutfitLayers({ hair: hair.id, shirt: shirt.id, accessory: accessory.id });
    assert.equal(layers.length, accessory.id === 'none' ? 4 : 5);
    for (const { src } of layers) {
      assert.match(src, /^assets\/images\/nmunjai\/[a-z0-9/.-]+\.(png|svg)$/);
      assert.ok((await readFile(new URL(`../${src}`, import.meta.url))).length > 0);
    }
    combinations++;
  }
  assert.equal(combinations, 27);
  for (const category of ['hair', 'shirt', 'accessory']) {
    assert.equal(new Set(wardrobe[category].map(item => item.id)).size, wardrobe[category].length);
  }
  assert.deepEqual(await readFile(new URL('../nongmunjai.png', import.meta.url)), await readFile(new URL('../assets/images/nmunjai/draft-reference.png', import.meta.url)));
});
