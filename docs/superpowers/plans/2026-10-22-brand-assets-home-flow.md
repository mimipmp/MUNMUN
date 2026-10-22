# MUNMUN Brand Assets and Home Flow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply the supplied product logo and ChulaNarak Thai font, align all retained Home content with a six-link menu, and make the footer menu narrower and right-aligned.

**Architecture:** Preserve the static three-page site and existing shared-markup synchronization. Define four Home groups once, export the supplied AI into committed PNG assets with a development-only utility, and update common CSS/renderers so all pages stay consistent. No backend, framework, or runtime package is added.

**Tech Stack:** HTML, CSS, vanilla JavaScript ES modules, Node.js 24+ / `node:test`; optional bundled Python with PDFium/Pillow for logo export; existing Playwright/Edge development checks.

**Spec:** `docs/superpowers/specs/2026-10-22-brand-assets-home-flow-design.md`

**Status:** Approved by the owner and implemented natively on 22 October 2026. All five tasks complete; fresh independent review clean. See the linked QA record for evidence and release prerequisites.

## Global Constraints

- Up to four Home groups, plus N'Munjai and Contact Us: exactly six proposed links, with Contact Us last.
- Menu order: Home, Why MUNMUN, How It Works, Our Story, N'Munjai, Contact Us; use existing Thai equivalents.
- Home section order: `home`, `problem`, `meet-freshher`, `why-freshher`, `how-it-works`, `everyday-moments`, `our-story`, `coming-soon`; preserve every ID, all narrative content, all ten image slots, and all configured destinations.
- Remove Coming Soon from menus only; retain launch content, waitlist, development note, and direct links.
- Use `D:\Mimi\3rd year\(SHE)EO\Website\munmun_logo.ai` unchanged as the logo source. Preserve its cream circle, artwork colors, and transparent outside corners; no generated/recolored substitute.
- Logo outputs: 1024px master, 16px/32px PNG favicons, 180px Apple touch icon; header display 44px, footer 96px; preserve 56px/64px header content heights and 44px controls.
- Thai source is the full supplied `TH Font` tree; use original ChulaNarak 400 normal, 700 normal, 400 italic; no font conversion/subsetting, no synthetic bold/italic, preserve notices and record hosting-permission prerequisite.
- Keep Montserrat English, existing palette `#fff5d0`, `#92b7a1`, `#f490b1`, supporting ink `#294337`, locale persistence, static/no-script content, and mascot behavior.
- Footer: two menu columns, desktop/tablet block capped at 24rem and aligned right from 48rem; fluid left-aligned stacked mobile block below 48rem. Instagram/TikTok only in the existing three-track social grid.
- Local implementation and review only; no push, merge, public deployment, external messages, or contact submissions are part of this plan.

## Review Focus

1. Saved old fragments, including `#coming-soon`, must still reach the original content after reordering (Task 1 and Task 5).
2. Illustrator artboard whitespace, opaque cream artwork, or antialiased edge pixels must not produce a tiny, square-backed, stretched, or clipped logo (Task 2).
3. A font successfully downloading does not prove Thai shaping/readability; verify actual diacritics and wrapping after font readiness, plus a missing-font fallback (Task 3 and Task 5).
4. Long Thai labels and compact tablet widths must not push the narrowed footer or compact header offscreen (Task 4 and Task 5).
5. No-JavaScript/deep-route loads and shared-markup regeneration must retain branding, working links, and all Home content (Tasks 1, 2, and 5).

---

## File responsibilities

