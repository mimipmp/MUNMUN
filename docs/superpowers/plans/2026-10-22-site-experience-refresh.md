# MUNMUN Site Experience Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking. The owner approved this plan and authorized Native implementation on 22 October 2026. Execution steps are complete; see the QA record for verification and explicit native-device limits.

**Goal:** Refresh MUNMUN's bilingual identity and shared page layout, add a useful Contact Us destination, and verify the entire three-page site across phone, tablet, and desktop layouts.

**Architecture:** Retain static HTML/CSS and small browser ES modules. Centralize navigation/page definitions and validated contact-channel descriptors, then synchronize marked shared regions into saved HTML with a focused Node authoring command. Contact Us adds only a route, channel cards, and a progressively enhanced email-copy action; existing mascot behavior and language persistence remain intact.

**Tech Stack:** HTML5, CSS, vanilla JavaScript ES modules, Node.js 24+ built-ins; optional Playwright development tooling using available browser engines. No framework, runtime dependency, backend, or mandatory deployment build.

**Spec:** [Site Experience Refresh Design](../specs/2026-10-22-site-experience-refresh-design.md). Read it for exact copy, contact flow, confirmed answers, layout rules, and device matrix.

## Global Constraints

- Home headline: **`Munjai with MUNMUN`** in English and **`มั่นใจกับมันมัน`** in Thai, without a trailing period.
- CI colors: yellow **`#fff5d0`**, green **`#92b7a1`**, pink **`#f490b1`**. Supporting dark text/focus color remains **`#294337`**.
- Header means **shorter in height**, not narrower horizontally. Closed content minimum: **64px desktop / 56px compact**, plus the existing 1px border; allow growth for zoom/text.
- Expanded navigation starts at **75rem**; keep the horizontal content maximum **72rem** and standalone interaction targets at least **44×44 CSS px**.
- Footer: two outer columns from **48rem**; below that stack them. Left section has three left-aligned rows; right menu always uses a two-column grid.
- Community grid uses three CSS columns but only **Instagram and TikTok** cells. No email, dummy third item, or invented account.
- All final menus contain the same seven destinations, with **Contact Us last**, linking to **`/contact/`**.
- Preserve all owner-provided destination strings and query parameters in `site-config.js`; `freshher.language`, existing section IDs, and mascot outfit behavior remain compatible.
- Saved HTML must contain usable navigation, social/contact links, and English fallback content without JavaScript.
- Reuse the existing MUNMUN wordmark/dot; a new official product-logo design and final mascot/marketing imagery are outside this refresh.
- No contact form, submission backend, invented contact details/response promise, new runtime package, or publication.

## Review Focus

1. Configuration changes, invalid channels, and stale generated HTML: Contact Us and every footer must agree, with no fake destinations; Task 2 owns resolver/generator tests and Task 3 owns contact-page integration.
2. Seven translated menus around 1199/1200px, zoom, and mobile rotation: labels and EN/TH stay reachable, touch targets stay usable, and Escape/resize focus survives; Tasks 1, 3, and 4 own browser checks.
3. No mail client or denied Clipboard API: visible/selectable email remains usable and failed copy never announces success; Task 3 owns unit/browser checks.
4. Cross-page anchors, slashless direct URLs, active-page metadata, and Back/Forward: reach the intended page/section without selector errors or wrong titles; Tasks 2–4 own route and browser checks.
5. Three-page responsive changes affecting the mascot: all 27 looks, reset, localization, image-failure recovery, and pending-selection cancellation remain correct; Task 4 reruns the existing mascot regression runner.

---

## File map and responsibilities

