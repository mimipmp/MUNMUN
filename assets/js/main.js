import { initLanguage } from './language.js';
import { initNavigation } from './navigation.js';
import { initScrollReveal } from './scroll-reveal.js';
import { initExternalLinks } from './external-links.js';
import { siteConfig } from './site-config.js';

// Each feature initializes independently; the HTML remains an English fallback.
for (const initialize of [initLanguage, initNavigation, initScrollReveal, root => initExternalLinks(root, siteConfig)]) {
  try { initialize(document); }
  catch (error) { console.error('FreshHer feature could not initialize:', error); }
}
