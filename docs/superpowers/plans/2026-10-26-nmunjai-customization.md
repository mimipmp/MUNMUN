# N’Munjai Customization and Download Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Introduce the confidence-focused N’Munjai, let visitors customize individual elements by style then color, and download their character as PNG or JPG.

**Architecture:** Extend the existing static `/nmunjai/` page and image-layer renderer. A style/color catalog describes both element-only thumbnails and positioned character layers; pure outfit functions feed the accessible controls and a separate Canvas export module. Keep the existing language, route, header/footer, and failure-recovery patterns.

**Tech Stack:** Existing HTML/CSS, vanilla JavaScript ES modules with JSDoc, Node.js 24+ built-in tests, optional existing Playwright/Edge tooling; Canvas 2D and Blob APIs for local downloads. No new runtime dependencies.

**Spec:** [N’Munjai customization and download design](../specs/2026-10-26-nmunjai-customization-design.md). Read both documents, including exact bilingual copy and artwork mapping. Status: owner approved implementation on 26 October 2026. See the current QA record for verification.

## Global Constraints

- English customization CTA: **“custom your own n’munjai”**.
- Default: **black bob and gingham dress with puff sleeves and a lace hem**; proposed dress color pink, accessory none.
- Three categories (Hair, Outfit, Accessories); fixed face, skin, pose, and existing pink shoes.
- Style cards show the isolated element only; the selected style’s color swatches sit below.
- Preserve all 15 source hair files unchanged. Do not generate replacement hair or recolor it using CSS filters.
- Retain the existing **794×776 logical stage**. Preview and export use identical ordered layers and placement rectangles.
- Both formats are **1588×1552 pixels**. PNG has a transparent background; JPG uses **`#fff5d0`** and quality **0.92**.
- Files are **`my-nmunjai.png`** and **`my-nmunjai.jpg`** with MIME types `image/png` and `image/jpeg`.
- Keep catalog `artworkStatus:'draft'` until the owner approves final artwork.
- Keep EN/TH support through `freshher:languagechange` and `freshher.language`, current Montserrat and ChulaNarak fonts, and brand tokens `#fff5d0`, `#92b7a1`, `#f490b1`, `#294337`.
- No backend, account, new runtime package, or publication. Selections live in memory and reset on refresh.

## Review Focus

1. Large transparent margins and different hair silhouettes: isolated cards remain legible and all styles fit the same face; Task 1 owns file/visual checks, Task 3 owns card assertions.
2. Rapid style/color selections, Reset during loading, and failed layers: last intent wins and preview/controls/export never disagree; Tasks 2–3 own domain and browser regressions.
3. None, invalid IDs, unavailable colors, and cross-category changes: valid defaults recover safely without changing unrelated selections; Task 2 owns pure tests, Task 3 owns None UI behavior.
4. PNG alpha, JPG fill, failed encoding, and duplicate export clicks: files match the committed character and download failures remain retryable; Tasks 4–5 own pixel, failure, and download-event assertions.
5. Thai expansion, keyboard use, no JavaScript, and narrow/zoomed views: story and default remain readable and every control remains reachable; Tasks 3 and 5 own explicit browser checks.

---

## Current code and file map

The existing `dress-up.js` renders whole-body thumbnails by calling `getOutfitLayers()` per choice. `catalog.js` has flat item IDs; `outfit.js` stores one ID per category. The new style/color model replaces that internal contract; no other product module imports those outfit functions. `scripts/check-release.mjs` also traverses the catalog and must change with it. Existing tests/browser checks explicitly assume 27 looks and must be migrated rather than retained as contradictory assertions.