| File | Responsibility |
| --- | --- |
| `assets/css/tokens.css`, `assets/css/site.css` | Existing identity tokens, shorter header, shared footer and Home responsive rules |
| `assets/css/nmunjai.css` | Token-based mascot UI surfaces, sticky preview offset, responsive wardrobe integration |
| `index.html`, `assets/js/content.js` | Exact Home copy/fallback and matching English/Thai keys |
| `assets/js/navigation.js` | 75rem disclosure threshold and existing focus/fragment behavior |
| `assets/js/site-structure.js` — new | Shared page/menu definitions and contact-channel descriptors backed by configuration |
| `assets/js/external-links.js` | Export shared destination resolution; preserve runtime hydration and signup notices |
| `assets/icons/instagram.svg`, `tiktok.svg`, `email.svg` — new | Recognizable local channel icons; decorative within named actions |
| `scripts/lib/site-chrome.mjs` — new | Pure English fallback header/footer rendering, translation hooks, escaped attributes |
| `scripts/sync-site-chrome.mjs` — new | Synchronize saved marked regions; read-only `--check` drift validation |
| `nmunjai/index.html`, `assets/js/nmunjai/main.js` | Same shared chrome; runtime social links; preserve mascot-specific initialization |
| `contact/index.html`, `assets/css/contact.css` — new | New semantic Contact Us page, primary email panel, secondary social cards |
| `scripts/lib/contact-markup.mjs` — new | Pure configured Contact Us card rendering for saved HTML |
| `assets/js/contact/main.js`, `assets/js/contact/contact.js` — new | Contact metadata/feature initialization and copy-email interaction |
| `scripts/serve.mjs` | Existing safe preview server; derive allowed page aliases from shared page definitions |
| `scripts/check-content.mjs`, `scripts/check-release.mjs` | Check every registered page, channel icon assets, and shared-region drift |
| `scripts/check-site-browser.mjs` — new | Persistent whole-site browser acceptance, device matrix, screenshot evidence |
| `scripts/check-nmunjai-browser.mjs` | Preserve and rerun existing mascot regression coverage |
| `tests/content.test.mjs`, `tests/navigation.test.mjs`, `tests/links.test.mjs`, `tests/serve.test.mjs`, `tests/release.test.mjs` | Extend current behavior checks without broadening unrelated functionality |
| `tests/site-structure.test.mjs`, `tests/site-chrome.test.mjs`, `tests/contact.test.mjs` — new | Shared descriptors, synchronization behavior, copy-email outcomes |
| `docs/assets/social-icons.md`, `docs/qa/2026-10-22-site-experience-refresh.md`, `README.md` | Icon sources, exact verification evidence, authoring/deployment handoff |

## Task 1: Apply identity copy and make the header shorter

**Files:** Modify `index.html`, `assets/js/content.js`, `assets/css/tokens.css`, `assets/css/site.css`, `assets/css/nmunjai.css`, `assets/js/navigation.js`, `tests/content.test.mjs`. Create `scripts/check-site-browser.mjs`.

**Interfaces:**
- Continue exporting `translations`, `initNavigation(root)`, and `getLocalSectionId(href, currentHref)` with their current behavior.
- Export `DESKTOP_NAV_QUERY = '(min-width: 75rem)'` from `navigation.js`; its `matchMedia` call and CSS expanded-navigation rules use that same query value.
- Add CSS tokens `--header-height-wide: 4rem`, `--header-height-compact: 3.5rem`, and responsive `--header-height` for scroll/sticky offsets. Keep existing brand-token names and 72rem content width. Add `--color-surface-mint`, `--color-surface-pink`, `--color-rule`, and `--color-rule-strong` with the spec's exact mixes/opacities and base-color fallback.
- The new browser runner follows the existing mascot runner's same-process preview-server pattern. Load optional Playwright through `MUNMUN_PLAYWRIGHT_MODULE` or normal module resolution. Default to installed Edge/Chromium; `MUNMUN_BROWSER=webkit|firefox` selects another available engine. Log the actual engine; do not label Chromium emulation as native Safari.

- [x] **Step 1: Write failing copy assertions and browser acceptance.** Extend `tests/content.test.mjs`:

```js
assert.equal(translations.en['hero.title'], 'Munjai with MUNMUN');
assert.equal(translations.th['hero.title'], 'มั่นใจกับมันมัน');
assert.equal(translations.en['meta.title'], 'Munjai with MUNMUN');
assert.equal(translations.th['meta.title'], 'มั่นใจกับมันมัน | MUNMUN');
```

In the new browser runner, open Home in EN and TH and assert the visible `#hero-title` matches the two exact strings. At 1440px, assert the closed header is at most 65px including its border; at 390px, at most 57px. Assert hamburger/language/menu standalone targets have at least 44px width/height where visible. At 1199px the menu toggle is visible; at 1200px desktop menus are visible. These fixed-height assertions apply at normal 100% text/zoom only.

