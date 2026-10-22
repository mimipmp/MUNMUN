import { initLanguage } from '../language.js';
import { initNavigation } from '../navigation.js';
import { initExternalLinks } from '../external-links.js';
import { siteConfig } from '../site-config.js';
import { initContactPage } from './contact.js';

for (const initialize of [
  root => initLanguage(root, { titleKey: 'contact.meta.title', descriptionKey: 'contact.meta.description' }),
  initNavigation,
  root => initExternalLinks(root, siteConfig),
  root => initContactPage(root, siteConfig),
]) {
  try { initialize(document); }
  catch (error) { console.error('MUNMUN contact feature could not initialize:', error); }
}