| File | Responsibility / planned change |
|---|---|
| `assets/js/nmunjai/catalog.js` | Style/color inventory, source paths, placement and thumbnail crop metadata |
| `assets/js/nmunjai/outfit.js` | Defaults, normalization, independent style/color selection, ordered layers |
| `assets/js/nmunjai/dress-up.js` | Intro/editor transition, category controls, pending/committed state, preview and localization |
| `assets/js/nmunjai/export.js` (new) | Snapshot-to-Blob rendering and browser download cleanup |
| `assets/js/nmunjai/main.js` | Retain current independent initialization; adjust only if controller integration needs it |
| `nmunjai/index.html` / `assets/css/nmunjai.css` | Intro, hidden editor/format chooser, native groups, responsive styling |
| `assets/js/content.js` | Spec’s exact EN/TH copy and item/color/status keys |
| `assets/images/nmunjai/hair/<style>-<color>.png` (15 new files) | Unchanged deployed copies of supplied hair |
| `assets/images/nmunjai/shirts/<style>-<color>.svg` (9 new files) | Temporary registered garments |
| `assets/images/nmunjai/accessories/<style>-<color>.svg` (6 new files) | Temporary registered accessories |
| `assets/images/nmunjai/default-look.png` (new) | Default-composition image for first screen and no-script fallback |
| `assets/images/nmunjai/base.png` | Reuse first; edit a derived base with imagegen only if visual fitting requires it |
| `tests/nmunjai-outfit.test.mjs` / `tests/nmunjai-page.test.mjs` | Replace old inventory/default assumptions and cover new contracts |
| `tests/nmunjai-export.test.mjs` (new) | Export options, error propagation, snapshot and download lifecycle |
| `scripts/check-nmunjai-browser.mjs` | Migrate browser flow; verify pixels, downloads, error/race/mobile behavior |
| `scripts/check-release.mjs` / `tests/release.test.mjs` | Validate every variant/thumbnail/default asset |
| `tests/content.test.mjs` / `tests/language.test.mjs` | New bilingual copy and dynamic metadata compatibility |
| `docs/assets/nmunjai-assets.md` / `README.md` | Asset provenance/registration and updated feature/download handoff |
| `docs/qa/2026-10-26-nmunjai-customization.md` (new) | Execution evidence, visual artifacts, remaining device limits |

Paths are relative to the project root above. Keep historical specs, plans, original `nongmunjai.png`, and `draft-reference.png` unchanged. Preserve generated `site-header` / `site-footer` marker regions. No route or global navigation changes are needed.

## Shared interfaces

Define these JSDoc contracts in `catalog.js`/`outfit.js`; later tasks consume them without renaming:

```js
// Category = 'hair' | 'shirt' | 'accessory'
// Choice = { style: string, color: string | null }
// Outfit = { hair: Choice, shirt: Choice, accessory: Choice }
// Rect = { x: number, y: number, width: number, height: number }
// RenderedLayer = Rect & { slot: string, src: string }
// Variant = { color: string, layers: RenderedLayer[] }
// Style = { id: string, labelKey: string, defaultColor: string | null,
//   thumbnailSrc: string | null, thumbnailViewBox: Rect | null,
//   variants: Variant[] }
// wardrobe = { artworkStatus:'draft', canvas:{width:794,height:776},
//   referenceSrc:string, defaultSrc:string, baseLayer:RenderedLayer,
//   hair:Style[], shirt:Style[], accessory:Style[] }
// none: defaultColor:null, thumbnailSrc:null, thumbnailViewBox:null, variants:[]
```

All `src` values are root-relative asset paths without the leading slash, matching the existing project convention. Rectangle width/height must be finite and positive. Style/color label keys use `munjai.style.<id>` and `munjai.color.<id>`. None is explicitly layerless; no fake transparent file is needed. Remove the obsolete `baseSrc` field and update its release-check consumer in Task 1.

### Task 1: Prepare the coordinated wardrobe and catalog

**Files:** Modify `catalog.js`, `scripts/check-release.mjs`, `tests/release.test.mjs`, `docs/assets/nmunjai-assets.md`; create the 31 assets listed in the file map and `tests/nmunjai-catalog.test.mjs`. All short JS filenames here refer to `assets/js/nmunjai/` unless a different path is shown.

**Interfaces:** Consume the source files/spec mapping. Produce `wardrobe` and the shared types above. Keep `collectWardrobeReleaseIssues(catalog)` compatible; add `collectWardrobeAssetSources(catalog): string[]` in `scripts/check-release.mjs` to enumerate reference/default/base, thumbnails, and every variant layer once.

