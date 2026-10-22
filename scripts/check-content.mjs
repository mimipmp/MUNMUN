import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { translations } from '../assets/js/content.js';
import { sitePages } from '../assets/js/site-structure.js';

export function validateContent(html, dictionaries, metadata = { titleKey: 'meta.title', descriptionKey: 'meta.description' }) {
  const hooks = [...html.matchAll(/data-i18n(?:-aria-label|-alt)?=["']([^"']+)["']/g)].map(match => match[1]);
  const keys = new Set([...hooks, ...Object.keys(dictionaries.en), ...Object.keys(dictionaries.th)]);
  const errors = [];
  if (/<title[\s>]/i.test(html)) keys.add(metadata.titleKey);
  if (/<meta\s+[^>]*name="description"/i.test(html)) keys.add(metadata.descriptionKey);
  for (const key of keys) {
    for (const locale of ['en', 'th']) {
      if (!(key in dictionaries[locale])) errors.push(`${locale}: missing translation ${key}`);
      else if (typeof dictionaries[locale][key] !== 'string' || !dictionaries[locale][key].trim()) errors.push(`${locale}: empty translation ${key}`);
    }
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const errors = [];
  for (const page of sitePages) {
    const html = await readFile(new URL(`../${page.file}`, import.meta.url), 'utf8');
    errors.push(...validateContent(html, translations, page).map(error => `${page.file}: ${error}`));
  }
  if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
  else console.log(`Content check passed: ${sitePages.length} pages, ${Object.keys(translations.en).length} keys in English and Thai; all HTML hooks resolve.`);
}
