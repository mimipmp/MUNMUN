import { initLanguage } from '../language.js';
import { initNavigation } from '../navigation.js';
import { initDressUp } from './dress-up.js';

for (const initialize of [
  root => initLanguage(root, { titleKey: 'munjai.meta.title', descriptionKey: 'munjai.meta.description' }),
  initNavigation,
  initDressUp,
]) {
  try { initialize(document); }
  catch (error) { console.error("N'Munjai feature could not initialize:", error); }
}