- [x] **Step 1: Write catalog/release tests.** `supplied hair has three styles and five unchanged colors` asserts IDs `['bob','braids','double-buns']`, colors `['black','brown','lightbrown','blond','red']`, byte equality to the explicit source mapping, 2048×2048 PNG headers, and no old SVG hair in the new catalog. `every variant has registered art and isolated thumbnail metadata` asserts 9 garment variants, 6 accessory variants, layerless None, all files exist, finite positive rectangles, and hair colors within each style share placement/crop. `release enumerates all style variants` asserts the new collector includes every color, `baseLayer.src`, and `defaultSrc`, deduplicates paths, and still reports draft art. Imports initially fail for the absent collector.
- [x] **Step 2: Run** `node --test --test-isolation=none tests/nmunjai-catalog.test.mjs tests/release.test.mjs`; expect FAIL for the old flat catalog/missing collector, not an unrelated environment error.
- [x] **Step 3: Prepare the art.** Copy the supplied files according to the spec; author temporary self-contained SVG garments/accessories in the 794×776 stage, with the three named styles and colors. Fit all 15 hair images using style-level rectangles and dedicated thumbnail crop metadata, preserving source bytes. Use the imagegen skill for any necessary raster base edit, after inspecting the original; do not generate images during planning. Record measured rectangles and provenance in the asset handoff. Inspect each hair on the base and each garment/accessory for seams, face visibility, and believable silhouette before accepting the catalog.
- [x] **Step 4: Implement the catalog and release collector.** Populate `wardrobe` exactly as the spec inventory/interfaces. Generate `default-look.png` from the ordered default composition with the registered rectangles (one authoring-time canvas composition, no UI decorations). Include it and all variants in release validation; retain existing safe path validation and draft warning. Keep original reference bytes unchanged.
- [x] **Step 5: Run** the Task 1 command; expect PASS. Visually inspect the default and element-only previews on cream and checkerboard backgrounds. Check PNG alpha and asset hashes. Old outfit tests may remain red until Task 2 migrates their contract; do not claim the full suite is passing yet.
- [x] **Step 6: Commit** only Task 1 paths with `feat: add supplied N'Munjai hair and coordinated wardrobe variants`.

### Task 2: Define style/color outfit behavior

**Files:** Modify `assets/js/nmunjai/outfit.js`, `tests/nmunjai-outfit.test.mjs`.

**Interfaces:** Consume Task 1’s `wardrobe`, `Choice`, `Outfit`, and `RenderedLayer`. Produce `createDefaultOutfit(): Outfit`, `normalizeOutfit(value: unknown): Outfit`, `selectStyle(outfit: Outfit, category: string, styleId: string): Outfit`, `selectColor(outfit: Outfit, category: string, colorId: string): Outfit`, and `getOutfitLayers(outfit: Outfit): RenderedLayer[]`. Retire `selectWardrobeItem`; migrate its sole product consumer in Task 3. Every result owns its nested choices; do not mutate caller input.

- [x] **Step 1: Replace the old tests with the following pinned assertions**, plus loops over all 945 combinations asserting all selected variant paths and exactly one body. Add `invalid categories and colors preserve the outfit`, `None has no color or layer`, `missing input normalizes to defaults`, and `separate default calls do not share nested choices`. Invalid category/style/color inputs return an unchanged value; `normalizeOutfit` instead repairs missing/invalid category choices to that category’s default. Invalid colors on valid styles normalize to the style’s default color.

```js
assert.deepEqual(createDefaultOutfit(), {
  hair: { style: 'bob', color: 'black' },
  shirt: { style: 'gingham-dress', color: 'pink' },
  accessory: { style: 'none', color: null },
});
const first = createDefaultOutfit();
const red = selectColor(first, 'hair', 'red');
assert.deepEqual(selectStyle(red, 'hair', 'braids').hair,
  { style: 'braids', color: 'red' });
assert.deepEqual(red.shirt, first.shirt);
assert.equal(first.hair.color, 'black');
assert.deepEqual(selectColor(first, 'shirt', 'black'), first);
assert.deepEqual(selectStyle(first, '__proto__', 'bob'), first);
assert.deepEqual(selectStyle(first, 'accessory', 'bow').accessory,
  { style: 'bow', color: 'pink' });
assert.deepEqual(getOutfitLayers(first).map(x => x.slot),
  ['body', 'shirt', 'hair-front']);
assert.ok(!getOutfitLayers(first).some(x => x.slot === 'accessory'));
assert.deepEqual(normalizeOutfit(null), first);
```

