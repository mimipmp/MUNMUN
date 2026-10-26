import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { siteConfig } from '../assets/js/site-config.js';
import { translations } from '../assets/js/content.js';

test('selected items resolve to exact provider URLs rather than profiles or short links', async () => {
  const { homeSocialPosts } = await import('../assets/js/home-social-config.js');
  const { resolveSocialPost } = await import('../assets/js/home-social.js');
  assert.equal(resolveSocialPost('instagram', homeSocialPosts.instagram).embedSrc, 'https://www.instagram.com/p/Derr4VgsHLP/embed/');
  assert.equal(resolveSocialPost('tiktok', homeSocialPosts.tiktok).embedSrc, 'https://www.tiktok.com/player/v1/7699104466183671061?autoplay=0&loop=0&controls=1&description=1&music_info=1&rel=0');
  assert.equal(homeSocialPosts.instagram.sourceUrl, 'https://www.instagram.com/p/Derr4VgsHLP/?utm_source=ig_web_copy_link&srtk=MzRlODBiNWFlZA==');
  assert.equal(homeSocialPosts.tiktok.sourceUrl, 'https://vt.tiktok.com/ZSgCpqYgn/');
  assert.equal(resolveSocialPost('instagram', { permalink: 'https://instagram.com/reel/Another_123/?utm_source=x' }).permalink, 'https://www.instagram.com/reel/Another_123/');
});

test('invalid selections cannot supply arbitrary frame URLs', async () => {
  const { resolveSocialPost } = await import('../assets/js/home-social.js');
  for (const platform of ['instagram', 'tiktok']) {
    for (const permalink of ['javascript:alert(1)', 'http://www.instagram.com/p/ABC/', 'https://evil.test/p/ABC/', 'https://www.instagram.com.evil.test/p/ABC/', 'https://a:b@www.instagram.com/p/ABC/', 'https://www.instagram.com/account/', 'https://www.instagram.com/stories/account/123/', 'https://www.instagram.com/p/%41BC/', 'https://www.instagram.com/other/../p/ABC/', 'https://www.instagram.com/p/ABC/extra/', 'https://www.tiktok.com/@account', 'https://vt.tiktok.com/ZSgCpqYgn/', 'https://www.tiktok.com/@account/video/not-a-number']) {
      assert.equal(resolveSocialPost(platform, { permalink }), null, platform + ' ' + permalink);
    }
    for (const value of [null, undefined, {}, 'bad']) assert.equal(resolveSocialPost(platform, value), null);
  }
  assert.equal(resolveSocialPost('__proto__', { permalink: 'https://www.instagram.com/p/ABC/' }), null);
});

test('saved cards distinguish item and profile links and safely handle absent selections', async () => {
  const { renderHomeSocial } = await import('../scripts/lib/home-social-markup.mjs');
  const { homeSocialPosts } = await import('../assets/js/home-social-config.js');
  const markup = renderHomeSocial(homeSocialPosts, siteConfig);
  assert.match(markup, /data-social-item="instagram"[^>]*href="https:\/\/www.instagram.com\/p\/Derr4VgsHLP\/"/);
  assert.match(markup, /data-social-item="tiktok"[^>]*href="https:\/\/www.tiktok.com\/@sheeo55\/video\/7699104466183671061"/);
  assert.ok(markup.includes(siteConfig.instagramUrl));
  assert.ok(markup.includes(siteConfig.tiktokUrl.replaceAll('&', '&amp;')));
  assert.doesNotMatch(markup, /<iframe|<script|autoplay=/);
  const unavailable = renderHomeSocial({ instagram: null, tiktok: null }, { instagramUrl: null, tiktokUrl: null });
  assert.doesNotMatch(unavailable, /data-social-item=|href=""|href="null"/);
  assert.equal((unavailable.match(/data-i18n="social.unselected"/g) || []).length, 2);
  const escaped = renderHomeSocial(homeSocialPosts, { ...siteConfig, instagramUrl: 'https://instagram.com/account?tag="x"&a=1' });
  assert.ok(escaped.includes('&quot;x&quot;&amp;a=1'));
});

