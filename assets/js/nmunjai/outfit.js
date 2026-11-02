import { wardrobe, categories } from './catalog.js';
/** @typedef {{style:string,color:string|null}} Choice */
/** @typedef {{hair:Choice,shirt:Choice,shoes:Choice,accessory:Choice}} Outfit */
/** @returns {Outfit} */
export function createDefaultOutfit() {
  return { hair: { style: 'bob', color: 'black' }, shirt: { style: 'original-dress', color: 'mint' }, shoes: { style: 'flats', color: 'pink' }, accessory: { style: 'none', color: null } };
}
/** @param {unknown} value @returns {Outfit} */
export function normalizeOutfit(value) {
  const defaults = createDefaultOutfit();
  return Object.fromEntries(categories.map(category => {
    const choice = value?.[category];
    const style = wardrobe[category].find(item => item.id === choice?.style);
    if (!style) return [category, defaults[category]];
    return [category, { style: style.id, color: style.variants.some(v => v.color === choice.color) ? choice.color : style.defaultColor }];
  }));
}
/** @param {Outfit} outfit @param {string} category @param {string} styleId @returns {Outfit} */
export function selectStyle(outfit, category, styleId) {
  const next = normalizeOutfit(outfit);
  if (!categories.includes(category)) return next;
  const style = wardrobe[category].find(item => item.id === styleId);
  if (!style) return next;
  const color = style.variants.some(v => v.color === next[category].color) ? next[category].color : style.defaultColor;
  return { ...next, [category]: { style: styleId, color } };
}
/** @param {Outfit} outfit @param {string} category @param {string} colorId @returns {Outfit} */
export function selectColor(outfit, category, colorId) {
  const next = normalizeOutfit(outfit);
  if (!categories.includes(category)) return next;
  const style = wardrobe[category].find(item => item.id === next[category].style);
  if (!style.variants.some(v => v.color === colorId)) return next;
  return { ...next, [category]: { ...next[category], color: colorId } };
}
/** @param {Outfit} outfit @returns {import('./catalog.js').RenderedLayer[]} */
export function getOutfitLayers(outfit) {
  const normalized = normalizeOutfit(outfit);
  const layers = categories.flatMap(category => {
    const choice = normalized[category];
    const style = wardrobe[category].find(item => item.id === choice.style);
    return style.variants.find(variant => variant.color === choice.color)?.layers ?? [];
  });
  const order = ['body', 'shoes', 'bottoms', 'shirt', 'head', 'hair-front', 'accessory'];
  return [wardrobe.baseLayer, wardrobe.headLayer, ...layers].map(layer => ({ ...layer })).sort((a,b) => order.indexOf(a.slot) - order.indexOf(b.slot));
}