- [x] **Step 2: Run** `node --test --test-isolation=none tests/content.test.mjs` and `node scripts/check-site-browser.mjs` with the available Playwright module configured. Expect old-headline and old-height/threshold assertions to fail before edits. If a browser is unavailable, resolve that environment condition rather than treating it as a feature failure.
- [x] **Step 3: Update the pinned identity copy and tokens.** Change the English static H1/title and both translation dictionaries to the exact values above. Preserve metadata descriptions and mascot metadata. Audit hard-coded UI pastel values in `site.css`/`nmunjai.css`, using the agreed base colors/named tints for surfaces, borders, and states; preserve illustration colors and supporting readable text/focus color.
- [x] **Step 4: Implement the shorter responsive header.** Change the header minimum heights, matching 75rem CSS/JS disclosure thresholds, section scroll offsets, and mascot sticky offset. Preserve logo size/readability, 44px targets, Escape handling, mobile link closure, and resize focus behavior. Use minimum heights and wrapping, not a fixed/clipped box. The Contact link is added only in Task 3 when its page exists.
- [x] **Step 5: Run** the Task 1 Node/browser checks, then `node --test --test-isolation=none` and `node scripts/check-content.mjs`. Expect PASS. Check EN/TH title wrapping on both existing pages, expanded/collapsed navigation, focus on Escape/resize, and visible anchor headings.
- [x] **Step 6: Commit** with `feat: refresh MUNMUN headline and compact header`.

## Task 2: Synchronize page chrome, channel destinations, and the community footer

**Files:** Create `assets/js/site-structure.js`, three `assets/icons/*.svg` files, `scripts/lib/site-chrome.mjs`, `scripts/sync-site-chrome.mjs`, `tests/site-structure.test.mjs`, `tests/site-chrome.test.mjs`, `docs/assets/social-icons.md`. Modify `assets/js/external-links.js`, `assets/js/content.js`, `index.html`, `nmunjai/index.html`, `assets/css/site.css`, `assets/css/nmunjai.css`, `assets/js/nmunjai/main.js`, `tests/links.test.mjs`, `tests/serve.test.mjs`, `scripts/serve.mjs`, `scripts/check-content.mjs`, `scripts/check-release.mjs`, and `scripts/check-site-browser.mjs`.

**Interfaces:**
- Export `resolveDestinations(config: SiteConfig): { waitlist: string|null, contact: string|null, instagram: string|null, tiktok: string|null }` from `external-links.js`, extracting its current guarded destination logic. `initExternalLinks(root, config)` consumes it; preserve URL guards and signup notice behavior. `SiteConfig` is the shape already exported by `site-config.js`.
- In `site-structure.js`, define `PageId = 'home'|'munjai'|'contact'`. Export `sitePages: { id: PageId, pathname: string, file: string, titleKey: string, descriptionKey: string }[]`; initially register Home and N'Munjai. Export `navigationItems: { id: string, labelKey: string, href: string }[]` with the existing six items and the spec's root-relative destinations; Task 3 appends Contact Us and its page registration.
- Export `getContactChannels(config: SiteConfig): ContactChannel[]`, where `ContactChannel = { id: 'contact'|'instagram'|'tiktok', labelKey: string, href: string|null, value: string|null, iconSrc: string, isSocial: boolean }`. Return email first, then Instagram, then TikTok, with label keys `footer.contact`, `footer.instagram`, `footer.tiktok`. Resolve `href` through `resolveDestinations`; validated email `value` is its address, valid social `value` is the configured URL, and invalid channel values are null. Icons are `assets/icons/email.svg`, `instagram.svg`, `tiktok.svg`. Only Instagram/TikTok have `isSocial: true`.
- Export `renderSiteHeader(pageId: PageId): string` and `renderSiteFooter(pageId: PageId, config: SiteConfig): string` from `scripts/lib/site-chrome.mjs`. Import shared definitions/translations; English fallback text and `data-i18n` hooks are generated together. Escape values written into HTML attributes/text; invalid destinations render honest non-actionable unavailable states.
- Export `syncSiteChrome({ projectRoot: string, check: boolean }): Promise<{ changedFiles: string[], errors: string[] }>` from `scripts/sync-site-chrome.mjs`. The CLI uses the repo root, writes by default, and exits nonzero without writing in `--check` mode if saved regions differ. Recognize exactly one pair each of `<!-- site-header:start -->`/`<!-- site-header:end -->` and `<!-- site-footer:start -->`/`<!-- site-footer:end -->` per registered page. Validate marker counts for every page before writing; missing/duplicate markers fail without silently deleting page content.

- [x] **Step 1: Write failing channel/synchronization tests and footer browser checks.** Pin destination semantics:

