# Home Selected Social Previews Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show the owner-selected Instagram post and TikTok video in two responsive Home panels immediately before the footer.

**Architecture:** Keep canonical selections in a focused public configuration, with a pure provider URL resolver shared by a saved-HTML generator and Home’s browser controller. Render accessible fallback cards at authoring time, then lazily mount provider iframes as progressive enhancement. Use existing profile configuration, language events, and static hosting without a social API/backend.

**Tech Stack:** Existing HTML/CSS, vanilla JavaScript ES modules, Node.js 24+ built-ins, provider-hosted iframes, optional existing Playwright/Edge library. No new runtime package.

**Spec:** [Home routine and selected social previews design](../specs/2026-10-26-home-routine-social-design.md), sections 2 onward. Owner approved execution on 26 October 2026. Implement after the routine plan when doing both; this feature does not depend on its copy changes.

## Global Constraints

- Add **`<section id="social-media">`** as the final child section of Home’s main content, directly before the footer.
- Desktop at **64rem and above**: two equal-width panels, Instagram left and TikTok right. Below **64rem**: stack Instagram, then TikTok.
- Render only the two selected items. Keep the existing six-item menu.
- Instagram permalink: **`https://www.instagram.com/p/Derr4VgsHLP/`**.
- TikTok resolved permalink: **`https://www.tiktok.com/@sheeo55/video/7699104466183671061`**.
- TikTok parameters set **`autoplay=0`**, **`loop=0`**, and **`controls=1`**.
- Profile links continue to use `siteConfig.instagramUrl` and `siteConfig.tiktokUrl` **verbatim**, including their query strings.
- Do not invent a caption, testimonial, engagement count, screenshot, thumbnail, or publication date.
- No SDK, oEmbed credentials, backend proxy, third-party aggregator, or runtime dependency.
- An HTTP 200 or iframe `load` event is **not** proof that media is visible.

## Review Focus

1. Selected-post versus profile/short URLs: only canonical validated items become embed sources; profile links remain unchanged; Task 1 owns resolver/generator assertions.
2. Private/deleted/blocked provider content: each item’s external link remains visible and usable independently; Tasks 2–3 own intercepted-failure and real-platform checks.
3. No JavaScript, slow/offline providers, and repeated initialization: readable static cards survive and frames are not duplicated; Tasks 1–3 own saved markup/controller/browser checks.
4. Thai switching and active video state: only local labels/titles change, keeping the same iframe nodes; Task 2 owns language/identity checks.
5. 320px phones and different embed dimensions: no page overflow or cropped external actions; panels stack before native previews become too narrow; Task 3 owns layout checks at the breakpoint and zoom.

---

## File structure

| File | Responsibility |
|---|---|
| `assets/js/home-social-config.js` (new) | Exact source URLs and canonical selected permalinks |
| `assets/js/home-social.js` (new) | Pure provider resolver and idempotent iframe initialization/localization |
| `scripts/lib/home-social-markup.mjs` (new) | Escape and generate two saved fallback cards from validated configuration |
| `scripts/sync-home-social.mjs` (new) | Check/write only Home’s `home-social` marker region |
| `index.html` | Last Home section, heading and generated cards; existing footer untouched |
| `assets/css/home-social.css` (new) | Scoped panel, iframe, fallback, and breakpoint styles; linked only from Home |
| `assets/js/main.js` | Independent Home-social initializer |
| `assets/js/content.js` | Exact bilingual `social.*` strings from spec |
| `assets/js/site-structure.js` | Append `social-media` to the Story group’s content IDs; menus unchanged |
| `scripts/check-release.mjs` | Selection validity and social-markup drift checks |
| `tests/home-social.test.mjs` (new) | Resolver, rendered links, escaping, generator check/write behavior |
| `tests/site-structure.test.mjs` / `tests/release.test.mjs` | Ninth-section expectations and new release validation |
| `scripts/check-home-social-browser.mjs` (new) | Home embeds/fallbacks/layout/EN-TH checks with deterministic provider fixtures |
| `README.md` / `docs/qa/2026-10-26-home-social.md` (new QA) | Selection replacement, commands, real-platform evidence and limits |

