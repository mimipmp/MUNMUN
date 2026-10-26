import { wardrobe } from './catalog.js';
import { getOutfitLayers } from './outfit.js';

/** @param {'png'|'jpg'} format */
export function getExportOptions(format) {
  if (!['png', 'jpg'].includes(format)) throw new TypeError('Unsupported image format');
  return {
    mimeType: format === 'png' ? 'image/png' : 'image/jpeg',
    width: wardrobe.canvas.width * 2, height: wardrobe.canvas.height * 2,
    background: format === 'png' ? null : '#fff5d0',
    quality: format === 'png' ? undefined : 0.92,
    filename: `my-nmunjai.${format}`,
  };
}

/** @param {import('./outfit.js').Outfit} outfit @param {'png'|'jpg'} format @param {Document} root @returns {Promise<Blob>} */
export async function renderOutfitBlob(outfit, format, root) {
  const options = getExportOptions(format);
  // Resolve an independent snapshot before the first await.
  const layers = getOutfitLayers(outfit);
  const images = await Promise.all(layers.map(async layer => {
    const image = root.createElement('img'); image.src = `/${layer.src}`;
    await image.decode(); return image;
  }));
  const canvas = root.createElement('canvas');
  canvas.width = options.width; canvas.height = options.height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas unavailable');
  if (options.background) {
    context.fillStyle = options.background;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  layers.forEach((layer, index) => {
    context.drawImage(images[index], layer.x * 2, layer.y * 2, layer.width * 2, layer.height * 2);
  });
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (!blob || blob.type !== options.mimeType) reject(new Error('Image encoding unavailable'));
      else resolve(blob);
    }, options.mimeType, options.quality);
  });
}

/** Dispatch a local download, leaving the object URL alive for browser consumption. */
export function downloadBlob(blob, filename, root) {
  const view = root.defaultView;
  const url = view.URL.createObjectURL(blob);
  let anchor;
  try {
    anchor = root.createElement('a'); anchor.href = url; anchor.download = filename;
    root.body.append(anchor); anchor.click();
  } finally {
    anchor?.remove();
    view.setTimeout(() => view.URL.revokeObjectURL(url), 1000);
  }
}