```js
const channels = getContactChannels(siteConfig);
assert.deepEqual(channels.filter(x => x.isSocial).map(x => x.id), ['instagram', 'tiktok']);
assert.equal(channels[0].href, 'mailto:wearesheeo%40gmail.com');
assert.equal(channels.find(x => x.id === 'instagram').href, siteConfig.instagramUrl);
assert.equal(channels.find(x => x.id === 'tiktok').href, siteConfig.tiktokUrl);
assert.equal(getContactChannels({ ...siteConfig, instagramUrl: 'javascript:alert(1)' })
  .find(x => x.id === 'instagram').href, null);
```

In `tests/site-chrome.test.mjs`, use temporary project fixtures with both registered pages and marked regions: check mode reports drift without changing bytes; write mode replaces only those regions and preserves a literal main-content sentinel; a second check passes; missing/duplicate markers report errors. Verify all icon paths exist. In the browser runner, assert header/footer menu `href`/text sequences match on both pages, the community grid contains two social links and no email link, valid URLs preserve query strings, and JS-disabled footer links work. At 1024px there are two outer footer columns and two menu columns; at 390px the outer sections stack while the menu retains two columns and the social grid retains three tracks.

- [x] **Step 2: Run** `node --test --test-isolation=none tests/site-structure.test.mjs tests/site-chrome.test.mjs tests/links.test.mjs` and the updated browser runner. Expect missing-module/export and old-footer assertions to fail.
- [x] **Step 3: Implement the shared descriptors, resolver, icons, and pure renderers.** Vendor recognizable Instagram/TikTok SVG marks from Simple Icons upstream, recording exact source URLs/revision/notices in `docs/assets/social-icons.md`; author a simple envelope SVG locally. Serve assets locally without a CDN/icon package. Use 24px decorative marks inside named controls; visible platform captions keep the social cells understandable if an icon fails. Add `footer.community`, `a11y.opensNewTab`, and `contact.unavailable` to both dictionaries using the spec's exact copy; Task 3 adds the remaining contact keys. The footer renderer produces the spec's three brand/community rows, two social cells, two-column full menu, and copyright/status row. Reuse the current wordmark/dot as the logo treatment.
- [x] **Step 4: Implement the synchronizer and integrate both pages.** Add marked regions, run the synchronizer, replace the mascot mini-footer landmark with a normal in-page return action, and put one shared footer after each main. Initialize `initExternalLinks(root, siteConfig)` on N'Munjai so runtime footer destinations are validated there too. Use the shared registered-page list in preview/content/release checks; keep existing page aliases and safety checks. Add `--check` drift validation to the release flow while preserving the existing pure release collector API. Update the old global count assertion in `tests/serve.test.mjs` to inspect only primary navigation: N'Munjai now appears in both header and footer by design.
- [x] **Step 5: Run** `node scripts/sync-site-chrome.mjs`, `node scripts/sync-site-chrome.mjs --check`, the Task 2 tests, the full Node suite, content checker, and browser runner. Expect synchronization/content/functional checks PASS. Deliberately change a temporary fixture URL and confirm drift is detected; do not corrupt the actual project configuration for this check. Verify the two outer footer sections, three left rows, and both grid shapes visually in EN/TH.
- [x] **Step 6: Commit** with `feat: synchronize site navigation and community footer`.

## Task 3: Add Contact Us and connect the seventh menu

**Files:** Create `contact/index.html`, `assets/css/contact.css`, `assets/js/contact/contact.js`, `assets/js/contact/main.js`, `scripts/lib/contact-markup.mjs`, `tests/contact.test.mjs`. Modify `assets/js/site-structure.js`, `assets/js/content.js`, `scripts/sync-site-chrome.mjs`, `scripts/serve.mjs`, `scripts/check-content.mjs`, `scripts/check-release.mjs`, `tests/serve.test.mjs`, `tests/content.test.mjs`, `tests/release.test.mjs`, the generated regions in `index.html` and `nmunjai/index.html`, and `scripts/check-site-browser.mjs`.

