import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { sitePages } from '../assets/js/site-structure.js';
import { siteConfig } from '../assets/js/site-config.js';
import { renderSiteHeader, renderSiteFooter } from './lib/site-chrome.mjs';
import { renderContactCards } from './lib/contact-markup.mjs';

function validateRegions(source, names, file) {
  const ranges = names.map(name => {
    const start = `<!-- ${name}:start -->`;
    const end = `<!-- ${name}:end -->`;
    if (source.split(start).length !== 2 || source.split(end).length !== 2 || source.indexOf(start) >= source.indexOf(end)) {
      throw new Error(`${file}: exactly one ordered ${name} marker pair is required.`);
    }
    return { start: source.indexOf(start), end: source.indexOf(end) + end.length };
  }).sort((a, b) => a.start - b.start);
  if (ranges.some((range, index) => index > 0 && range.start < ranges[index - 1].end)) throw new Error(`${file}: generated regions must not overlap or contain one another.`);
}

function replaceRegion(source, name, markup, file) {
  const start = `<!-- ${name}:start -->`;
  const end = `<!-- ${name}:end -->`;
  if (source.split(start).length !== 2 || source.split(end).length !== 2 || source.indexOf(start) >= source.indexOf(end)) {
    throw new Error(`${file}: exactly one ordered ${name} marker pair is required.`);
  }
  return source.slice(0, source.indexOf(start) + start.length) + `\n${markup}\n` + source.slice(source.indexOf(end));
}

/** Validate every region before changing any page. Check mode never writes. */
export async function syncSiteChrome({ projectRoot, check }) {
  const errors = [];
  const pending = [];
  for (const page of sitePages) {
    try {
      const path = resolve(projectRoot, page.file);
      const original = await readFile(path, 'utf8');
      validateRegions(original, page.id === 'contact' ? ['site-header', 'site-footer', 'contact-channels'] : ['site-header', 'site-footer'], page.file);
      let updated = replaceRegion(original, 'site-header', renderSiteHeader(page.id), page.file);
      updated = replaceRegion(updated, 'site-footer', renderSiteFooter(page.id, siteConfig), page.file);
      if (page.id === 'contact') updated = replaceRegion(updated, 'contact-channels', renderContactCards(siteConfig), page.file);
      if (updated !== original) pending.push({ path, file: page.file, updated });
    } catch (error) { errors.push(error.message); }
  }
  if (errors.length) return { changedFiles: [], errors };
  if (check) errors.push(...pending.map(page => `${page.file}: shared markup is stale; run node scripts/sync-site-chrome.mjs.`));
  else for (const page of pending) await writeFile(page.path, page.updated);
  return { changedFiles: pending.map(page => page.file), errors };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const check = process.argv.includes('--check');
  const result = await syncSiteChrome({ projectRoot: fileURLToPath(new URL('../', import.meta.url)), check });
  if (result.errors.length) { console.error(result.errors.join('\n')); process.exitCode = 1; }
  else console.log(check ? 'Shared site markup check passed.' : `Shared site markup synchronized (${result.changedFiles.length} pages updated).`);
}
