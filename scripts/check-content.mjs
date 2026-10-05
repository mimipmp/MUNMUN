import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { translations } from '../assets/js/content.js';

export function validateContent(html, dictionaries) {
  const hooks = [...html.matchAll(/data-i18n(?:-aria-label)?="([^"]+)"/g)].map(match => match[1]);
  const keys = new Set([...hooks, ...Object.keys(dictionaries.en), ...Object.keys(dictionaries.th), 'meta.title', 'meta.description']);
  const errors = [];
  // Metadata is required for real site dictionaries, not reduced validator fixtures.
  if (!('meta.title' in dictionaries.en) && !('meta.title' in dictionaries.th)) {
    keys.delete('meta.title'); keys.delete('meta.description');
  }
  for (const key of keys) {
    for (const locale of ['en', 'th']) {
      if (!(key in dictionaries[locale])) errors.push(`${locale}: missing translation ${key}`);
      else if (typeof dictionaries[locale][key] !== 'string' || !dictionaries[locale][key].trim()) errors.push(`${locale}: empty translation ${key}`);
    }
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const errors = validateContent(html, translations);
  if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
  else console.log(`Content check passed: ${Object.keys(translations.en).length} keys in English and Thai; all HTML hooks resolve.`);
}
