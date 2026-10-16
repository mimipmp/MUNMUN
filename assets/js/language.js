import { translations } from './content.js';

export function resolveLanguage(saved) { return saved === 'th' ? 'th' : 'en'; }

export function readLanguagePreference(storage) {
  try { return resolveLanguage(storage?.getItem('freshher.language')); }
  catch { return 'en'; }
}

export function saveLanguagePreference(language, storage) {
  try {
    if (!storage || !['en', 'th'].includes(language)) return false;
    storage.setItem('freshher.language', language);
    return true;
  } catch { return false; }
}

export function applyLanguage(language, root, metadata = { titleKey: 'meta.title', descriptionKey: 'meta.description' }) {
  const locale = resolveLanguage(language);
  const copy = translations[locale];
  root.querySelectorAll('[data-i18n]').forEach(element => {
    const key = element.dataset.i18n;
    if (typeof copy[key] !== 'string') throw new Error(`Missing ${locale} translation: ${key}`);
    element.textContent = copy[key];
  });
  root.querySelectorAll('[data-i18n-aria-label]').forEach(element => {
    element.setAttribute('aria-label', copy[element.dataset.i18nAriaLabel]);
  });
  root.querySelectorAll('[data-i18n-alt]').forEach(element => {
    const key = element.dataset.i18nAlt;
    if (typeof copy[key] !== 'string') throw new Error(`Missing ${locale} translation: ${key}`);
    element.setAttribute('alt', copy[key]);
  });
  root.documentElement.lang = locale;
  root.title = copy[metadata.titleKey];
  root.querySelector('meta[name="description"]').content = copy[metadata.descriptionKey];
  root.querySelectorAll('[data-language]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.language === locale)));
}

export function initLanguage(root, metadata = { titleKey: 'meta.title', descriptionKey: 'meta.description' }) {
  let storage = null;
  try { storage = root.defaultView.localStorage; } catch { /* Switching works without persistence. */ }
  let language = readLanguagePreference(storage);
  applyLanguage(language, root, metadata);
  root.querySelectorAll('[data-language]').forEach(button => button.addEventListener('click', () => {
    language = resolveLanguage(button.dataset.language);
    applyLanguage(language, root, metadata);
    saveLanguagePreference(language, storage);
    root.dispatchEvent(new root.defaultView.CustomEvent('freshher:languagechange', { detail: { language } }));
  }));
  root.querySelector('#language-controls').hidden = false;
  return { getLanguage: () => language };
}