- [x] **Step 2: Run** `node --test --test-isolation=none tests/nmunjai-outfit.test.mjs`; expect FAIL for missing functions/new default.
- [x] **Step 3: Implement the five exported functions** with explicit category allowlists and catalog lookups. Changing style retains the old color if supported; otherwise use `defaultColor`. None sets `color:null`; selecting a color on None is a no-op. Layer normalization adds `baseLayer` once and sorts by the spec’s slot order, preserving registered rectangles. Test the unavailable-color fallback by switching from None to bow and by normalizing `{style:'bow',color:'black'}` to pink.
- [x] **Step 4: Run** the Task 2 command and Task 1 tests; expect PASS, including all 945 combinations and source-reference byte checks.
- [x] **Step 5: Commit** the two files with `feat: model N'Munjai styles and colors independently`.

### Task 3: Build the introduction and element-only dressing room

**Files:** Modify `nmunjai/index.html`, `assets/css/nmunjai.css`, `assets/js/nmunjai/dress-up.js`, `assets/js/content.js`, `tests/nmunjai-page.test.mjs`, `tests/content.test.mjs`, `tests/language.test.mjs`, `scripts/check-nmunjai-browser.mjs`; modify `assets/js/nmunjai/main.js` only if necessary.

**Interfaces:** Consume Task 2’s functions. Preserve `initDressUp(root: Document): void`. DOM IDs: existing `#dress-up-fallback`, `#mascot-stage`, `#outfit-status`, `#dress-up-form`, `#reset-outfit`; add `#customize-munjai`, `#munjai-editor`, `#munjai-editor-title`, `#download-munjai`, `#munjai-export`, `#munjai-export-title`, `#export-munjai`, `#back-to-styling`, `#export-status`. Radio names are `<category>-style`, `<category>-color`, and `export-format`; values are spec IDs. Option input IDs follow `wardrobe-<category>-style-<id>` and `wardrobe-<category>-color-<id>`. Category buttons have `data-category-trigger` and `aria-pressed`; category panels have `data-category-panel`. Option art uses `data-element-thumbnail` and contains only that style’s `thumbnailSrc` (or a text-only None tile).

- [x] **Step 1: Write failing page/content tests.** Assert static intro/default PNG/translated alt, hidden editor and export section, visible story without JavaScript, exact `translations.en['munjai.customize'] === 'custom your own n’munjai'`, matching EN/TH keys, every style/color/status key present, and unchanged generated header/footer markers. Replace the stale exact-three-fieldsets assertion with style/color/format fieldset semantics. Update the old content test that deletes `munjai.item.bun` to delete `munjai.style.double-buns`. Update the metadata test to compare the new spec values rather than require the old ASCII title spelling.
- [x] **Step 2: Run** `node --test --test-isolation=none tests/nmunjai-page.test.mjs tests/content.test.mjs tests/language.test.mjs`; expect FAIL on the old page/copy.
- [x] **Step 3: Implement page markup, copy, and responsive styles.** Apply the exact spec table and inventory labels. Keep the requested English CTA casing. Render complete `default-look.png` first and reveal its CTA only after editor initialization succeeds. Reveal/focus the inline editor on activation. Use one active category panel with native style radios before native color radios, 44px targets, named swatches, visible checked/focus states, and reduced-motion support. Crop element-only thumbnails via an SVG viewBox/image or equivalent non-destructive view; do not render full looks in option cards. Add the hidden inline format section for Task 4; keep its actions unavailable until export is wired.
- [x] **Step 4: Update `initDressUp(root)`** to use pending and committed nested outfits, incrementing request tokens, and atomic image loading/commit. Apply the same per-layer placement rectangles used by export. Show color controls for the currently requested style and restore them to the committed style on failure. Reset cancels pending requests. Never rebuild a focused control solely for translation/selection updates. None hides color choices. Keep existing language event handling and independent page initialization. Preview text/status descriptions use translated style/color names. The intro continues showing the default image; only the editor preview changes.
- [x] **Step 5: Extend the browser runner** with named checks: `intro precedes explicit customization` (editor hidden until CTA); `option art contains one element` (every art node has one source, no base/other layers); `styles precede matching colors`; `None removes accessories and hides color`; `rapid choices and reset keep latest intent` (hold requests and deliberately release them out of order); `failed variants restore committed controls`; `language changes preserve outfit category and focus`. Check all 15 hair variants and 945 catalog combinations through the domain test, rather than retaining the old 27-look loop.
- [x] **Step 6: Run** the Task 3 Node command plus `node scripts/check-content.mjs` and `node scripts/sync-site-chrome.mjs --check`; expect PASS. Run `node scripts/check-nmunjai-browser.mjs` with the existing external Playwright module path if needed; expect all updated interaction checks PASS. Cover keyboard arrows/Space, None, default-load failure, later failure, and cancellation by reselecting a committed style.
- [x] **Step 7: Commit** Task 3 paths with `feat: introduce N'Munjai and add element style and color controls`.