| File | Responsibility/change |
| --- | --- |
| `assets/js/site-structure.js` | Four Home groups and derived shared menu; preserve page/contact registry APIs |
| `index.html` | Reorder intact Home sections; update section numbers, logo decorations, icon links, generated chrome |
| `contact/index.html`, `nmunjai/index.html` | Logo/icon links, generated chrome; mascot in-page decorative branding |
| `scripts/lib/site-chrome.mjs` | Shared supplied-image logo/home link in header and footer |
| `assets/js/content.js` | Bilingual accessible brand/Home label only if needed; retain all existing content strings |
| `scripts/export-brand-logo.py` (new) | Development-only PDF-compatible AI → cropped PNG master/icons |
| `assets/images/brand/` (new) | Master logo and three icon exports |
| `assets/fonts/chulanarak/` (new) | Complete unmodified supplied font tree, including readmes |
| `assets/css/tokens.css`, `assets/css/site.css` | Thai family/faces and metrics, image logo sizes, compact footer geometry |
| `assets/css/nmunjai.css` | Update its decorative logo selector only if the existing mobile rule requires it |
| `tests/site-structure.test.mjs`, `tests/site-chrome.test.mjs` | Group/order, preserved section content, menu parity and generated logo contracts |
| `tests/site-brand.test.mjs` (new), `tests/serve.test.mjs` | Three-page icon/assets integration and serving; font availability/unchanged bytes |
| `scripts/check-site-browser.mjs` | Updated menu expectation, font readiness, logo/footer/Home-flow checks and existing responsive matrix |
| `docs/assets/brand-assets.md` (new), `README.md` | Source/export/font notices, authoring/deployment instructions |
| `docs/qa/2026-10-22-brand-assets-home-flow.md` (new) | Results, screenshots, unavailable environments, outstanding release prerequisites |

Do not change contact destinations, mascot catalog/artwork, the preview server allowlist, or the synchronizer's public signature unless an actual failing integration test proves a need.

### Task 1: Match shared menus to the complete Home reading flow

**Files:** Modify `assets/js/site-structure.js`, `index.html`, generated chrome in all three HTML pages; extend `tests/site-structure.test.mjs`, `tests/site-chrome.test.mjs`; update the fixed menu expectation in `scripts/check-site-browser.mjs`.

**Interfaces:**
- Consume existing `renderSiteHeader(pageId)`, `renderSiteFooter(pageId, config)`, `syncSiteChrome({ projectRoot, check })`, and translation keys unchanged.
- Produce `homeGroups: Array<{ id: string, labelKey: string, href: string, sectionIds: string[] }>` with IDs `home`, `why`, `how`, `story` and section membership from the spec table.
- Preserve `navigationItems: Array<{ id: string, labelKey: string, href: string }>` by projecting those three fields from each group and appending `munjai` and `contact`; keep `sitePages` and `getContactChannels(config)` unchanged.

- [x] **Step 1: Add failing flow/integrity assertions.** In `tests/site-structure.test.mjs`, assert group count 4, exact six hrefs `['/#home', '/#why-freshher', '/#how-it-works', '/#our-story', '/nmunjai/', '/contact/']`, and exact flattened eight section IDs from Global Constraints. Read baseline Home from Git `05d5362:index.html` and current Home; compare each section's translation hooks, asset-slot names, action href/data-external values, headings, and narrative/card/quote text, allowing only the section-number change and later logo-only decoration replacement. Assert all old IDs exist exactly once, the launch signup survives, and actual section order equals the flattened groups. Compare header/footer menu destinations and order on all pages, including saved HTML.
- [x] **Step 2: Run** `node --test --test-isolation=none tests/site-structure.test.mjs tests/site-chrome.test.mjs`. Expected: new group/order assertions fail against the seven-link baseline; existing synchronization safety checks still pass.
- [x] **Step 3: Implement the grouping/menu and reorder intact section blocks.** Move `why-freshher` before `how-it-works`, update numbers, and run `node scripts/sync-site-chrome.mjs`. Keep the existing story launch link and `nav.soon` translation used by that in-page link; absence is required in menus, not all content. Do not add group wrapper markup or redesign text.
- [x] **Step 4: Run the focused tests,** `node scripts/sync-site-chrome.mjs --check`, and `node scripts/check-content.mjs`. Expected: all pass. Open Home and follow all four menu anchors and the story-to-launch action; confirm the eight sections remain in the agreed order. Update the browser script's hard-coded old menu list without weakening other assertions.
- [x] **Step 5: Commit** these files as `feat: align Home flow with four navigation groups`.

### Task 2: Export and install the supplied product logo and browser icons

