const root = 'assets/images/nmunjai/';
/** @typedef {{x:number,y:number,width:number,height:number}} Rect */
/** @typedef {Rect & {slot:string,src:string}} RenderedLayer */
/** @typedef {{color:string,layers:RenderedLayer[]}} Variant */
/** @typedef {{id:string,labelKey:string,defaultColor:string|null,thumbnailSrc:string|null,thumbnailViewBox:Rect|null,variants:Variant[]}} Style */
export const categories = ['hair', 'shirt', 'accessory'];
const full = { x: 0, y: 0, width: 794, height: 776 };
const hairColors = ['black', 'brown', 'lightbrown', 'blond', 'red'];
const colors = ['pink', 'mint', 'cream'];
const placements = {
  bob: { x: -162, y: -160, width: 1100, height: 1100 },
  braids: { x: -235, y: -260, width: 1210, height: 1210 },
  'double-buns': { x: -238, y: -288, width: 1260, height: 1260 },
};
const crops = {
  bob: { x: 566, y: 371, width: 947, height: 774 },
  braids: { x: 652, y: 499, width: 818, height: 772 },
  'double-buns': { x: 644, y: 517, width: 785, height: 466 },
};
const makeStyle = (id, directory, slot, palette, placement, crop) => ({
  id, labelKey: `munjai.style.${id}`, defaultColor: palette[0],
  thumbnailSrc: `${root}${directory}/${id}-${palette[0]}.${directory === 'hair' ? 'png' : 'svg'}`,
  thumbnailViewBox: crop,
  variants: palette.map(color => ({ color, layers: [{ slot, src: `${root}${directory}/${id}-${color}.${directory === 'hair' ? 'png' : 'svg'}`, ...placement }] })),
});
/** Original hair files are unchanged; placement is shared by preview and export. */
export const wardrobe = {
  artworkStatus: 'draft', canvas: { width: 794, height: 776 },
  referenceSrc: root + 'draft-reference.png', defaultSrc: root + 'default-look.png',
  baseLayer: { slot: 'body', src: root + 'base.png', ...full },
  hair: ['bob', 'braids', 'double-buns'].map(id => makeStyle(id, 'hair', 'hair-front', hairColors, placements[id], crops[id])),
  shirt: ['gingham-dress', 'collared-dress', 'pinafore'].map(id => makeStyle(id, 'shirts', 'shirt', colors, full, { x: 245, y: 435, width: 305, height: 245 })),
  accessory: [
    { id: 'none', labelKey: 'munjai.style.none', defaultColor: null, thumbnailSrc: null, thumbnailViewBox: null, variants: [] },
    makeStyle('bow', 'accessories', 'accessory', colors, full, { x: 470, y: 110, width: 140, height: 95 }),
    makeStyle('headband', 'accessories', 'accessory', colors, full, { x: 175, y: 45, width: 440, height: 235 }),
  ],
};