### Task 4: Export the committed character as PNG and JPG

**Files:** Create `assets/js/nmunjai/export.js`, `tests/nmunjai-export.test.mjs`; modify `assets/js/nmunjai/dress-up.js`, `scripts/check-nmunjai-browser.mjs`.

**Interfaces:** Consume `getOutfitLayers(outfit)` and `wardrobe.canvas`. Produce `getExportOptions(format: 'png'|'jpg'): {mimeType:string,width:number,height:number,background:string|null,quality:number|undefined,filename:string}` (throw `TypeError` for other formats); `renderOutfitBlob(outfit: Outfit, format: 'png'|'jpg', root: Document): Promise<Blob>` (reject on invalid/unavailable image/canvas/encoding); `downloadBlob(blob: Blob, filename: string, root: Document): void` (dispatch using a temporary local anchor and defer object-URL cleanup). Controller owns state locking and localized errors; exporter contains no UI copy.

- [x] **Step 1: Write failing export unit tests.** Assert PNG options equal `{mimeType:'image/png',width:1588,height:1552,background:null,quality:undefined,filename:'my-nmunjai.png'}` and JPG equals `{mimeType:'image/jpeg',width:1588,height:1552,background:'#fff5d0',quality:0.92,filename:'my-nmunjai.jpg'}`. Assert `getExportOptions('gif')` throws. Use a narrow fake document/canvas/Image API to verify decode rejection, missing 2D context, null Blob, and wrong MIME reject; never create a download on failure. Verify `downloadBlob` creates one anchor, clicks it once, removes it, and revokes its URL only after deferred cleanup. Keep actual rendering/pixel proof in the browser test.
- [x] **Step 2: Run** `node --test --test-isolation=none tests/nmunjai-export.test.mjs`; expect missing-module failure.
- [x] **Step 3: Implement the three exports** in `export.js`. Normalize/copy the outfit snapshot before awaiting images; decode local image sources, draw in catalog order with every coordinate scaled by 2, fill cream before JPG layers, and encode via `toBlob`. Check Blob type before returning. Download helpers must clean up on anchor/click errors as well as success; do not revoke before the browser can consume the URL.
- [x] **Step 4: Wire the format chooser in `initDressUp(root)`.** Finish is disabled during pending loads; Download is enabled only for a ready committed outfit. The initial format is PNG. Open/back manage focus without losing choices. During export freeze outfit/category/reset/format/download controls and ignore repeated activation; restore them in `finally`. Announce busy, dispatched, or failed status using spec keys; do not promise the device saved the file. Reset/editor state changes must not alter an in-flight snapshot.
- [x] **Step 5: Add browser checks** `both formats download correct files` (one download event per click, exact filename/MIME/dimensions), `export matches registered layers` (compare output pixels with independently composed registered images, including a colored hair/garment sample), `PNG corners transparent and JPG corners cream`, `failed export is retryable` (force null Blob/decode failure; no download and look preserved), and `pending selections and double clicks cannot export stale or duplicate images`. In browser context inspect the actual Blob via `createImageBitmap` and a readback canvas; do not claim correctness from a mocked draw-call test.
- [x] **Step 6: Run** the Task 4 unit command and browser runner; expect PASS for PNG and JPG including alpha/fill and failure checks.
- [x] **Step 7: Commit** Task 4 paths with `feat: download customized N'Munjai as PNG and JPG`.

### Task 5: Verify the complete experience and document artwork handoff

**Files:** Modify `scripts/check-nmunjai-browser.mjs`, `README.md`, `docs/assets/nmunjai-assets.md`; create `docs/qa/2026-10-26-nmunjai-customization.md`. Screenshots/contact sheets/download samples go under ignored `output/playwright/nmunjai/2026-10-26/`.

