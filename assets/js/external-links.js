import { translations } from './content.js';

export function isHttpsUrl(value) {
  if (typeof value !== 'string' || !/^https:\/\/[^/\\?#]/i.test(value) || /[\\\s\u0000-\u001f\u007f]/.test(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && Boolean(url.hostname) && !url.username && !url.password;
  } catch { return false; }
}

export function isContactEmail(value) {
  if (typeof value !== 'string' || value.length > 254) return false;
  const parts = value.split('@');
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  return local.length <= 64 && /^[A-Za-z0-9!#$%&'*+\/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+\/=?^_`{|}~-]+)*$/.test(local)
    && domain.includes('.') && domain.split('.').every(label => /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/.test(label));
}

export function resolveDestinations(config) {
  return {
    waitlist: isHttpsUrl(config.waitlistUrl) ? config.waitlistUrl : null,
    contact: isContactEmail(config.contactEmail) ? `mailto:${encodeURIComponent(config.contactEmail)}` : null,
    instagram: isHttpsUrl(config.instagramUrl) ? config.instagramUrl : null,
    tiktok: isHttpsUrl(config.tiktokUrl) ? config.tiktokUrl : null,
  };
}

export function initExternalLinks(root, config) {
  const destinations = resolveDestinations(config);
  root.querySelectorAll('[data-external]').forEach(link => {
    const destination = destinations[link.dataset.external];
    link.classList.toggle('is-unavailable', !destination);
    if (destination) {
      link.setAttribute('href', destination);
      link.removeAttribute('aria-disabled');
      if (link.dataset.external !== 'contact') {
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
      } else {
        link.removeAttribute('target');
        link.removeAttribute('rel');
      }
    } else {
      for (const attribute of ['href', 'target', 'rel']) link.removeAttribute(attribute);
      link.setAttribute('aria-disabled', 'true');
    }
    const footerNotice = link.closest('.footer-link-slot')?.querySelector('small');
    if (footerNotice) footerNotice.hidden = Boolean(destination);
    const channelNotice = link.closest('[data-channel]')?.querySelector('[data-channel-unavailable]');
    if (channelNotice) channelNotice.hidden = Boolean(destination);
  });
  const updateNotices = () => {
    const key = destinations.waitlist ? 'soon.external' : 'soon.unavailable';
    const copy = translations[root.documentElement.lang === 'th' ? 'th' : 'en'];
    root.querySelectorAll('[data-waitlist-notice]').forEach(notice => {
      notice.dataset.i18n = key;
      notice.textContent = copy[key];
    });
  };
  updateNotices();
  root.addEventListener('freshher:languagechange', updateNotices);
}

export function validateDestinations(config) {
  return ['waitlistUrl', 'contactEmail', 'instagramUrl', 'tiktokUrl'].filter(key =>
    key === 'contactEmail' ? !isContactEmail(config[key]) : !isHttpsUrl(config[key]));
}