**Interfaces:**
- Consume Task 2's `sitePages`, `navigationItems`, `getContactChannels`, `resolveDestinations`, and chrome renderers. Register `{ id: 'contact', pathname: '/contact/', file: 'contact/index.html', titleKey: 'contact.meta.title', descriptionKey: 'contact.meta.description' }`; append `{ id: 'contact', labelKey: 'nav.contact', href: '/contact/' }` to the menu list.
- Export `renderContactCards(config: SiteConfig): string` from `scripts/lib/contact-markup.mjs`. It renders the email panel/social cards from the same descriptors as the footer, using the spec's exact core copy and translation hooks. Add exactly one `<!-- contact-channels:start -->`/`<!-- contact-channels:end -->` region on Contact Us to the synchronizer. This keeps email text, hrefs, and unavailable states correct in saved HTML as well as at runtime.
- Export `copyContactEmail(email: string|null, clipboard: { writeText(value: string): Promise<void> }|null): Promise<boolean>` and `initContactPage(root: Document, config: SiteConfig): void` from `contact.js`. The helper rejects invalid email/API failures without throwing. The initializer updates the displayed email from validated configuration and binds the copy action; its button starts hidden in source HTML and is revealed/enabled only when its handler is ready and email is valid.
- DOM hooks: `#contact-email-value`, `#copy-contact-email`, `#contact-copy-status` (`role="status"`, polite/atomic). Entry initialization uses the existing `initLanguage(root, { titleKey: 'contact.meta.title', descriptionKey: 'contact.meta.description' })`, `initNavigation`, `initExternalLinks`, and `initContactPage`, independently guarded like the mascot entry.
- Preview aliases `/contact`, `/contact/`, `/contact/index.html` all return `contact/index.html`; unknown paths and traversal remain 404. No redirects or SPA rewrites are required by the local server.

- [x] **Step 1: Write failing copy/route/content tests and contact browser assertions.** Add these helper expectations with a narrowly scoped Clipboard API boundary fixture:

```js
let copied = null;
assert.equal(await copyContactEmail('wearesheeo@gmail.com', {
  async writeText(value) { copied = value; },
}), true);
assert.equal(copied, 'wearesheeo@gmail.com');
assert.equal(await copyContactEmail('invalid', null), false);
assert.equal(await copyContactEmail('wearesheeo@gmail.com', null), false);
assert.equal(await copyContactEmail('wearesheeo@gmail.com', {
  async writeText() { throw new Error('Denied'); },
}), false);
```

Extend HTTP tests to expect 200 and Contact content for all three aliases; validate both metadata keys and every translation hook. Browser checks assert the final menu sequence has seven items on all pages, Contact Us is rightmost in expanded navigation, each footer matches it, email is readable/actionable, social card hrefs equal footer hrefs, and contact metadata remains page-specific after EN/TH switches. Copy success/failure must produce the correct translated status. With scripts disabled, the email/social links and visible address work while Copy email stays hidden.

- [x] **Step 2: Run** `node --test --test-isolation=none tests/contact.test.mjs tests/serve.test.mjs tests/content.test.mjs` and the updated browser runner. Expect missing helper/page, 404 Contact aliases, and missing seventh-menu/translation assertions to fail.
- [x] **Step 3: Implement the Contact Us content and copy helper/controller.** Follow the spec's email-first flow and exact core copy. Keep email text selectable and safely wrappable. Use native links for email/social actions and clear local unavailable states; handle Clipboard API denial without hiding the address or claiming success. Add matching EN/TH keys, including accessible new-tab wording and page metadata. Do not collect messages or fabricate support details.
- [x] **Step 4: Register the page/menu and synchronize the whole site.** Place shared marked header/footer regions around the new main, extend synchronization with the configured card renderer, and run it. Contact Us now appears last in every header/footer; the footer community grid still contains only two social cells. Update preview/checker coverage to the third registered page and include icon images in release-file validation. Keep signup configuration and the mascot's metadata/controller intact.
- [x] **Step 5: Run** the Task 3 tests, full Node suite, synchronizer check, content checker, and browser runner. Expect PASS for functional checks. In a browser, test Home → Contact, inspect/intercept mailto/social navigation without sending messages, address copying and denied copy, EN/TH persistence, direct reload, return-home anchors, current-page marking, mobile menu closure, Back/Forward, and a temporary invalid-channel fixture. Preserve exact social URL query strings.
- [x] **Step 6: Commit** with `feat: add Contact Us page and shared contact actions`.

## Task 4: Complete the responsive audit and whole-site acceptance report

**Files:** Modify `scripts/check-site-browser.mjs`, `assets/css/site.css`, `assets/css/nmunjai.css`, `assets/css/contact.css`, and affected tests only for discovered failures. Update `README.md`; create `docs/qa/2026-10-22-site-experience-refresh.md`. Rerun `scripts/check-nmunjai-browser.mjs` unchanged unless shared selector assumptions need a justified update.

