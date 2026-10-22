import { isContactEmail } from '../external-links.js';
import { getContactChannels } from '../site-structure.js';
import { translations } from '../content.js';

/** Copy only validated addresses and never report a denied write as success. */
export async function copyContactEmail(email, clipboard) {
  if (!isContactEmail(email)) return false;
  try {
    if (!clipboard || typeof clipboard.writeText !== 'function') return false;
    await clipboard.writeText(email);
    return true;
  } catch { return false; }
}

export function initContactPage(root, config) {
  const email = getContactChannels(config).find(channel => channel.id === 'contact').value;
  const value = root.getElementById('contact-email-value');
  const button = root.getElementById('copy-contact-email');
  const status = root.getElementById('contact-copy-status');
  let statusKey = null;
  const render = () => {
    const copy = translations[root.documentElement.lang === 'th' ? 'th' : 'en'];
    value.textContent = email || copy['contact.unavailable'];
    status.textContent = statusKey ? copy[statusKey] : '';
  };
  button.addEventListener('click', async () => {
    button.disabled = true;
    let clipboard = null;
    try { clipboard = root.defaultView.navigator.clipboard; } catch { /* Address remains selectable. */ }
    const success = await copyContactEmail(email, clipboard);
    statusKey = success ? 'contact.copied' : 'contact.copyFailed';
    render();
    button.disabled = false;
  });
  button.hidden = !email;
  root.addEventListener('freshher:languagechange', render);
  render();
}
