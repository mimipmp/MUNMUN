import { wardrobe } from './catalog.js';

/** @typedef {{ hair: string, shirt: string, accessory: string }} Outfit */
const categories = ['hair', 'shirt', 'accessory'];

/** @returns {Outfit} */
export function createDefaultOutfit() {
  return { hair: 'bob', shirt: 'green-tunic', accessory: 'none' };
}

/** @param {Outfit} outfit @param {string} category @param {string} itemId @returns {Outfit} */
export function selectWardrobeItem(outfit, category, itemId) {
  if (!categories.includes(category) || !wardrobe[category].some(item => item.id === itemId)) return outfit;
  return { ...outfit, [category]: itemId };
}

/** @param {Outfit} outfit @returns {{slot: string, src: string}[]} */
export function getOutfitLayers(outfit) {
  const defaults = createDefaultOutfit();
  const parts = categories.flatMap(category => {
    const item = wardrobe[category].find(item => item.id === outfit?.[category])
      || wardrobe[category].find(item => item.id === defaults[category]);
    return item.layers;
  });
  const order = ['hair-back', 'body', 'shirt', 'hair-front', 'accessory'];
  return [...parts, { slot: 'body', src: wardrobe.baseSrc }].sort((a, b) => order.indexOf(a.slot) - order.indexOf(b.slot));
}
