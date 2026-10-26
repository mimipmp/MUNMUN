import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { homeSocialPosts } from '../assets/js/home-social-config.js';
import { siteConfig } from '../assets/js/site-config.js';
import { renderHomeSocial } from './lib/home-social-markup.mjs';

/** Check/write only the single social-card region; never write malformed marker documents. */
export async function syncHomeSocial({ projectRoot, check }) {
  try {
    const file = resolve(projectRoot, 'index.html');
    const original = await readFile(file, 'utf8');
    const start = '<!-- home-social:start -->';
    const end = '<!-- home-social:end -->';
    if (original.split(start).length !== 2 || original.split(end).length !== 2 || original.indexOf(start) >= original.indexOf(end)) {
      return { changedFiles: [], errors: ['index.html: exactly one ordered home-social marker pair is required.'] };
    }
    const markup = renderHomeSocial(homeSocialPosts, siteConfig);
    const updated = original.slice(0, original.indexOf(start) + start.length) + `\n${markup}\n` + original.slice(original.indexOf(end));
    if (updated === original) return { changedFiles: [], errors: [] };
    if (check) return { changedFiles: [], errors: ['index.html: Home social markup is stale; run node scripts/sync-home-social.mjs.'] };
    await writeFile(file, updated);
    return { changedFiles: ['index.html'], errors: [] };
  } catch (error) { return { changedFiles: [], errors: [error.message] }; }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const check = process.argv.includes('--check');
  const result = await syncHomeSocial({ projectRoot: fileURLToPath(new URL('../', import.meta.url)), check });
  if (result.errors.length) { console.error(result.errors.join('\n')); process.exitCode = 1; }
  else console.log(check ? 'Home social markup check passed.' : `Home social markup synchronized (${result.changedFiles.length} pages updated).`);
}
