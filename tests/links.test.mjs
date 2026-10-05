import test from 'node:test';
import assert from 'node:assert/strict';

test('only public HTTPS destinations without credentials or control characters are accepted', async () => {
  const { isHttpsUrl } = await import('../assets/js/external-links.js');
  for (const value of [null, '', 'javascript:alert(1)', 'http://example.org', 'https://user:pass@example.org', 'https://example.org\n']) {
    assert.equal(isHttpsUrl(value), false, `reject ${JSON.stringify(value)}`);
  }
  assert.equal(isHttpsUrl('https://example.org/signup'), true);
});

test('contact email rejects malformed or header-injection input', async () => {
  const { isContactEmail } = await import('../assets/js/external-links.js');
  for (const value of [null, '', 'team', '@example.org', 'team@example.org\r\nBcc:someone@example.org', 'two addresses@example.org']) {
    assert.equal(isContactEmail(value), false);
  }
  assert.equal(isContactEmail('team@example.org'), true);
});

test('initial preview config reports all required missing destinations', async () => {
  const { validateDestinations } = await import('../assets/js/external-links.js');
  const { siteConfig } = await import('../assets/js/site-config.js');
  assert.deepEqual(validateDestinations(siteConfig), ['waitlistUrl', 'contactEmail', 'instagramUrl', 'tiktokUrl']);
});

const validConfig = {
  waitlistUrl: 'https://example.org/signup', contactEmail: 'team@example.org',
  instagramUrl: 'https://www.instagram.com/example/', tiktokUrl: 'https://www.tiktok.com/@example',
};

test('a complete configuration passes and each missing destination is identified independently', async () => {
  const { validateDestinations } = await import('../assets/js/external-links.js');
  assert.deepEqual(validateDestinations(validConfig), []);
  for (const key of Object.keys(validConfig)) assert.deepEqual(validateDestinations({ ...validConfig, [key]: null }), [key]);
});

test('malformed HTTPS addresses are rejected rather than silently repaired by URL parsing', async () => {
  const { isHttpsUrl } = await import('../assets/js/external-links.js');
  for (const value of ['https:example.org', 'https:///example.org', 'https://']) assert.equal(isHttpsUrl(value), false, value);
});

test('contact destinations cannot smuggle mail headers or malformed domain labels', async () => {
  const { isContactEmail } = await import('../assets/js/external-links.js');
  for (const value of ['team@example.org?bcc=someone@example.org', 'team@example.org?subject=test', 'team@example..org', '.team@example.org']) assert.equal(isContactEmail(value), false, value);
});