All paths are relative to `C:/Users/prima/Documents/VSCode/MUNMUN`. Existing `sync-site-chrome.mjs` remains responsible for header/footer regions; the new generator must not change them.

### Task 1: Define selected items and generate saved social cards

**Files:** Create `assets/js/home-social-config.js`, resolver portion of `assets/js/home-social.js`, `scripts/lib/home-social-markup.mjs`, `scripts/sync-home-social.mjs`, `tests/home-social.test.mjs`; modify `index.html`, `assets/js/content.js`, `assets/js/site-structure.js`, `tests/site-structure.test.mjs`, `scripts/check-release.mjs`, `tests/release.test.mjs`.

**Interfaces:**
- `Platform = 'instagram'|'tiktok'`; `SocialSelection = {sourceUrl:string,permalink:string}`; `homeSocialPosts: {instagram:SocialSelection|null,tiktok:SocialSelection|null}`. Populate exact source URLs from the spec and the two pinned canonical permalinks.
- `resolveSocialPost(platform: Platform, selection: SocialSelection|null): SocialPost|null` in `assets/js/home-social.js`, with `SocialPost = {platform:Platform,permalink:string,embedSrc:string}`. Use `isHttpsUrl()` plus strict provider/path matching; invalid input returns null. Construct embed sources from IDs and fixed origins only. Source URLs are provenance, not iframe inputs.
- `renderHomeSocial(posts: typeof homeSocialPosts, config: typeof siteConfig): string` in `scripts/lib/home-social-markup.mjs`; consume `resolveSocialPost()` and existing validated profile destinations. Use literal platform labels and spec translation hooks; HTML-escape text/attributes. Include mounts `[data-social-media="instagram"]` and `...="tiktok"`, links `[data-social-item="<platform>"]`, and independent profile links using `data-external`.
- `syncHomeSocial({projectRoot:string,check:boolean}): Promise<{changedFiles:string[],errors:string[]}>` in `scripts/sync-home-social.mjs`; exactly one ordered `home-social` marker pair, all validation before writes, no side effect on import. CLI supports `--check`.
- `collectHomeSocialReleaseIssues(posts): string[]` in `scripts/check-release.mjs`; valid pinned entries yield no new issues, null/invalid selections yield platform-specific issues. Include generator drift checks in the release CLI, preserving the existing 11 baseline issues.

- [x] **Step 1: Write failing model/generator tests** with exact assertions below; add rejection cases for `javascript:`, credentials, lookalike hosts, Instagram profile/Story URLs, malformed/encoded shortcode paths, TikTok profile URLs, and a raw short link mistakenly used as a permalink. Add fixtures for null entries, escaped profile query attributes, generated item/profile distinction, no iframe in fallback HTML, missing/duplicated/reversed markers causing zero writes, check mode detecting stale HTML without writing, and write/check idempotence.

```js
assert.equal(resolveSocialPost('instagram', homeSocialPosts.instagram).embedSrc,
  'https://www.instagram.com/p/Derr4VgsHLP/embed/');
assert.equal(resolveSocialPost('tiktok', homeSocialPosts.tiktok).embedSrc,
  'https://www.tiktok.com/player/v1/7699104466183671061?autoplay=0&loop=0&controls=1&description=1&music_info=1&rel=0');
assert.equal(resolveSocialPost('tiktok', {sourceUrl:'https://vt.tiktok.com/ZSgCpqYgn/',permalink:'https://vt.tiktok.com/ZSgCpqYgn/'}), null);
assert.deepEqual(collectHomeSocialReleaseIssues(homeSocialPosts), []);
```

