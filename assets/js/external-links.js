// Validation contract only. Live link binding belongs to Part 6.
export function isHttpsUrl(value) {
  if (typeof value !== 'string' || !value || /[\s\u0000-\u001f\u007f]/.test(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && Boolean(url.hostname) && !url.username && !url.password;
  } catch { return false; }
}

export function isContactEmail(value) {
  return typeof value === 'string' && /^[^\s@\u0000-\u001f\u007f]+@[^\s@\u0000-\u001f\u007f]+\.[^\s@\u0000-\u001f\u007f]+$/.test(value);
}

export function validateDestinations(config) {
  return ['waitlistUrl', 'contactEmail', 'instagramUrl', 'tiktokUrl'].filter(key =>
    key === 'contactEmail' ? !isContactEmail(config[key]) : !isHttpsUrl(config[key]));
}