**Files:** Create `scripts/export-brand-logo.py`, four files under `assets/images/brand/`, `docs/assets/brand-assets.md`, and `tests/site-brand.test.mjs`; modify `scripts/lib/site-chrome.mjs`, `assets/css/site.css`, applicable mascot decorative CSS, all three HTML pages, `assets/js/content.js`, `tests/site-chrome.test.mjs`, `tests/serve.test.mjs`.

**Interfaces:**
- Consume the AI source at the verified absolute path and existing page registry/renderers.
- Produce `convert_brand_logo(source: pathlib.Path, output_dir: pathlib.Path) -> dict[str, tuple[int, int]]` in the Python utility; CLI `--source <path>` required, `--output-dir <path>` default `assets/images/brand`.
- Output filenames: `munmun-logo.png` (1024×1024), `favicon-16.png` (16×16), `favicon-32.png` (32×32), `apple-touch-icon.png` (180×180).
- Renderer-internal `renderBrandHomeLink(size: number): string` produces a linked logo image with a bilingual `a11y.brandHome` label; header calls 44, footer calls 96. Keep existing exported renderer signatures.

- [x] **Step 1: Add failing integration assertions.** Verify every page has PNG favicon links for sizes `16x16`/`32x32`, a `180x180` touch icon, and no `href="data:,"`; generated header/footer use the master image and root Home link, without old `.wordmark-dot` markup. Verify the four PNG signatures/dimensions and that each URL responds 200 with `image/png` from the existing preview server, including when requested from nested pages. Add a brand accessible-name assertion rather than asserting decorative image text.
- [x] **Step 2: Run** `node --test --test-isolation=none tests/site-brand.test.mjs tests/site-chrome.test.mjs tests/serve.test.mjs`. Expected: new asset/head/logo assertions fail before implementation.
- [x] **Step 3: Implement the development export utility and run it against the supplied AI.** Use bundled PDFium/Pillow; render the single page at scale 4 with an alpha background, crop via rendered alpha bounds, fit proportionally inside a centered 984×984px area on the transparent 1024×1024px master, then derive icons with high-quality downsampling. Record bundled tool versions and source/output hashes in the asset document. Validate all output sizes/alpha corners. Visually compare the full source artwork and cropped master, then view 16/32px exports at native size; preserve the cream circle and complete lettering.
- [x] **Step 4: Install image branding and icon head links.** Add `a11y.brandHome`: English `MUNMUN — Home`, Thai `MUNMUN — หน้าแรก`. Use image alt `MUNMUN` for linked logos; use `alt=""`/`aria-hidden="true"` for decorative mini/signature logos. Replace all visual text/dot logo placements while retaining nearby numbers/labels and ordinary product-name text. Size header/footer logos as specified with `object-fit: contain`, preserve layout space and existing header heights, then regenerate chrome.
- [x] **Step 5: Run focused tests plus sync/content checks.** Expected: all pass, icon requests succeed, 44px/96px logo display remains square, no header-height regression. Manually block the logo request and confirm the Home link retains its accessible name and usable target; inspect no-JavaScript branding on all routes.
- [x] **Step 6: Commit** as `feat: use supplied MUNMUN logo and website icons`.

### Task 3: Apply the supplied ChulaNarak Thai font

**Files:** Create `assets/fonts/chulanarak/` as a byte-for-byte copy of the complete supplied tree; modify `assets/css/tokens.css`, `assets/css/site.css`, `tests/site-brand.test.mjs`, `scripts/check-site-browser.mjs`, `docs/assets/brand-assets.md`, `README.md`.

**Interfaces:**
- Consume the three supplied TTFs/readmes at their original relative paths. Produce local CSS family `ChulaNarak` with faces 400 normal / 700 normal / 400 italic and the existing `--font-thai` token set to `"ChulaNarak", Tahoma, sans-serif`.
- Produce `assets/fonts/chulanarak/ChulaNarak Regular/ChulaNarak Regular.ttf` and equivalent Bold/Italic paths; CSS URLs may percent-encode spaces. No new JavaScript language API is needed.