- [x] **Step 2: Run** `node --test --test-isolation=none tests/home-social.test.mjs tests/release.test.mjs`; expect new-module/API failures before implementation.
- [x] **Step 3: Implement the configuration and pure resolver**, then `renderHomeSocial()` with spec copy/hooks, neutral preview hint, canonical item links, preserved profile URLs, and unavailable states. Keep original source URLs exactly as supplied; no visitor-side short-link resolution, fetches, scraped media, or raw embed HTML.
- [x] **Step 4: Add the final `#social-media` section** after `#coming-soon`, number 09; keep `home-social` markers around the generated two cards. Add dictionary keys from the spec. Append its ID to the existing Story group and update section count/order/number tests to nine sections; keep six menu destinations, ten original asset slots, other section content checks, and the routine plan’s intentional exception if already applied.
- [x] **Step 5: Implement the generator/check and release integration.** Generate only the marked social-card region, preserving all other bytes, then run `node scripts/sync-home-social.mjs`. Keep it independent of shared header/footer generation. Add README authoring commands in Task 3. No missing selection should generate an empty/broken `href` or an iframe source.
- [x] **Step 6: Run** Task 1 tests, `node scripts/sync-home-social.mjs --check`, `node scripts/check-content.mjs`, and `node scripts/sync-site-chrome.mjs --check`; expect PASS. Run release check; expect the original 11 issues only with these valid selections. Native previews are added by Task 2; static links already work.
- [x] **Step 7: Commit** these exact paths with `feat: configure selected Home social posts and saved fallback cards`.

### Task 2: Mount responsive provider previews without disrupting Home

**Files:** Complete `assets/js/home-social.js`; create `assets/css/home-social.css`, `scripts/check-home-social-browser.mjs`; modify `assets/js/main.js`, `index.html`, `tests/home-social.test.mjs`.

**Interfaces:** Consume Task 1’s `homeSocialPosts`, `resolveSocialPost()`, and saved mounts. Export `initHomeSocialPreviews(root: Document, posts: typeof homeSocialPosts): void`. Create one frame per valid platform, with `data-social-frame="<platform>"`, `src = SocialPost.embedSrc`, `loading='lazy'`, and translated `title` from the spec; add fullscreen permission where required, no autoplay grant. On `freshher:languagechange`, update frame titles only; shared `initLanguage()` updates local static hooks.

- [x] **Step 1: Add failing controller/browser assertions** for exactly two frames with exact sources, iframe titles, lazy loading, one frame per mount after calling initialization twice, no iframe for an invalid/null slot, and unchanged iframe identity/src across EN/TH changes. Assert the item link remains visible during held requests and provider errors; a provider response must not be classified as successful visible media merely because it fired `load`. Use intercepted minimal provider HTML for repeatable automated behavior, never as deployed content.
- [x] **Step 2: Run** `node --test --test-isolation=none tests/home-social.test.mjs` and `node scripts/check-home-social-browser.mjs` with the existing external Playwright module path; expect missing initializer/frame/style failures. The runner owns a local ephemeral server and closes its browser/server in `finally`.
- [x] **Step 3: Implement `initHomeSocialPreviews()`** with an explicit initialized marker per mount and safe DOM attribute assignment. Skip invalid/missing entries independently. Add it to Home’s existing isolated initializer loop, consuming `homeSocialPosts`. Preserve always-visible item/profile links and the neutral preview hint; keep remote content independent of navigation/language/scroll reveal.
- [x] **Step 4: Implement scoped responsive styles** in `assets/css/home-social.css` and link it from Home. Use a two-column equal grid at 64rem+, single column below, aligned panel headers/actions, reserved media space, capped 360px 9:16 TikTok and 400px/640px Instagram media areas, safe internal scrolling, and 44px external actions. Do not crop provider controls or create document overflow. Do not add post text or poster media not provided by the owner.
- [x] **Step 5: Run** Task 2 tests/runner; expect PASS for good, held, blocked, and null selections. Verify local links with JavaScript disabled. Assert Home still initializes language/navigation if one mount or provider fails; locale changes preserve the same frame elements. Confirm scripts remain local modules; only the two allowed iframe origins are introduced.
- [x] **Step 6: Commit** Task 2 paths with `feat: show responsive Instagram and TikTok previews on Home`.

