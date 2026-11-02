import {checkCombModel} from './check-comb-model.mjs';
export {checkCombModel as collectCombReleaseIssues};
import { readFile, stat } from 'node:fs/promises';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve, extname, sep } from 'node:path';
import { validateDestinations } from '../assets/js/external-links.js';
import { siteConfig } from '../assets/js/site-config.js';
import { translations } from '../assets/js/content.js';
import { validateContent } from './check-content.mjs';
import { wardrobe, categories } from '../assets/js/nmunjai/catalog.js';
import { sitePages, getContactChannels } from '../assets/js/site-structure.js';
import { syncSiteChrome } from './sync-site-chrome.mjs';
import { homeSocialPosts } from '../assets/js/home-social-config.js';
import { resolveSocialPost } from '../assets/js/home-social.js';
import { syncHomeSocial } from './sync-home-social.mjs';

export const requiredSlots = ['hero-product', 'meet-product', 'step-press', 'step-brush', 'step-go', 'moment-commute', 'moment-classes', 'moment-presentation', 'moment-friends', 'story-team'];
const attribute = (markup, name) => markup.match(new RegExp(`(?:^|\\s)${name}=["']([^"']*)["']`, 'i'))?.[1];

// This inspects the project's controlled figure markup, not arbitrary HTML.
export function collectReleaseIssues(html, config) {
  const issues = validateDestinations(config).map(key => `Destination: ${key} is missing or invalid.`);
  const figures = [...html.matchAll(/<figure\b([^>]*)>([\s\S]*?)<\/figure>/gi)];
  for (const slot of requiredSlots) {
    const matches = figures.filter(figure => attribute(figure[1], 'data-asset-slot') === slot);
    if (matches.length !== 1) {
      issues.push(`Image slot: ${slot} must appear exactly once (found ${matches.length}).`);
      continue;
    }
    const [, attributes, body] = matches[0];
    const image = body.match(/<img\b([^>]*)>/i)?.[1];
    const placeholder = /\basset-placeholder\b/.test(attribute(attributes, 'class') || '') || /data-i18n=["']placeholder\./.test(body);
    if (placeholder || !image || !attribute(image, 'src') || !attribute(image, 'alt')?.trim()
      || !attribute(image, 'data-i18n-alt') || !(Number(attribute(image, 'width')) > 0) || !(Number(attribute(image, 'height')) > 0)) {
      issues.push(`Image slot: ${slot} needs a real image, bilingual alt hook, and positive width/height; remove placeholder markup.`);
    }
  }
  return issues;
}

export async function validateImageFile(source, projectRoot) {
  const issue = `Image file: ${source || '(empty src)'} must be an existing image file inside assets/.`;
  if (typeof source === 'string' && source.startsWith('/assets/')) source = source.slice(1);
  if (typeof source !== 'string' || !source.startsWith('assets/') || /[\\?#]/.test(source)) return issue;
  let decoded;
  try { decoded = decodeURIComponent(source); } catch { return issue; }
  const assetsRoot = resolve(projectRoot, 'assets');
  const target = resolve(projectRoot, decoded);
  if (!target.startsWith(assetsRoot + sep) || !['.png', '.jpg', '.jpeg', '.webp', '.avif', '.svg', '.gif'].includes(extname(target).toLowerCase())) return issue;
  try { return (await stat(target)).isFile() ? null : issue; }
  catch { return issue; }
}

export function collectWardrobeReleaseIssues(catalog) {
  return catalog.artworkStatus === 'final' ? [] : ["Mascot artwork: N'Munjai uses supplied elements with a draft supporting body; approve the complete composition before publication."];
}

export function collectHomeSocialReleaseIssues(posts) {
  return ['instagram', 'tiktok'].filter(platform => !resolveSocialPost(platform, posts?.[platform]))
    .map(platform => `Home social: choose a valid public ${platform} post URL.`);
}

export function collectWardrobeAssetSources(catalog) {
  const sources = new Set([catalog.referenceSrc, catalog.defaultSrc, catalog.baseLayer.src, catalog.headLayer.src]);
  for (const category of categories) for (const style of catalog[category]) {
    if (style.thumbnailSrc) sources.add(style.thumbnailSrc);
    for (const variant of style.variants) for (const layer of variant.layers) sources.add(layer.src);
  }
  return [...sources];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const issues = [...collectReleaseIssues(html, siteConfig), ...collectWardrobeReleaseIssues(wardrobe), ...collectHomeSocialReleaseIssues(homeSocialPosts)];
  const projectRoot = fileURLToPath(new URL('../', import.meta.url));
  issues.push(...await checkCombModel(projectRoot));
  issues.push(...(await syncSiteChrome({ projectRoot, check: true })).errors);
  issues.push(...(await syncHomeSocial({ projectRoot, check: true })).errors);
  const sources = new Set(collectWardrobeAssetSources(wardrobe));
  for (const page of sitePages) {
    const markup = await readFile(new URL(`../${page.file}`, import.meta.url), 'utf8');
    issues.push(...validateContent(markup, translations, page).map(issue => `${page.file}: ${issue}`));
    for (const image of markup.matchAll(/<img\b([^>]*)>/gi)) {
      const source = attribute(image[1], 'src');
      if (source) sources.add(source);
    }
  }
  for (const channel of getContactChannels(siteConfig)) sources.add(channel.iconSrc);
  for (const source of sources) {
    const issue = await validateImageFile(source, fileURLToPath(new URL('../', import.meta.url)));
    if (issue) issues.push(issue);
  }
  if (issues.length) {
    console.error(`Release check blocked (${issues.length} issues):\n${issues.join('\n')}`);
    process.exitCode = 1;
  } else {
    console.log('Automated release checks passed. Complete the manual release checklist in README.md before publishing.');
  }
}