- [x] **Step 1: Add failing asset/locale checks.** In `tests/site-brand.test.mjs`, verify all six supplied files exist, CSS references local TTFs, and no active Itim face/token remains. Compute SHA-256 values directly from the supplied six source files once, put those literal expected values into the test, and verify the copied files match; include the same values in the asset document. Tests must subsequently run without access to the D: drive. Extend browser checks to switch TH, await `document.fonts.load('16px ChulaNarak', 'มั่นใจกับมันมัน')`, assert a loaded ChulaNarak face and computed Thai font family, then switch EN and assert Montserrat. Check the same on all three pages, preserving the selected mascot outfit across switching.
- [x] **Step 2: Run** `node --test --test-isolation=none tests/site-brand.test.mjs` and the focused new browser case. Expected: new ChulaNarak checks fail with baseline fonts.
- [x] **Step 3: Copy the complete font tree unchanged and register the three local faces.** Set Thai token, keep English/locale-control typography, map Thai heading/body/emphasis to real 400/700 weights and disable synthetic faces for Thai text. Remove active Itim declarations; after a reference search, remove its unused font/license files together if no remaining consumer needs them. Retain Montserrat and its notice. Preserve the provided readmes as files, without following their redirects.
- [x] **Step 4: Record the embedded font notice and original file hashes** in `docs/assets/brand-assets.md`; record the unresolved public-hosting permission prerequisite explicitly. Do not convert/subset the TTFs or infer a license grant from `fsType=0`. No permission inquiry or external message is sent by this task.
- [x] **Step 5: Verify rendered Thai and failure fallback.** After font readiness, inspect Home headline/body, all six menu labels, footer, contact copy statuses, and mascot options in TH. Block `**/assets/fonts/chulanarak/**` and repeat critical navigation/contact actions; expected fallback remains readable, without overflow or clipped diacritics. Adjust Thai CSS metrics only for observed layout issues; run asset/content/browser checks again. Confirm all font URLs return 200 with font MIME types and no font decode warnings.
- [x] **Step 6: Commit** as `feat: apply supplied ChulaNarak Thai typography`.

### Task 4: Narrow the footer menu and align its block right

**Files:** Modify `assets/css/site.css`; extend `scripts/check-site-browser.mjs`.

**Interfaces:** Consume the shared `.footer-main`, `.footer-brand`, `.footer-navigation` markup and Task 3 font metrics. Produce only CSS layout changes; preserve DOM reading order, six links, and the three social tracks/two populated cells.

- [x] **Step 1: Add failing browser geometry assertions** on all pages in EN/TH at 320, 390, 768, 1024, and 1440px. At 1440 require the menu block width ≤384 CSS px, two columns, and its right edge within 1px of the footer's inside right edge; assert row-major menu order. At 768 require two outer sections without overlap; below 768 require stacked sections and a left-aligned menu no wider than its parent. Keep ≥44px link targets, fully visible wrapped labels, and zero page-level horizontal overflow.
- [x] **Step 2: Run the focused footer browser checks.** Expected: the new 1440px width/alignment assertion fails on the existing half-width grid.
- [x] **Step 3: Implement the responsive footer geometry.** At ≥48rem use `grid-template-columns: minmax(0, 1fr) minmax(0, 24rem)` for `.footer-main`; give `.footer-navigation` `justify-self: end`, `width: 100%`, `max-width: 24rem`, retaining two equal columns and 1.25rem gap. Below 48rem keep the outer stack, set the menu width to `min(100%, 24rem)` and `justify-self: start`. Keep labels left-aligned and links able to wrap/grow. Do not use absolute positioning, negative margins, or transforms to push the block right.
- [x] **Step 4: Run the geometry checks and inspect EN/TH phone/tablet/desktop screenshots.** Expected: narrower right-positioned desktop block; unchanged left-aligned brand/community rows; no clipped Thai or crowding at 768px. Existing header height/focus and social-target checks pass.
- [x] **Step 5: Commit** as `style: compact and right-align footer navigation`.

### Task 5: Complete cross-page verification and implementation report

**Files:** Finish `scripts/check-site-browser.mjs`, update `README.md`, create `docs/qa/2026-10-22-brand-assets-home-flow.md`, and update this plan/design/report status only after actual completion.

**Interfaces:** Consume the completed static site and previous 20-profile browser matrix. Preserve `MUNMUN_PLAYWRIGHT_MODULE`, `MUNMUN_BROWSER`, and `MUNJAI_PLAYWRIGHT_MODULE` tooling interfaces; no product runtime dependencies. Keep existing mascot verification script intact unless a shared menu expectation actually needs updating.