### Task 3: Verify actual selections and finish the owner handoff

**Files:** Extend `scripts/check-home-social-browser.mjs`; modify `README.md`; create `docs/qa/2026-10-26-home-social.md`. Screenshots go under ignored `output/playwright/home-social/`.

**Interfaces:** Consume the two exact configured selections and existing `MUNMUN_PLAYWRIGHT_MODULE` browser library convention. Document the two canonical permalink fields and source provenance, `sync-home-social.mjs` write/check commands, and the distinction between selected-item and account links. Do not store credentials.

- [x] **Step 1: Add final browser acceptance assertions.** At 320, 390, 768, 1023, 1024, and 1440px in EN/TH, verify two panels become one column below 1024px, Instagram precedes TikTok, social is the last main section before the footer, no document overflow, outside links stay visible/reachable, and 200% effective zoom works. Test no JavaScript, one blocked iframe, both blocked, slow response, null selection, keyboard focus/links, and repeated initialization. Keep provider-request assertions separate from expected intercepted failures.
- [x] **Step 2: Manually open the two real selected embeds** in the implementation browser. Confirm the exact Instagram post and TikTok video display without substituting account previews, and exercise playback/controls without host-triggered autoplay. Check at desktop and narrow width; inspect iframe content visually rather than reading its cross-origin DOM. If platform/network/account restrictions prevent this, record the exact observed limitation and keep fallbacks; do not report native previews as verified. No additional selected URLs are needed from the owner at planning handoff.
- [x] **Step 3: Run** `node --test --test-isolation=none`, `node scripts/check-content.mjs`, `node scripts/sync-site-chrome.mjs --check`, `node scripts/sync-home-social.mjs --check`, and `node scripts/check-home-social-browser.mjs`; expect PASS with local network/browser permission. Run `node scripts/check-nmunjai-browser.mjs` as the regression check; expect the existing 17 groups to pass. Run `node scripts/check-release.mjs`; expect only the existing 11 placeholder/draft issues. Do not gate deterministic tests on live external availability.
- [x] **Step 4: Record QA and replacement instructions** in README/QA: exact selected IDs/links, dimensions/breakpoint, copy/language behavior, source URL resolution evidence, commands/results, screenshot paths, actual-platform availability, and devices not tested. Replacing a selection means setting its canonical permalink/source in `home-social-config.js`, running the social generator, then its checks; footer/account settings remain separate.
- [x] **Step 5: Commit** Task 3 files with `test: verify Home social previews and document selection updates`.

## Self-review and handoff

The owner’s second requirement maps to Task 1’s exact selected-item configuration and final-section placement, Task 2’s native previews/panels, and Task 3’s responsive/real-platform acceptance. All five Review Focus entries have tests. Resolver/controller/generator names agree across tasks. No fake media, automatic feeds, new menus, backend, publishing, or account changes are planned.

Source validation during planning resolved the provided TikTok short link to video `7699104466183671061`; Instagram’s selected `/embed/` endpoint returned an HTML document, with actual public media still requiring visual verification. Current official TikTok player documentation was consulted; no deprecated embed-script flow is planned. Only planning documents were authored.

The session already uses Native execution. Retain that approach for these two focused plans unless the owner requests a change; review both plans and obtain implementation authorization first.

## Implementation result

Completed natively on `codex/home-routine-social`: 65 Node tests, 8 Home social browser groups, 17 mascot regression groups passed. Both real selected items rendered in Edge and TikTok played after a click. See `docs/qa/2026-10-26-home-social.md`.
