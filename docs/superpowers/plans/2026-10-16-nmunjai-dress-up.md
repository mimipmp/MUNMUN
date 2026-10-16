# N'Munjai Dress-Up Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking. The owner approved the design/plan and authorized Native execution on 16 October 2026. Implementation and task checks are complete; see the QA document for evidence and native-device limits.

**Goal:** Add an N'Munjai navigation destination where visitors can dress the draft mascot with interchangeable hairstyles, shirts, and accessories.

**Architecture:** Add a static `nmunjai/index.html` page using shared site styles, navigation, and bilingual content. A small catalog and pure outfit functions drive transparent image layers; a page controller loads assets and updates the preview. Update the preview server and project checks for the second page without adding a framework or backend.

**Tech Stack:** HTML5, CSS, vanilla JavaScript ES modules with JSDoc types; Node.js 24+ built-in tests/HTTP tools. No runtime dependencies or build step.

**Spec:** [N'Munjai Dress-Up Design](../specs/2026-10-16-nmunjai-dress-up-design.md). Read it first. The owner approved the route, starter items, reset, and session-only outfit state. Temporary overlay assets use SVG with the generated raster base; see the artwork handoff for that implementation decision.

## Global Constraints

- Page path: `/nmunjai/`; navigation label: `N'Munjai` in both languages.
- Default selection: bob, green tunic, no accessory.
- One choice per category; choosing another item replaces that category only. A Reset button restores all defaults.
- Selections live in memory and reset on reload. Language preference keeps using the existing `freshher.language` storage key.
- Preserve the original `nongmunjai.png` unchanged.
- Use transparent PNGs on the same **794 × 776 pixel** canvas as the supplied image.
- Keep the existing HTML/CSS/JavaScript stack and Node.js 24+ tooling, with no runtime dependencies or build step.
- Prototype mascot art must also be reported as a release blocker until an explicit catalog status is changed to final after owner approval.
- This work prepares a local preview; publication is a separate action.

## Review Focus

1. Flattened original artwork: genuine replacement must not expose baked-in hair/clothes; Task 1 validates the complete combination matrix visually.
2. Page links and cross-page fragments in the mobile menu: close cleanly without selector exceptions or focus on the wrong page; Task 3 owns URL classification tests and browser checks.
3. Failed or out-of-order image loads: retain the previous complete outfit and let only the latest successful request commit; Task 2 owns the controller and Task 4 exercises browser fault/rapid-input checks.
4. Language switching mid-session: preserve selection/focus, translate dynamic descriptions, and retain page-specific metadata; Task 2 owns metadata tests and Task 4 exercises browser behavior.
5. Direct URLs, narrow screens, and script failure: usable direct page load, responsive controls, and an honest draft-image fallback; Tasks 2–4 own page structure, HTTP, and browser checks.

---

## Files and responsibilities

| File | Change and responsibility |
| --- | --- |
| `assets/images/nmunjai/` | New deployed draft reference, reconstructed base, six hair layers, three shirts, two accessories |
| `assets/js/nmunjai/catalog.js` | New catalog, asset status, canvas dimensions, item IDs, translation keys, paths |
| `assets/js/nmunjai/outfit.js` | New pure default, selection, and ordered-layer functions |
| `assets/js/nmunjai/dress-up.js` | New form, asynchronous layer loading, state commitment, localized preview description |
| `assets/js/nmunjai/main.js` | New page initialization using shared language/navigation modules |
| `assets/css/nmunjai.css` | New page-scoped stage, wardrobe, focus, loading, and responsive styles |
| `nmunjai/index.html` | New semantic mascot page, shared header, draft reference, hidden interactive form, English fallback |
| `assets/js/content.js` | Add matching `nav.munjai` and `munjai.*` English/Thai keys |
| `assets/js/language.js` | Add optional metadata-key configuration without breaking homepage callers |
| `index.html`, `assets/js/navigation.js`, `assets/css/site.css` | Add sixth destination, correct URL/focus handling, fit navigation if needed |
| `scripts/serve.mjs` | Allow the new page and expose a testable route resolver/server factory |
| `scripts/check-content.mjs`, `scripts/check-release.mjs` | Check both pages and all wardrobe assets; report draft-art release status |
| `tests/nmunjai-outfit.test.mjs`, `tests/nmunjai-page.test.mjs` | New catalog/domain and page structure tests |
| `tests/navigation.test.mjs`, `tests/serve.test.mjs` | New URL classification and real HTTP response tests |
| `tests/language.test.mjs`, `tests/content.test.mjs`, `tests/release.test.mjs` | Extend metadata, second-page translation, and catalog checks |
| `docs/assets/nmunjai-assets.md`, `docs/qa/2026-10-16-nmunjai-dress-up.md`, `README.md` | Artwork contract, verification evidence, preview/deployment handoff |

## Task 1: Define and prepare the interchangeable mascot

**Files:** Create `assets/js/nmunjai/catalog.js`, `assets/js/nmunjai/outfit.js`, `assets/images/nmunjai/`, `tests/nmunjai-outfit.test.mjs`, `docs/assets/nmunjai-assets.md`.

**Interfaces:**
- Export `wardrobe` from `catalog.js`: `{ artworkStatus: 'draft' | 'final', canvas: { width: 794, height: 776 }, referenceSrc: string, baseSrc: string, hair: WardrobeItem[], shirt: WardrobeItem[], accessory: WardrobeItem[] }`.
- `WardrobeItem = { id: string, labelKey: string, thumbnailSrc: string | null, layers: { slot: 'hair-back' | 'shirt' | 'hair-front' | 'accessory', src: string }[] }`. Asset paths start with `assets/images/nmunjai/`, without a leading slash. Hair items have both hair slots; `none` has no layers or thumbnail. Reuse front/shirt/accessory art for thumbnails; do not require extra generated thumbnails.
- `Outfit = { hair: string, shirt: string, accessory: string }`; `RenderedLayer = { slot: 'hair-back' | 'body' | 'shirt' | 'hair-front' | 'accessory', src: string }`.
- Export `createDefaultOutfit(): Outfit`, `selectWardrobeItem(outfit: Outfit, category: string, itemId: string): Outfit`, `getOutfitLayers(outfit: Outfit): RenderedLayer[]` from `outfit.js`. The selector returns a new outfit for valid choices and the unchanged outfit for invalid categories/IDs. `getOutfitLayers` substitutes defaults for invalid stored/input IDs.
- Item IDs: hair `bob`, `ponytail`, `bun`; shirts `green-tunic`, `pink-tee`, `cream-blouse`; accessories `none`, `bow`, `headband`.

- [x] **Step 1: Write failing domain tests.** Include these assertions, using Node's `test` and `assert/strict`, plus unique IDs, item/category ownership, correct slots, and existing PNG paths for every catalog file.

```js
assert.deepEqual(createDefaultOutfit(), {
  hair: 'bob', shirt: 'green-tunic', accessory: 'none',
});
const original = createDefaultOutfit();
assert.deepEqual(selectWardrobeItem(original, 'hair', 'bun'), {
  hair: 'bun', shirt: 'green-tunic', accessory: 'none',
});
assert.equal(original.hair, 'bob');
assert.deepEqual(selectWardrobeItem(original, 'shirt', 'bun'), original);
assert.deepEqual(selectWardrobeItem(original, 'unknown', 'bun'), original);
assert.deepEqual(getOutfitLayers(original).map(x => x.slot),
  ['hair-back', 'body', 'shirt', 'hair-front']);
assert.deepEqual(getOutfitLayers({ ...original, accessory: 'bow' }).map(x => x.slot),
  ['hair-back', 'body', 'shirt', 'hair-front', 'accessory']);
assert.deepEqual(getOutfitLayers({ ...original, hair: 'missing' }), getOutfitLayers(original));
```

- [x] **Step 2: Run** `node --test --test-isolation=none tests/nmunjai-outfit.test.mjs`; expect missing-module failure before implementation.
- [x] **Step 3: Prepare the temporary artwork.** Use the imagegen skill/tool with the supplied image as reference for raster editing; inspect the local image first. Copy the original unchanged to `draft-reference.png`; create `base.png`, `hair/{bob,ponytail,bun}-{back,front}.png`, `shirts/{green-tunic,pink-tee,cream-blouse}.png`, `accessories/{bow,headband}.png`. Follow the spec's transparent canvas and reconstruction contract. Produce actual coordinated assets, not renamed copies of the flattened original. This may require fitting iterations; do not treat visual quality as guaranteed by a generation prompt.
- [x] **Step 4: Implement the catalog and three pure functions** using the interfaces above, with `artworkStatus: 'draft'`. Record artwork sources, registration contract, slot order, and final-replacement instructions in `docs/assets/nmunjai-assets.md`.
- [x] **Step 5: Run** the Task 1 tests; expect PASS. Inspect all 27 compositions on a temporary contact sheet or browser stage: no original hair/clothes showing, uncovered body gaps, facial obstruction, or misregistered layers. Verify all layer PNG dimensions and transparency and that the original image bytes are unchanged.
- [x] **Step 6: Commit** these files with `feat: define N'Munjai wardrobe and temporary layered artwork`.

## Task 2: Build the bilingual dressing page

**Files:** Create `nmunjai/index.html`, `assets/css/nmunjai.css`, `assets/js/nmunjai/dress-up.js`, `assets/js/nmunjai/main.js`, `tests/nmunjai-page.test.mjs`; modify `assets/js/language.js`, `assets/js/content.js`, `tests/language.test.mjs`, `tests/content.test.mjs`.

**Interfaces:**
- Consume Task 1's catalog and outfit functions. `initDressUp(root: Document): void` is the page controller exported from `dress-up.js`.
- Extend `applyLanguage(language, root, metadata = { titleKey: 'meta.title', descriptionKey: 'meta.description' }): void` and `initLanguage(root, metadata = { titleKey: 'meta.title', descriptionKey: 'meta.description' }): { getLanguage(): string }` in `language.js`. Keep argument defaults and existing storage/event behavior. The page passes `{ titleKey: 'munjai.meta.title', descriptionKey: 'munjai.meta.description' }`.
- DOM hooks: `#dress-up-fallback`, `#dress-up-form`, `#mascot-stage`, `#outfit-status`, `#reset-outfit`. Radio names are `hair`, `shirt`, `accessory`; values are catalog IDs. Form starts `hidden` in source HTML; the status region remains outside it so initial loading failures can be announced.
- Translate `nav.munjai`, page metadata/introduction/draft note, category labels, item `labelKey`s, Reset, loading/failure/reset/change statuses, and outfit-description templates in both dictionaries. Templates interpolate translated item labels by named placeholders, never by translated string concatenation.

- [x] **Step 1: Write failing tests.** Add `mascot page has draft fallback and initially hidden native-radio wardrobe` asserting the fallback image path, nonempty alt hook, hidden form, three labeled fieldsets, status-region semantics, and module entry. Extend `language.test.mjs` with a small document fixture: applying Thai with mascot metadata sets `root.title === translations.th['munjai.meta.title']` and the matching description; calling without configuration keeps homepage metadata. Test `initLanguage` preserves the supplied metadata keys when a language-button event is dispatched. Extend `content.test.mjs` to validate both page files against both dictionaries and assert both `nav.munjai` values equal `N'Munjai`.
- [x] **Step 2: Run** `node --test --test-isolation=none tests/nmunjai-page.test.mjs tests/language.test.mjs tests/content.test.mjs`; expect failures for the absent page/keys and unsupported metadata behavior.
- [x] **Step 3: Build the page and optional metadata support.** Reuse shared header IDs, styles, fonts, skip link, language controls, and navigation. Use root-relative `/assets/...` references. Include native-radio groups in the English fallback markup, synchronizing their IDs/labels/thumbnails from the catalog during initialization. Use existing homepage navigation destinations prefixed with `/`; add `N'Munjai` with `aria-current="page"`. Set English mascot title/description in static HTML.
- [x] **Step 4: Implement `initDressUp(root)` and page styles.** Load the default composition before revealing the form. Use an incrementing request token to ignore stale loads; preload/decode all candidate layers and swap the complete stage only after they succeed. A failed request leaves the committed outfit/radio checks intact and announces a translated error. Reset uses the same loading path. Style a relative, fixed-aspect-ratio stage with absolute full-size layers, and a two-column layout from 48rem upward; below that stack it. Make the composed stage one accessible image, hide constituent layers from assistive technology, and announce successful changes politely. Handle `freshher:languagechange` without replacing the form or losing focus/selection. Initialize language, navigation, and game independently in the page entry module.
- [x] **Step 5: Run** `node --test --test-isolation=none tests/nmunjai-page.test.mjs tests/language.test.mjs tests/content.test.mjs tests/nmunjai-outfit.test.mjs`; expect PASS. Browser acceptance is exercised in Task 4 after Task 3 connects the page to the preview server.
- [x] **Step 6: Commit** with `feat: add bilingual N'Munjai dress-up interaction`.

## Task 3: Connect navigation and direct page serving

**Files:** Modify `index.html`, `assets/js/navigation.js`, `assets/css/site.css` only if needed, `scripts/serve.mjs`; create `tests/navigation.test.mjs`, `tests/serve.test.mjs`.

**Interfaces:**
- Consume Task 2's static page and translation key.
- Export `getLocalSectionId(href: string, currentHref: string): string | null` from `navigation.js`. Resolve against `currentHref`, compare origin/pathname/search, decode a nonempty hash safely, and return a section ID only for the current document. Use `getElementById`, avoiding arbitrary CSS selector input. Invalid URLs/encodings return `null`.
- Export `resolvePreviewPath(pathname: string): string | null` and `createPreviewServer(): import('node:http').Server` from `scripts/serve.mjs`. The factory does not listen on import; the CLI entry still listens on `127.0.0.1:4173`. Resolve only `/`, `/index.html`, `/nmunjai`, `/nmunjai/`, `/nmunjai/index.html`, and contained `/assets/` files; retain MIME types, containment checks, and no-store headers. Reject traversal and unsupported paths. All mascot aliases return the same page without requiring redirects because its asset links are root-relative.

- [x] **Step 1: Write failing navigation and route tests.** Pin the public cases with these assertions, then add malformed-URL/fragment cases and actual HTTP requests against `createPreviewServer().listen(0, '127.0.0.1')`, closing it in test cleanup.

```js
const home = 'http://127.0.0.1:4173/';
assert.equal(getLocalSectionId('#home', home), 'home');
assert.equal(getLocalSectionId('/nmunjai/', home), null);
assert.equal(getLocalSectionId('/#home', `${home}nmunjai/`), null);
assert.equal(getLocalSectionId('/#home', home), 'home');
assert.equal(resolvePreviewPath('/nmunjai/'), 'nmunjai/index.html');
assert.equal(resolvePreviewPath('/nmunjai'), 'nmunjai/index.html');
assert.equal(resolvePreviewPath('/docs/private.md'), null);
assert.equal(resolvePreviewPath('/assets/../../README.md'), null);
```

The HTTP tests assert 200 + `text/html` + mascot heading for all three mascot aliases, 200 + image MIME for the draft-reference image, 200 for homepage/CSS/JS, and 404 for unknown paths and undeployed files. Add an HTML assertion that the homepage has exactly one N'Munjai link to `/nmunjai/`.

- [x] **Step 2: Run** `node --test --test-isolation=none tests/navigation.test.mjs tests/serve.test.mjs`; expect missing-export failures.
- [x] **Step 3: Add the homepage link and implement the URL helper.** On every mobile link activation close the menu; focus a section only when `getLocalSectionId` resolves and the current document contains it. Preserve Escape/resize focus behavior. Check the sixth link fits at 1024px/desktop widths and adjust spacing in the existing header rules only if required.
- [x] **Step 4: Implement the route resolver/server factory** and CLI guard using the stated allowlist, preserving localhost binding and path containment. Tests may use ephemeral ports; the public preview command stays unchanged.
- [x] **Step 5: Run** Task 3 tests, then `node --test --test-isolation=none`; expect all tests PASS. Start `node scripts/serve.mjs`; open `/nmunjai/` directly, reload, follow the sixth link from the mobile homepage menu, and return via `/#our-story`. Expect no exception, correct destination, and menu closure.
- [x] **Step 6: Commit** with `feat: connect N'Munjai navigation and static route`.

## Task 4: Extend project checks and verify the complete feature

**Files:** Modify `scripts/check-content.mjs`, `scripts/check-release.mjs`, `tests/content.test.mjs`, `tests/release.test.mjs`, `README.md`; create `docs/qa/2026-10-16-nmunjai-dress-up.md`.

**Interfaces:**
- Preserve `validateContent(html, dictionaries)`, `collectReleaseIssues(html, config)`, and `validateImageFile(source, projectRoot)` for existing callers. Apply the ten required landing-page image slots only to the homepage.
- Extend `validateImageFile` to accept the new `/assets/...` references by normalizing that exact prefix before existing safety/file checks; continue rejecting external URLs and traversal.
- Export `collectWardrobeReleaseIssues(catalog: typeof wardrobe): string[]` from `check-release.mjs`: return an issue for `artworkStatus !== 'final'`. The release CLI also validates every unique reference/base/thumbnail/layer file through `validateImageFile`. Include dynamically created layer references, not just static HTML images.
- Content CLI checks both `index.html` and `nmunjai/index.html`, with filename-prefixed errors. Keep existing default metadata-key validation and validate the new page's additional metadata keys through its dictionaries/tests.

- [x] **Step 1: Add failing checker tests.** Assert a missing Thai game key fails second-page validation; a missing catalog-layer file fails release image validation; `/assets/images/nmunjai/base.png` is valid when the fixture exists; `/assets/../../README.md` fails; draft wardrobe reports a draft-art issue and an otherwise identical final wardrobe does not. Keep the existing test expecting ten homepage placeholder issues unchanged.
- [x] **Step 2: Run** `node --test --test-isolation=none tests/content.test.mjs tests/release.test.mjs`; expect failures for unsupported wardrobe validation/root-relative paths.
- [x] **Step 3: Extend the CLIs and update documentation.** Document `/nmunjai/`, its aliases, root-domain hosting assumption, session-only outfits, artwork contract, and the expanded deployment payload (`index.html`, `nmunjai/`, `assets/`). Report draft mascot art separately from the ten existing homepage placeholder issues. Do not change the catalog status to final for the purpose of passing the release check.
- [x] **Step 4: Run** `node --test --test-isolation=none` and `node scripts/check-content.mjs`; expect PASS and both pages covered. Run `node scripts/check-release.mjs`; expect exit 1 with ten existing homepage placeholder issues plus the draft-mascot issue, and no new missing-file, translation, or destination errors. Any other issue must be investigated.
- [x] **Step 5: Verify page layout and navigation in the browser.** Cover 320px, 390px, 768px, 1024px, and 1440px; 200% zoom; Thai copy expansion; reduced motion; script-disabled intro/draft fallback; direct URL reload; Back/Forward; Task 3 mobile links; no console errors or 404s in the normal flow.
- [x] **Step 6: Verify wardrobe interaction in the browser.** Check all 27 combinations. Changing hair preserves shirt/accessory; None removes the accessory; Reset restores defaults. Native arrows/Space change choices with visible focus. Switch EN/TH with an edited outfit: dynamic labels, outfit description, and page metadata update while selection/focus remain. Deny storage and repeat language switching. Block a default layer: keep the fallback and announce failure. Restore it, then block a nondefault layer: retain the prior complete outfit and checked controls. Throttle requests and select bun then ponytail quickly: ponytail must remain the final selection even if bun loads last.
- [x] **Step 7: Record verification evidence** in the QA file, with screenshots under ignored `output/playwright/nmunjai/`, exact automated results, remaining native iOS/Android limits, and final-art status.
- [x] **Step 8: Commit** with `test: verify N'Munjai page and document artwork handoff`.

## Self-review and execution handoff

- Requirements map: navigation and separate path → Task 3; supplied draft image and replaceable temporary art → Task 1; selectable decorated parts → Tasks 1–2; bilingual/responsive integration and verification → Tasks 2–4.
- Interfaces use the same item/category names, `munjai.*` translation namespace, `RenderedLayer` order, and `/nmunjai/` route throughout.
- All five Review Focus entries have an owning automated or explicit browser check. Visual fitting remains a required human-visible inspection; unit tests cannot establish artistic correctness.
- Baseline verified before planning: Node `v24.19.0`, 20 tests passed. No product code was changed while preparing this plan.
- Recommended execution: **Native**, because the four tasks share a small catalog/DOM interface and this is a modest static-site extension. The owner may choose subagent-driven execution instead. Review the design and this plan, adjust proposed defaults if needed, and choose the execution method before implementation.

## Implementation result

Native execution completed on `codex/nmunjai-dress-up`. Full suite: 32 passing Node tests; bilingual content: 2 pages / 111 keys; Edge browser acceptance: 13 groups including all 27 combinations and cancellation of pending selections. Release check has the expected 11 existing/draft-art issues. See `docs/qa/2026-10-16-nmunjai-dress-up.md`. Artwork exception: deterministic SVG overlays and a square generated raster fitted to the common 794×776 logical stage, preserving the original source.

Final review found one pending-selection cancellation bug. Held-request regression failed before the fix and passed after it; final verification remains 32 Node tests plus 13 browser groups. The browser regression runner is retained in `scripts/check-nmunjai-browser.mjs`. No Critical/Important findings remain; no minors were deferred.
