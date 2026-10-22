import test from 'node:test';
import assert from 'node:assert/strict';
import { stat } from 'node:fs/promises';
import { siteConfig } from '../assets/js/site-config.js';

test('contact channels share validated configured destinations and social-only membership', async () => {
  const { getContactChannels } = await import('../assets/js/site-structure.js');
  const channels = getContactChannels(siteConfig);
  assert.deepEqual(channels.map(x => x.id), ['contact', 'instagram', 'tiktok']);
  assert.deepEqual(channels.filter(x => x.isSocial).map(x => x.id), ['instagram', 'tiktok']);
  assert.equal(channels[0].href, 'mailto:wearesheeo%40gmail.com');
  assert.equal(channels[0].value, 'wearesheeo@gmail.com');
  assert.equal(channels[1].href, siteConfig.instagramUrl);
  assert.equal(channels[2].href, siteConfig.tiktokUrl);
  for (const channel of channels) assert.ok((await stat(new URL(`../${channel.iconSrc}`, import.meta.url))).isFile());
});

test('invalid and absent channel values become unavailable without fake destinations', async () => {
  const { getContactChannels } = await import('../assets/js/site-structure.js');
  const channels = getContactChannels({ contactEmail: 'bad\nmail', instagramUrl: 'javascript:alert(1)', tiktokUrl: null });
  for (const channel of channels) {
    assert.equal(channel.href, null);
    assert.equal(channel.value, null);
  }
});

test('runtime link hydration and static channels use the same destination resolution', async () => {
  const { resolveDestinations } = await import('../assets/js/external-links.js');
  assert.deepEqual(resolveDestinations({ ...siteConfig, waitlistUrl: null }), {
    waitlist: null, contact: 'mailto:wearesheeo%40gmail.com', instagram: siteConfig.instagramUrl, tiktok: siteConfig.tiktokUrl,
  });
});
