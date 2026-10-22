import { getContactChannels } from '../../assets/js/site-structure.js';
import { translations } from '../../assets/js/content.js';
import { escapeHtml, translatedSpan, channelIcon } from './site-chrome.mjs';

function action(channel, labelKey, className) {
  return `<a class="${className}${channel.href ? '' : ' is-unavailable'}" data-external="${channel.id}"${channel.href ? ` href="${escapeHtml(channel.href)}"${channel.isSocial ? ' target="_blank" rel="noopener noreferrer"' : ''}` : ' aria-disabled="true"'}>${translatedSpan(labelKey)}<span aria-hidden="true">${channel.isSocial ? '↗' : '→'}</span>${channel.isSocial ? translatedSpan('a11y.opensNewTab', 'visually-hidden') : ''}</a>`;
}

export function renderContactCards(config) {
  const channels = getContactChannels(config);
  const email = channels.find(channel => channel.id === 'contact');
  const socials = channels.filter(channel => channel.isSocial);
  return `<article class="contact-email-panel" data-channel="contact" aria-labelledby="email-heading">
  <div class="contact-panel-top"><span class="contact-icon">${channelIcon(email)}</span><p class="contact-channel-label">${translatedSpan('contact.emailLabel')}</p><span class="contact-flower" aria-hidden="true">✳</span></div>
  <h2 id="email-heading" data-i18n="contact.emailTitle">${escapeHtml(translations.en['contact.emailTitle'])}</h2>
  <p class="contact-panel-body" data-i18n="contact.emailBody">${escapeHtml(translations.en['contact.emailBody'])}</p>
  <p id="contact-email-value" class="contact-email-value">${escapeHtml(email.value || translations.en['contact.unavailable'])}</p>
  <div class="contact-email-actions">
    ${action(email, 'contact.emailAction', 'button contact-email-action')}
    <button id="copy-contact-email" class="button button-outline" type="button" hidden>${translatedSpan('contact.copy')}<span aria-hidden="true">⧉</span></button>
  </div>
  <p data-channel-unavailable data-i18n="contact.unavailable"${email.href ? ' hidden' : ''}>${escapeHtml(translations.en['contact.unavailable'])}</p>
  <p id="contact-copy-status" class="contact-copy-status" role="status" aria-live="polite" aria-atomic="true"></p>
</article>
<div class="contact-social-section">
  <h2 class="contact-social-heading" data-i18n="contact.socialTitle">${escapeHtml(translations.en['contact.socialTitle'])}</h2>
  <div class="contact-social-grid">
${socials.map(channel => `<article class="contact-social-card" data-channel="${channel.id}" aria-labelledby="${channel.id}-heading">
    <span class="contact-icon">${channelIcon(channel)}</span>
    <h3 id="${channel.id}-heading" data-i18n="${channel.labelKey}">${escapeHtml(translations.en[channel.labelKey])}</h3>
    <p data-i18n="contact.${channel.id}Body">${escapeHtml(translations.en[`contact.${channel.id}Body`])}</p>
    ${action(channel, `contact.${channel.id}Action`, 'contact-social-action')}
    <p class="small-note" data-channel-unavailable data-i18n="contact.unavailable"${channel.href ? ' hidden' : ''}>${escapeHtml(translations.en['contact.unavailable'])}</p>
  </article>`).join('\n')}
  </div>
</div>`;
}
