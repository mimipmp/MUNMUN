const root = 'assets/images/nmunjai/';
const layer = (slot, file) => ({ slot, src: root + file });
const hair = id => ({ id, labelKey: `munjai.item.${id}`, thumbnailSrc: root + `hair/${id}-front.svg`, layers: [layer('hair-back', `hair/${id}-back.svg`), layer('hair-front', `hair/${id}-front.svg`)] });
const shirt = id => ({ id, labelKey: `munjai.item.${id}`, thumbnailSrc: root + `shirts/${id}.svg`, layers: [layer('shirt', `shirts/${id}.svg`)] });
const accessory = id => ({ id, labelKey: `munjai.item.${id}`, thumbnailSrc: root + `accessories/${id}.svg`, layers: [layer('accessory', `accessories/${id}.svg`)] });

/** Local asset paths are relative to the website root; all layers share a 794×776 logical stage. */
export const wardrobe = {
  artworkStatus: 'draft',
  canvas: { width: 794, height: 776 },
  referenceSrc: root + 'draft-reference.png',
  baseSrc: root + 'base.png',
  hair: ['bob', 'ponytail', 'bun'].map(hair),
  shirt: ['green-tunic', 'pink-tee', 'cream-blouse'].map(shirt),
  accessory: [{ id: 'none', labelKey: 'munjai.item.none', thumbnailSrc: null, layers: [] }, accessory('bow'), accessory('headband')],
};
