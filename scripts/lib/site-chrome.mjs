import { navigationItems, getContactChannels } from '../../assets/js/site-structure.js';
import { translations } from '../../assets/js/content.js';

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

export function translatedSpan(key, className = '') {
  if (typeof translations.en[key] !== 'string') throw new Error(`Missing English fallback: ${key}`);
  return `<span${className ? ` class="${escapeHtml(className)}"` : ''} data-i18n="${escapeHtml(key)}">${escapeHtml(translations.en[key])}</span>`;
}

function menuLinks(pageId) {
  return navigationItems.map(item => `<a href="${escapeHtml(item.href)}"${item.id === pageId ? ' aria-current="page"' : ''}>${translatedSpan(item.labelKey)}</a>`).join('\n');
}

function renderBrandHomeLink(size) {
  return `<a class="brand-link" href="/" aria-label="${escapeHtml(translations.en['a11y.brandHome'])}" data-i18n-aria-label="a11y.brandHome"><img class="brand-logo" src="/assets/images/brand/munmun-logo.png" alt="MUNMUN" width="${size}" height="${size}"></a>`;
}

export function renderSiteHeader(pageId) {
  return `<header class="site-header">
  <div class="container header-inner">
    ${renderBrandHomeLink(44)}
    <button id="menu-toggle" class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-navigation" aria-label="Open navigation" data-i18n-aria-label="a11y.menuOpen" hidden><span></span><span></span></button>
    <nav id="primary-navigation" class="primary-navigation" aria-label="Main navigation" data-i18n-aria-label="a11y.primaryNavigation">
${menuLinks(pageId)}
    </nav>
    <div class="header-controls">
      <div id="language-controls" class="language-controls" role="group" aria-label="Website language" data-i18n-aria-label="a11y.languageGroup" hidden>
        <button type="button" data-language="en" aria-pressed="true" aria-label="Read in English" data-i18n-aria-label="a11y.english">EN</button>
        <span aria-hidden="true" class="language-divider">/</span>
        <button type="button" data-language="th" aria-pressed="false" aria-label="Read in Thai" data-i18n-aria-label="a11y.thai">TH</button>
      </div>
    </div>
  </div>
</header>`;
}

export function channelIcon(channel) {
  return `<img src="/${escapeHtml(channel.iconSrc)}" alt="" aria-hidden="true" width="24" height="24">`;
}

export function renderSiteFooter(pageId, config) {
  const socials = getContactChannels(config).filter(channel => channel.isSocial).map(channel => `<div class="social-cell" data-channel="${channel.id}">
  <a class="social-link${channel.href ? '' : ' is-unavailable'}" data-external="${channel.id}"${channel.href ? ` href="${escapeHtml(channel.href)}" target="_blank" rel="noopener noreferrer"` : ' aria-disabled="true"'}>
    ${channelIcon(channel)}${translatedSpan(channel.labelKey)}${translatedSpan('a11y.opensNewTab', 'visually-hidden')}
  </a>
  <small data-channel-unavailable data-i18n="contact.unavailable"${channel.href ? ' hidden' : ''}>${escapeHtml(translations.en['contact.unavailable'])}</small>
</div>`).join('\n');
  return `<footer class="site-footer">
  <div class="container footer-main">
    <div class="footer-brand">
      ${renderBrandHomeLink(96)}
      <p class="footer-community" data-i18n="footer.community">${escapeHtml(translations.en['footer.community'])}</p>
      <div class="footer-social-links">${socials}</div>
    </div>
    <nav class="footer-navigation" aria-label="Footer navigation" data-i18n-aria-label="a11y.footerNavigation">
${menuLinks(pageId)}
    </nav>
  </div>
  <div class="container footer-bottom"><span>© 2026 MUNMUN</span>${translatedSpan('footer.status')}</div>
</footer>`;
}
