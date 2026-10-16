import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { translations } from '../assets/js/content.js';

export function validateContent(html, dictionaries) {
  const hooks = [...html.matchAll(/data-i18n(?:-aria-label|-alt)?=["']([^"']+)["']/g)].map(match => match[1]);
  const keys = new Set([...hooks, ...Object.keys(dictionaries.en), ...Object.keys(dictionaries.th)]);
  const errors = [];
  if (/<title[\s>]/i.test(html)) keys.add('meta.title');
  if (/<meta\s+[^>]*name="description"/i.test(html)) keys.add('meta.description');
  for (const key of keys) {
    for (const locale of ['en', 'th']) {
      if (!(key in dictionaries[locale])) errors.push(`${locale}: missing translation ${key}`);
      else if (typeof dictionaries[locale][key] !== 'string' || !dictionaries[locale][key].trim()) errors.push(`${locale}: empty translation ${key}`);
    }
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const pages = ['index.html', 'nmunjai/index.html'];
  const errors = [];
  for (const page of pages) {
    const html = await readFile(new URL(`../${page}`, import.meta.url), 'utf8');
    errors.push(...validateContent(html, translations).map(error => `${page}: ${error}`));
  }
  if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
  else console.log(`Content check passed: ${pages.length} pages, ${Object.keys(translations.en).length} keys in English and Thai; all HTML hooks resolve.`);
}