test('social generator check/write is isolated idempotent and validates markers before writing', async () => {
  const { syncHomeSocial } = await import('../scripts/sync-home-social.mjs');
  const root = await mkdtemp(join(tmpdir(), 'munmun-social-'));
  const file = join(root, 'index.html');
  const original = '<header>KEEP</header><main><!-- home-social:start -->old<!-- home-social:end --></main><footer>KEEP</footer>';
  try {
    await writeFile(file, original);
    assert.equal((await syncHomeSocial({ projectRoot: root, check: true })).errors.length, 1);
    assert.equal(await readFile(file, 'utf8'), original);
    assert.deepEqual((await syncHomeSocial({ projectRoot: root, check: false })).changedFiles, ['index.html']);
    const saved = await readFile(file, 'utf8');
    assert.ok(saved.startsWith('<header>KEEP</header><main>'));
    assert.ok(saved.endsWith('</main><footer>KEEP</footer>'));
    assert.deepEqual(await syncHomeSocial({ projectRoot: root, check: true }), { changedFiles: [], errors: [] });
    assert.deepEqual((await syncHomeSocial({ projectRoot: root, check: false })).changedFiles, []);
    for (const broken of ['no markers', '<!-- home-social:start --><!-- home-social:start --><!-- home-social:end -->', '<!-- home-social:end --><!-- home-social:start -->']) {
      await writeFile(file, broken);
      assert.ok((await syncHomeSocial({ projectRoot: root, check: false })).errors.length);
      assert.equal(await readFile(file, 'utf8'), broken);
    }
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('release validation requires both canonical selected items', async () => {
  const { homeSocialPosts } = await import('../assets/js/home-social-config.js');
  const { collectHomeSocialReleaseIssues } = await import('../scripts/check-release.mjs');
  assert.deepEqual(collectHomeSocialReleaseIssues(homeSocialPosts), []);
  assert.equal(collectHomeSocialReleaseIssues({ instagram: null, tiktok: null }).length, 2);
});

function documentFixture() {
  const events = {};
  const mounts = ['instagram','tiktok'].map(platform => ({ dataset: { socialMedia: platform }, frames: [], append(frame) { this.frames.push(frame); } }));
  const root = {
    documentElement: { lang: 'en' },
    querySelectorAll(selector) { return selector === '[data-social-media]' ? mounts : mounts.flatMap(x => x.frames); },
    createElement(tag) { assert.equal(tag, 'iframe'); return { dataset: {}, attributes: {}, setAttribute(key, value) { this.attributes[key] = value; } }; },
    addEventListener(name, fn) { (events[name] ||= []).push(fn); },
  };
  return { root, mounts, events };
}

test('preview initializer is idempotent localizes titles and keeps existing frames', async () => {
  const { homeSocialPosts } = await import('../assets/js/home-social-config.js');
  const { initHomeSocialPreviews, resolveSocialPost } = await import('../assets/js/home-social.js');
  assert.equal(typeof initHomeSocialPreviews, 'function');
  const { root, mounts, events } = documentFixture();
  initHomeSocialPreviews(root, homeSocialPosts);
  const original = mounts.map(x => x.frames[0]);
  initHomeSocialPreviews(root, homeSocialPosts);
  assert.deepEqual(mounts.map(x => x.frames.length), [1,1]);
  assert.equal(events['freshher:languagechange'].length, 1);
  for (const mount of mounts) {
    const frame = mount.frames[0];
    assert.equal(frame.src, resolveSocialPost(mount.dataset.socialMedia, homeSocialPosts[mount.dataset.socialMedia]).embedSrc);
    assert.equal(frame.loading, 'lazy');
    assert.equal(frame.title, translations.en[`social.${mount.dataset.socialMedia}.frameTitle`]);
    assert.ok(!frame.allow.includes('autoplay'));
  }
  root.documentElement.lang = 'th'; events['freshher:languagechange'][0]();
  assert.deepEqual(mounts.map(x => x.frames[0]), original);
  for (const mount of mounts) assert.equal(mount.frames[0].title, translations.th[`social.${mount.dataset.socialMedia}.frameTitle`]);
});

test('invalid selections and a failed mount do not prevent the other preview', async () => {
  const { homeSocialPosts } = await import('../assets/js/home-social-config.js');
  const { initHomeSocialPreviews } = await import('../assets/js/home-social.js');
  let f = documentFixture();
  initHomeSocialPreviews(f.root, { ...homeSocialPosts, instagram: null });
  assert.deepEqual(f.mounts.map(x => x.frames.length), [0,1]);
  f = documentFixture(); f.mounts[0].append = () => { throw Error('mount failed'); };
  assert.doesNotThrow(() => initHomeSocialPreviews(f.root, homeSocialPosts));
  assert.equal(f.mounts[1].frames.length, 1);
});
