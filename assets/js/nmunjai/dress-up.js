import { wardrobe } from './catalog.js';
import { createDefaultOutfit, getOutfitLayers, selectWardrobeItem } from './outfit.js';
import { translations } from '../content.js';

const categories = ['hair', 'shirt', 'accessory'];
const assetUrl = src => `/${src}`;

/** Initialize the wardrobe; commit a complete outfit only after its images load. */
export function initDressUp(root) {
  const form = root.getElementById('dress-up-form');
  const stage = root.getElementById('mascot-stage');
  const fallback = root.getElementById('dress-up-fallback');
  const status = root.getElementById('outfit-status');
  let committed = createDefaultOutfit();
  let pending = committed;
  let request = 0;
  let ready = false;
  let statusKey = 'munjai.loading';
  let statusValues = {};
  const copy = () => translations[root.documentElement.lang === 'th' ? 'th' : 'en'];
  const format = (key, values = {}) => copy()[key].replace(/\{(\w+)\}/g, (_, token) => values[token] ?? '');
  const itemName = (category, id) => copy()[wardrobe[category].find(item => item.id === id).labelKey];

  function localize() {
    form.querySelectorAll('[data-item-key]').forEach(label => { label.textContent = copy()[label.dataset.itemKey]; });
    stage.setAttribute('aria-label', format('munjai.outfitDescription', Object.fromEntries(categories.map(category => [category, itemName(category, committed[category])]))));
    const values = statusValues.category ? { category: copy()[`munjai.${statusValues.category}`], item: itemName(statusValues.category, statusValues.item) } : {};
    status.textContent = format(statusKey, values);
  }

  function syncControls() {
    form.querySelectorAll('input[type="radio"]').forEach(input => { input.checked = committed[input.name] === input.value; });
  }

  // Thumbnails are tiny complete looks, so the choice is visible in context.
  for (const category of categories) {
    const container = form.querySelector(`[data-category="${category}"]`);
    for (const item of wardrobe[category]) {
      const option = root.createElement('div');
      option.className = 'wardrobe-option';
      const input = root.createElement('input');
      input.type = 'radio'; input.name = category; input.value = item.id; input.id = `wardrobe-${category}-${item.id}`;
      const label = root.createElement('label'); label.htmlFor = input.id;
      const art = root.createElement('span'); art.className = 'option-art'; art.setAttribute('aria-hidden', 'true');
      for (const layer of getOutfitLayers(selectWardrobeItem(createDefaultOutfit(), category, item.id))) {
        const img = root.createElement('img'); img.src = assetUrl(layer.src); img.alt = ''; img.width = wardrobe.canvas.width; img.height = wardrobe.canvas.height;
        art.append(img);
      }
      const text = root.createElement('span'); text.dataset.itemKey = item.labelKey;
      label.append(art, text); option.append(input, label); container.append(option);
    }
  }

  async function showOutfit(outfit, successKey, values = {}) {
    const currentRequest = ++request;
    pending = outfit;
    statusKey = 'munjai.loading'; statusValues = {};
    stage.setAttribute('aria-busy', 'true'); localize();
    try {
      const images = await Promise.all(getOutfitLayers(outfit).map(layer => new Promise((resolve, reject) => {
        const img = root.createElement('img');
        img.alt = ''; img.setAttribute('aria-hidden', 'true'); img.dataset.layer = layer.slot;
        img.width = wardrobe.canvas.width; img.height = wardrobe.canvas.height;
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(`Could not load ${layer.src}`));
        img.src = assetUrl(layer.src);
      })));
      if (currentRequest !== request) return;
      committed = outfit; pending = outfit;
      stage.replaceChildren(...images); stage.hidden = false; fallback.hidden = true; form.hidden = false; ready = true;
      statusKey = successKey; statusValues = values;
    } catch {
      if (currentRequest !== request) return;
      pending = committed;
      statusKey = ready ? 'munjai.failed' : 'munjai.initialFailed'; statusValues = {};
    } finally {
      if (currentRequest === request) {
        stage.setAttribute('aria-busy', 'false'); syncControls(); localize();
      }
    }
  }

  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('change', event => {
    const input = event.target;
    if (input.type !== 'radio' || !categories.includes(input.name)) return;
    const next = selectWardrobeItem(pending, input.name, input.value);
    // Keep the requested radio checked while loading so selecting the prior
    // look emits another change event and cancels the pending replacement.
    // Failed requests restore the committed controls in showOutfit's finally.
    void showOutfit(next, 'munjai.changed', { category: input.name, item: input.value });
  });
  root.getElementById('reset-outfit').addEventListener('click', () => { void showOutfit(createDefaultOutfit(), 'munjai.resetStatus'); });
  root.addEventListener('freshher:languagechange', localize);
  syncControls(); localize();
  void showOutfit(committed, 'munjai.ready');
}
