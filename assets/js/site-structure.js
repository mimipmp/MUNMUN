import { resolveDestinations } from './external-links.js';

/** Shared static-page registry. Paths are relative to the domain root. */
export const sitePages = [
  { id: 'home', pathname: '/', file: 'index.html', titleKey: 'meta.title', descriptionKey: 'meta.description' },
  { id: 'munjai', pathname: '/nmunjai/', file: 'nmunjai/index.html', titleKey: 'munjai.meta.title', descriptionKey: 'munjai.meta.description' },
  { id: 'contact', pathname: '/contact/', file: 'contact/index.html', titleKey: 'contact.meta.title', descriptionKey: 'contact.meta.description' },
];

/** Contiguous Home content groups, in the same order as the shared menu. */
export const homeGroups = [
  { id: 'home', labelKey: 'nav.home', href: '/#home', sectionIds: ['home', 'problem', 'meet-munmun', 'inside-munmun'] },
  { id: 'why', labelKey: 'nav.why', href: '/#why-munmun', sectionIds: ['why-munmun'] },
  { id: 'how', labelKey: 'nav.how', href: '/#how-it-works', sectionIds: ['how-it-works', 'everyday-moments'] },
  { id: 'story', labelKey: 'nav.story', href: '/#our-story', sectionIds: ['our-story', 'coming-soon', 'social-media'] },
];

export const navigationItems = [
  ...homeGroups.map(({ id, labelKey, href }) => ({ id, labelKey, href })),
  { id: 'munjai', labelKey: 'nav.munjai', href: '/nmunjai/' },
  { id: 'contact', labelKey: 'nav.contact', href: '/contact/' },
];

/** Return readable channel values only when the corresponding destination is valid. */
export function getContactChannels(config) {
  const destinations = resolveDestinations(config);
  return [
    { id: 'contact', labelKey: 'footer.contact', href: destinations.contact, value: destinations.contact ? config.contactEmail : null, iconSrc: 'assets/icons/email.svg', isSocial: false },
    { id: 'instagram', labelKey: 'footer.instagram', href: destinations.instagram, value: destinations.instagram, iconSrc: 'assets/icons/instagram.svg', isSocial: true },
    { id: 'tiktok', labelKey: 'footer.tiktok', href: destinations.tiktok, value: destinations.tiktok, iconSrc: 'assets/icons/tiktok.svg', isSocial: true },
  ];
}