**Interfaces:**
- Consume the three registered pages, shared header/footer structure, and spec's exact device matrix. The whole-site runner remains `node scripts/check-site-browser.mjs`, with optional module/browser environment settings from Task 1. Device profiles configure emulation inputs; chosen browser engine and real-device coverage are reported separately.
- Screenshots live in ignored `output/playwright/site-experience-refresh/`; QA records commands, profile names/actual viewport values, language, browser engine, screenshots, and any unavailable native/engine checks.

- [x] **Step 1: Add acceptance checks for the complete profile matrix.** For each registered page and EN/TH, run the spec's named iPhone/Galaxy/Pixel/iPad profiles, desktop sizes, representative landscape orientations, and 767/768 plus 1199/1200 boundaries. Core browser assertions include:

```js
assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
assert.deepEqual(await page.locator('.footer-navigation a').evaluateAll(
  links => links.map(link => link.getAttribute('href')),
), await page.locator('#primary-navigation a').evaluateAll(
  links => links.map(link => link.getAttribute('href')),
));
```

Also verify usable target sizes, desktop/compact menu state, no clipped email/Thai labels, footer column geometry, single footer landmark, focus visibility, anchor visibility, reduced-motion behavior, script-disabled actions, blocked storage, and no unexpected errors/404s. For any layout bug found, keep its failing browser assertion before fixing CSS; do not invent an artificial failure when existing styles already pass a new check.

- [x] **Step 2: Run** the full whole-site browser matrix and record actual failures. Inspect screenshots of Home, Contact Us, and N'Munjai at compact phone, tablet portrait/landscape, and desktop sizes. Add native browser UI 200% zoom, effective 400%/320px reflow, and real iOS Safari/Android Chrome smoke checks when available; explicitly identify unavailable hardware/engines rather than substituting an emulation claim.
- [x] **Step 3: Fix demonstrated responsive defects.** Keep content-driven wrapping, normal vertical scrolling, the shared 44px targets, and flexible header/footer heights. Avoid device-name CSS and broad unrelated redesign. Recheck only affected cases while iterating, then rerun the complete acceptance set once fixes are ready.
- [x] **Step 4: Run final verification.** Commands: `node scripts/sync-site-chrome.mjs --check`; `node --test --test-isolation=none`; `node scripts/check-content.mjs`; `node scripts/check-site-browser.mjs`; `node scripts/check-nmunjai-browser.mjs`. Expect all applicable functional checks PASS, including the original mascot pending-load regression. Run `node scripts/check-release.mjs`: expect exit 1 with the existing ten Home placeholder issues and one temporary mascot-art issue, and no new link/file/translation/synchronization errors. Verify `git diff --check` and distinguish environment permission failures from code failures.
- [x] **Step 5: Write delivery documentation.** Record actual results/limits in the QA document. Update README for all three routes, the synchronization authoring command and `--check`, copied-email fallback, optional browser settings, exact channel configuration workflow, and deployment payload `index.html`, `nmunjai/`, `contact/`, `assets/`. Explain that changing contact configuration requires synchronization before review/deployment so no-JavaScript HTML also matches it. Preserve historical QA/design records.
- [x] **Step 6: Commit** with `test: verify responsive three-page MUNMUN experience`.

## Self-review and handoff

Requirement coverage: Home headline and CI → Task 1; shorter header → Task 1 and final seven-item fit in Tasks 3–4; shared three-row/two-column footer and synchronized social icons → Task 2; Contact Us content/icons/flow/last menu → Task 3; whole-site responsiveness and model references → Task 4, with checks added in each owning task. The companion report lists the same dependency order.

The initial six-item navigation in Task 2 is deliberate: it makes a working footer/shared-shell deliverable without publishing a broken Contact link. Task 3 adds the page and seventh menu together. Shared types, configuration keys, page IDs, marked-region names, and command names are consistent across tasks.

All five Review Focus entries have explicit test/check ownership. No new official logo or channel is assumed, no contact backend is implied, and the two confirmed clarification answers are reflected throughout. Implementation should preserve Native execution and wait for the owner's review of these planning artifacts.

## Implementation result

Implemented natively on `codex/site-experience-refresh`. Verification: 42 passing Node tests, 186 whole-site browser groups across 20 profiles, 13 mascot browser groups, synchronized three-page HTML, and 132 matching bilingual keys. The existing 11 image/draft-art release issues remain. See `docs/qa/2026-10-22-site-experience-refresh.md`; fresh whole-branch review found no Critical, Important, or Minor issues. The reviewer independently reran 20 focused Node checks plus synchronization/content/whitespace checks.
