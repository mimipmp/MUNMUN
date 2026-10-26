import { resolveSocialPost } from '../../assets/js/home-social.js';
import { resolveDestinations } from '../../assets/js/external-links.js';
import { translations } from '../../assets/js/content.js';

const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const copy = key => `<span data-i18n="${key}">${escape(translations.en[key])}</span>`;
const newTab = ` ${copy('a11y.opensNewTab').replace('<span ', '<span class="visually-hidden" ')}`;

/** Saved fallback cards use the same validated selections as the browser controller. */
export function renderHomeSocial(posts, config) {
  const profiles = resolveDestinations(config);
  return ['instagram', 'tiktok'].map(platform => {
    const post = resolveSocialPost(platform, posts?.[platform]);
    const profile = profiles[platform];
    return `<article class="home-social-card" data-social-platform="${platform}" aria-labelledby="social-${platform}-title">
  <header class="social-card-header"><img src="/assets/icons/${platform}.svg" alt="" aria-hidden="true" width="24" height="24"><h3 id="social-${platform}-title">${copy(`footer.${platform}`)}</h3><span class="social-card-mark" aria-hidden="true">↗</span></header>
  <div class="social-card-content">
    <div class="social-media-mount" data-social-media="${platform}"></div>
    <p class="social-preview-hint">${copy(post ? 'social.previewHint' : 'social.unselected')}</p>
  </div>
  <div class="social-card-actions">
    ${post ? `<a class="social-item-link" data-social-item="${platform}" href="${escape(post.permalink)}" target="_blank" rel="noopener noreferrer">${copy(`social.${platform}.open`)}<span aria-hidden="true">↗</span>${newTab}</a>` : ''}
    ${profile ? `<a class="social-profile-link" data-external="${platform}" href="${escape(profile)}" target="_blank" rel="noopener noreferrer">${copy(`social.${platform}.follow`)}${newTab}</a>` : `<p class="social-profile-unavailable">${copy('contact.unavailable')}</p>`}
  </div>
</article>`;
  }).join('\n');
}