**Interfaces:** Consume all prior tasks. Preserve `node scripts/check-nmunjai-browser.mjs` and optional `MUNJAI_PLAYWRIGHT_MODULE`; no mandatory package install. README must describe three categories, style/color behavior, refresh reset, local PNG/JPG output, fixed dimensions/backgrounds, and the current draft-art status.

- [x] **Step 1: Add final browser assertions** `bilingual editor fits narrow and zoomed views` (320, 390, 768, 1024, 1440px in EN/TH; no horizontal document overflow; format actions and all controls reachable), `no-script page shows correct default`, `keyboard flow has visible focus and returns from export`, `reduced motion and denied storage preserve interaction`, and `direct route and navigation still work`. Reuse existing error/HTTP response tracking; normal flow must have no page errors or missing requests.
- [x] **Step 2: Run** `node --test --test-isolation=none`, `node scripts/check-content.mjs`, `node scripts/sync-site-chrome.mjs --check`, and `node scripts/check-nmunjai-browser.mjs` separately; expect all PASS. Run `node scripts/check-release.mjs`; expect the existing 11 issues only (ten homepage placeholder slots and temporary mascot art), with no missing variant/default/thumbnail, translation, or header/footer issues. Record environmental network/process failures separately from assertion failures; do not waive behavioral failures.
- [x] **Step 3: Inspect art contact sheets and downloaded samples.** Review all 15 hair variants with the default outfit, all 9 outfits with default hair, all 6 accessories, and bow/headband with braids and double buns. Check full-size and mobile rendering for scalp gaps, misregistered edges, obscured eyes, sleeve seams, lace visibility, and thumbnail legibility. Compare the first-screen PNG against the editable default and Reset composition. Open actual PNG/JPG downloads and verify their backgrounds and final selected look.
- [x] **Step 4: Check available native mobile browsers.** Verify format selection and saving/opening downloaded images in available Safari/iOS and Chrome/Android environments. If unavailable, list them explicitly as untested in QA; desktop emulation does not establish native download behavior.
- [x] **Step 5: Update the README, asset handoff, and QA record** with commands/results, source hashes, measured placement/crop rectangles, default-image generation, 945-combination inventory, temporary-art provenance, screenshot/sample paths, and remaining device limitations. Keep prior QA historical. Do not mark temporary art final or publish.
- [x] **Step 6: Commit** Task 5 paths with `test: verify N'Munjai customization downloads and document artwork`.

## Planning verification and handoff

- Inspected existing page/controller/catalog/outfit modules, relevant tests/checkers, current tokens/fonts, old design/plan, and all 15 hair file headers; viewed source brief, original mascot, generated base, and three representative hair files. No applicable AGENTS.md was found in the checked project/ancestor paths.
- Baseline on Node `v24.22.1`: **48/49 Node tests passed**; the HTTP test failed with local-loopback `connect EACCES`, rather than a failed content assertion. Content validation passed for **3 pages / 133 keys**; shared site markup check passed; release check reported exactly the existing **11** draft/placeholder issues. `npm` is not on this shell’s PATH, so the plan uses direct Node equivalents. These are existing-code baseline results, not verification of an implemented feature.
- Self-review: requirements 1–2 → Task 3 and Task 1 default art; requirement 3 → Task 1 crop metadata and Task 3 isolated cards; requirements 4–5 → Tasks 1–3; requirement 6 → Tasks 4–5. Each Review Focus entry has owning tests. Shared names/types, rectangle scaling, None behavior, and preview/export/default consistency were checked across tasks.
- Only this plan and its companion draft spec were authored during planning. No product code, asset, dependency, branch, or deployment change is part of this work.
- Recommend **Native** execution because these five tasks share a small catalog/controller contract and can be verified together. Subagent-driven execution offers independent task reviews at a higher context cost. The owner must review the design/plan, choose execution, and authorize implementation before any task begins.

## Implementation result

Native implementation completed on `codex/nmunjai-customization`: 57 Node tests and 17 Edge browser groups pass; 945 domain combinations, unchanged source hair, pixel-checked local PNG/JPG downloads. See `docs/qa/2026-10-26-nmunjai-customization.md`. Native iOS/Android saving dialogs remain untested. Final review is recorded in the QA handoff.
