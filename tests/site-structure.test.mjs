import test from 'node:test';
import assert from 'node:assert/strict';
import { stat, readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { siteConfig } from '../assets/js/site-config.js';

const expectedMenu = ['/#home', '/#why-munmun', '/#how-it-works', '/#our-story', '/nmunjai/', '/contact/'];
const expectedSections = ['home', 'problem', 'meet-munmun', 'inside-munmun', 'why-munmun', 'how-it-works', 'everyday-moments', 'our-story', 'coming-soon', 'social-media'];

test('four Home groups describe the full reading order and produce six menu destinations', async () => {
  const { homeGroups, navigationItems } = await import('../assets/js/site-structure.js');
  assert.equal(homeGroups?.length, 4);
  assert.deepEqual(homeGroups.flatMap(group => group.sectionIds), expectedSections);
  assert.deepEqual(navigationItems.map(item => item.href), expectedMenu);
});

test('ten Home sections retain translation hooks, image slots, actions and deep links', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  let baseline = execFileSync('git', ['show', '05d5362:index.html'], { encoding: 'utf8' });
  const sections = source => [...source.matchAll(/<section id="([^"]+)"[\s\S]*?<\/section>/g)];
  // Compare historical structure after approved fragment renames and copy revisions.
  for (const oldSection of sections(baseline)) {
    const heading = oldSection[0].match(/aria-labelledby="([^"]+)"/)?.[1];
    const current = sections(html).find(section => section[0].includes('aria-labelledby="' + heading + '"'));
    if (current && current[1] !== oldSection[1]) {
      baseline = baseline.replaceAll('id="' + oldSection[1] + '"', 'id="' + current[1] + '"')
        .replaceAll('href="#' + oldSection[1] + '"', 'href="#' + current[1] + '"')
        .replaceAll('href="/#' + oldSection[1] + '"', 'href="/#' + current[1] + '"');
    }
  }
  assert.deepEqual(sections(html).map(match => match[1]), expectedSections);
  const normalize = source => source
    // Approved photo replacements and pitch copy retain the surrounding hooks and structure.
    .replace(/<figure\b[^>]*data-asset-slot="(hero-product|meet-product|step-brush|step-go|moment-commute|moment-classes|moment-presentation|moment-friends|story-team)"[^>]*>[\s\S]*?<\/figure>/g, '<figure data-asset-slot="$1"></figure>')
    .replace(/(<[^>]+\bdata-i18n="[^"]+"[^>]*>)[^<]*(<\/[^>]+>)/g, '$1COPY$2')
    .replace(/(<span class="section-number"[^>]*>)\d+(<\/span>)/g, '$1NUMBER$2')
    .replace(/<figcaption class="asset-signature"[\s\S]*?<\/figcaption>/g, '')
    .replace(/<span class="mini-wordmark"[\s\S]*?<\/span>/g, '')
    .replace(/\s+/g, ' ').trim();
  for (const [, id] of sections(baseline)) {
    const current = sections(html).filter(match => match[1] === id);
    assert.equal(current.length, 1, id);
    const old = sections(baseline).find(match => match[1] === id);
    if (id === 'how-it-works') {
      assert.deepEqual([...current[0][0].matchAll(/<h3 data-i18n="how\.[^"]+">([^<]+)<\/h3>/g)].map(match => match[1]), ['01 — Press', '02 — Comb', '03 — Fresh']);
      assert.equal((current[0][0].match(/class="step-card"/g) || []).length, 3);
    } else {
      assert.equal(normalize(current[0][0]), normalize(old[0]), `${id} content changed`);
    }
  }
  assert.equal((html.match(/data-asset-slot=/g) || []).length, 10);
  const numbers = sections(html).filter(match => match[1] !== 'home').map(match => match[0].match(/class="section-number"[^>]*>(\d+)/)?.[1]);
  assert.deepEqual(numbers, ['02', '03', '04', '05', '06', '07', '08', '09', '10']);
  assert.match(html, /href="#coming-soon"/);
});

test('saved header and footer menus agree on every page without a Coming Soon menu', async () => {
  const { sitePages } = await import('../assets/js/site-structure.js');
  for (const page of sitePages) {
    const html = await readFile(new URL(`../${page.file}`, import.meta.url), 'utf8');
    for (const marker of ['id="primary-navigation"', 'class="footer-navigation"']) {
      const nav = html.slice(html.indexOf(`<nav ${marker}`)).split('</nav>')[0];
      assert.deepEqual([...nav.matchAll(/href="([^"]+)"/g)].map(match => match[1]), expectedMenu, `${page.id} ${marker}`);
    }
  }
});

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
