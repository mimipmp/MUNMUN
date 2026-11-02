const root = 'assets/images/nmunjai/';
/** @typedef {{x:number,y:number,width:number,height:number}} Rect */
/** @typedef {Rect & {slot:string,src:string}} RenderedLayer */
/** @typedef {{color:string,layers:RenderedLayer[]}} Variant */
/** @typedef {{id:string,labelKey:string,defaultColor:string|null,thumbnailSrc:string|null,thumbnailViewBox:Rect|null,variants:Variant[]}} Style */
export const categories = ['hair', 'shirt', 'shoes', 'accessory'];
// All supplied PNGs use the same 2048px canvas. Keep their original registration.
const placement = { x: -259, y: -220, width: 1280, height: 1280 };
const hairColors = ['black', 'brown', 'lightbrown', 'blond', 'red'];
const crops = {
  bob: { x: 566, y: 371, width: 947, height: 774 },
  braids: { x: 652, y: 499, width: 818, height: 772 },
  'double-buns': { x: 644, y: 517, width: 785, height: 466 },
  'long-hair': { x: 566, y: 371, width: 947, height: 914 },
};
const makeStyle = (id, directory, slot, palette, crop) => ({
  id, labelKey: `munjai.style.${id}`, defaultColor: palette[0],
  thumbnailSrc: `${root}${directory}/${id}-${palette[0]}.png`,
  thumbnailViewBox: crop,
  variants: palette.map(color => ({ color, layers: [{ slot, src: `${root}${directory}/${id}-${color}.png`, ...placement }] })),
});
const daisyOutfit = makeStyle('daisy-outfit', 'outfits', 'shirt', ['pink', 'blue'], { x: 760, y: 1066, width: 566, height: 286 });
// Revised shirts include hands but no bottoms. Keep the existing tee-and-shorts look.
for (const variant of daisyOutfit.variants) {
  variant.layers.unshift({ slot: 'bottoms', src: `${root}outfits/daisy-shorts-${variant.color}.svg`, ...placement });
}
/** Owner-supplied PNGs are unchanged; only the supporting body remains draft artwork. */
export const wardrobe = {
  artworkStatus: 'draft', canvas: { width: 794, height: 776 },
  referenceSrc: root + 'draft-reference.png', defaultSrc: root + 'default-look.png',
  baseLayer: { slot: 'body', src: root + 'body-support.svg', ...placement },
  headLayer: { slot: 'head', src: root + 'head.png', ...placement },
  hair: ['bob', 'braids', 'double-buns', 'long-hair'].map(id => makeStyle(id, 'hair', 'hair-front', hairColors, crops[id])),
  shirt: [
    makeStyle('original-dress', 'outfits', 'shirt', ['mint', 'purple'], { x: 754, y: 1053, width: 596, height: 390 }),
    daisyOutfit,
  ],
  shoes: [makeStyle('flats', 'shoes', 'shoes', ['pink', 'brown'], { x: 920, y: 1409, width: 282, height: 111 })],
  accessory: [
    { id: 'none', labelKey: 'munjai.style.none', defaultColor: null, thumbnailSrc: null, thumbnailViewBox: null, variants: [] },
    makeStyle('bow', 'accessories', 'accessory', ['pink'], { x: 728, y: 522, width: 192, height: 185 }),
    makeStyle('daisy-clip', 'accessories', 'accessory', ['blue'], { x: 841, y: 561, width: 122, height: 130 }),
    makeStyle('teddy', 'accessories', 'accessory', ['brown'], { x: 1309, y: 1143, width: 300, height: 386 }),
  ],
};
