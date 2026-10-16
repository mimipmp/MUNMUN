import { translations } from './content.js';

export function getLocalSectionId(href, currentHref) {
  try {
    const current = new URL(currentHref);
    const target = new URL(href, current);
    if (target.origin !== current.origin || target.pathname !== current.pathname || target.search !== current.search || !target.hash) return null;
    return decodeURIComponent(target.hash.slice(1)) || null;
  } catch { return null; }
}

export function initNavigation(root) {
  const button = root.querySelector('#menu-toggle');
  const nav = root.querySelector('#primary-navigation');
  const desktop = root.defaultView.matchMedia('(min-width: 64rem)');
  let open = false;
  function label() {
    const key = open ? 'a11y.menuClose' : 'a11y.menuOpen';
    button.dataset.i18nAriaLabel = key;
    button.setAttribute('aria-label', translations[root.documentElement.lang][key]);
  }
  function setOpen(next, returnFocus = false) {
    open = next;
    nav.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
    label();
    if (returnFocus) button.focus();
  }
  button.addEventListener('click', () => setOpen(!open));
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape' && open) { setOpen(false, true); event.preventDefault(); }
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    if (!desktop.matches) {
      const sectionId = getLocalSectionId(link.href, root.defaultView.location.href);
      const target = sectionId ? root.getElementById(sectionId) : null;
      setOpen(false);
      // Keep focus on the section the visitor selected, not inside a hidden menu.
      target?.focus({ preventScroll: true });
    }
  }));
  desktop.addEventListener('change', () => {
    const focusInMenu = nav.contains(root.activeElement);
    const focusOnButton = root.activeElement === button;
    setOpen(false);
    if (!desktop.matches && focusInMenu) button.focus();
    if (desktop.matches && focusOnButton) nav.querySelector('a')?.focus();
  });
  root.addEventListener('freshher:languagechange', label);
  label();
  button.hidden = false;
  root.documentElement.classList.add('nav-ready');
}
