import { initCombSection } from './comb/section.js';
import { initLanguage } from './language.js';
import { initNavigation } from './navigation.js';
import { initScrollReveal } from './scroll-reveal.js';
import { initExternalLinks } from './external-links.js';
import { siteConfig } from './site-config.js';
import { homeSocialPosts } from './home-social-config.js';
import { initHomeSocialPreviews } from './home-social.js';

// Each feature initializes independently; the HTML remains an English fallback.
for (const initialize of [initLanguage, initNavigation, initScrollReveal, root => initExternalLinks(root, siteConfig), root => initHomeSocialPreviews(root, homeSocialPosts), initCombSection]) {
  try { initialize(document); }
  catch (error) { console.error('MUNMUN feature could not initialize:', error); }
}