- [x] **Step 1: Finish end-to-end cases** for four ordered Home group anchors from all three pages; all historical section fragments (especially `#coming-soon`); logo Home navigation; six matching header/footer links with no Coming Soon menu item; icon requests; no-script deep-page loads; TH font loading/fallback; locale persistence; Contact copy feedback; keyboard/Escape/resize focus and sticky-anchor clearance. Preserve tests for blocked storage, reduced motion, social destinations, and all mascot combinations. Set the browser script's output directory to `output/playwright/brand-assets-home-flow/`, preserving earlier QA artifacts. Capture after `document.fonts.ready`; include actual Thai combining-mark text in visual review.
- [x] **Step 2: Run automated checks** in PowerShell:

```powershell
node --test --test-isolation=none
node scripts/sync-site-chrome.mjs --check
node scripts/check-content.mjs
$env:MUNMUN_PLAYWRIGHT_MODULE = 'C:\Users\prima\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules\playwright'
node scripts/check-site-browser.mjs
$env:MUNJAI_PLAYWRIGHT_MODULE = $env:MUNMUN_PLAYWRIGHT_MODULE
node scripts/check-nmunjai-browser.mjs
node scripts/check-release.mjs
git diff --check
```

Expected: functional/unit/content/sync/browser checks pass. Run the full existing matrix, not only `--quick`: all three pages, EN/TH, existing named phone/tablet profiles and orientations, 320px, 767/768px, 1199/1200px, 1366/1440/1920px, and effective 200% reflow width. Release check continues to report exactly the known ten Home image placeholders plus draft mascot artwork, with no new missing assets/destinations/translations. Track font-hosting permission separately in the release checklist; it is not validated by that existing automated artwork check. Record actual totals rather than assuming the previous 42/186 totals stay unchanged.

- [x] **Step 3: Inspect screenshots and native-size assets,** recording logo fidelity, transparent corners, all Thai marks, header fit, Home sequence, and footer right alignment. Check logo/favicon/font availability from `/`, `/contact/`, and `/nmunjai/` with no new 404/decode errors. Save QA evidence under `output/playwright/brand-assets-home-flow/` and record which engine/devices were actually available; do not claim physical-device or screen-reader coverage from emulation.
- [x] **Step 4: Update documentation and run a fresh whole-branch review** according to the preserved Native workflow, then fix any actionable findings and rerun checks affected by the fix. Document source provenance, unmodified font files/notices, generation commands, six-menu/four-group design, all release prerequisites, and deployment payload (unchanged: three HTML destinations plus `assets/`).
- [x] **Step 5: Commit** as `test: verify brand assets and reordered Home experience`. Leave a working local preview and link the final QA/implementation report; do not publish.

## Self-review and handoff

- All five user requests map to Tasks 1–4; Task 5 covers integration and release evidence.
- Four Home groups plus two separate routes reflects the owner's explicit answer. Coming Soon content and every old anchor survive.
- Asset sizes, font-face mapping, menu interfaces, and footer alignment are specified consistently between this plan and the design.
- Five review-focus failure modes each have a concrete owning check above. Asset export and geometry use integration/visual checks; avoid isolated tests that merely restate CSS values.
- No unresolved requirement blocks drafting. The owner approved grouping, logo sizing, and footer cap; font public-hosting permission is a release prerequisite. No product files were changed during planning; implementation began only after approval.

## Completed implementation evidence

49 Node tests, 226 full whole-site Edge checks across 20 profiles, and 13 mascot groups pass. All three pages / 133 EN-TH keys and shared-markup synchronization pass; whole-range whitespace passes with original supplied-font archive whitespace preserved. Fresh final review found no actionable issues. See [QA](../../qa/2026-10-22-brand-assets-home-flow.md).

Implementation refinements: CSS-only ChulaNarak size-adjust 130% after measured readability verification; scoped Git attributes protect original font/readme bytes; the active asset replacement guide now matches the installed branding. No source logo/font bytes modified. No runtime dependencies, push, merge or publication.
