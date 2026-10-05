import { initLanguage } from './language.js';
import { initNavigation } from './navigation.js';
import { initScrollReveal } from './scroll-reveal.js';

// Each feature initializes independently; the HTML remains an English fallback.
for (const initialize of [initLanguage, initNavigation, initScrollReveal]) {
  try { initialize(document); }
  catch (error) { console.error('FreshHer feature could not initialize:', error); }
}
