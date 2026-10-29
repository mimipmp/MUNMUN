# N’Munjai supplied elements — 29 October 2026

The owner requested integration of all 30 attached PNGs. Implementation is on `codex/nmunjai-supplied-elements`, based on `bcd7ae5e210b655c1c5cd692dc336d2811851991`.

## Delivered

- Supplied head replaces the generated face. All 20 hair variants, four outfit variants, two shoe variants, and three accessories retain their source bytes. The source manifest records all 30 SHA-256 values.
- Hair / Outfit / Shoes / Accessories retain isolated thumbnails and style-before-color selection. Only supplied colors are offered. Shoes remain independent; None removes accessories. Bow, Daisy clips, and Teddy share the existing single accessory slot.
- The new default is the supplied black bob, original mint dress, and pink shoes. Static introduction and default export are pixel-identical. The connecting arms/legs are a temporary SVG because no body was included.
- Preview, Reset, English/Thai copy, keyboard navigation, async image failure recovery, and local PNG/JPG downloads use the expanded catalog. Output remains 1588×1552 with transparent PNG or cream JPG.

## Verification

The baseline had 65 passing tests. Updated full Node suite: **66/66 passing**. The tests enumerate all **640** valid combinations, validate layer order and source registration, and check every deployed PNG against the recorded source hash. Existing 15 hair hash pins also remain valid.

`node scripts/check-nmunjai-browser.mjs` with the existing bundled Playwright library and Edge: **17/17 browser groups passed**. Coverage includes all 29 selectable artwork variants, nine overlap combinations, isolated element thumbnails, style/color fallback, independent shoes, both languages, keyboard/focus preservation, stale request cancellation, Reset while loading, failed image recovery, actual PNG/JPG downloads, null encoder recovery, and duplicate download prevention. Default export pixels exactly match the introduction image. Download MIME signatures, filenames, dimensions, transparency/background, and preview pixel equivalence are checked.

On this machine, use the bundled runtime (no packages need installing):

```powershell
$munjaiNode = 'C:\Users\prima\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe'
$env:MUNJAI_PLAYWRIGHT_MODULE = 'C:\Users\prima\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules\playwright'
& $munjaiNode --test --test-isolation=none
& $munjaiNode scripts/check-nmunjai-browser.mjs
& $munjaiNode scripts/check-content.mjs
& $munjaiNode scripts/check-release.mjs
```

The test server and browser require local loopback/process permission. The permitted full-suite run passes all 66 tests; a restricted review run was denied localhost with `EACCES` on its HTTP integration test.

All four category panels and export fit 320/390/768/1024/1440px in English and Thai; reduced motion, effective 200% layout, no-JavaScript introduction, denied localStorage, mobile links, and browser Back/Forward also pass. No page errors or missing assets occurred during normal flows.

Content validation passes for three pages and 177 English/Thai keys. Release validation has the same 11 outstanding items: ten Home placeholder figures and approval of the complete mascot with its temporary supporting body. There are no missing deployed asset files, translation gaps, or shared markup synchronization errors. A direct comparison against all 30 original files confirms every deployed hash matches.

Visual inspection covers the composed default, all-artwork contact sheet (29 variants plus nine overlaps), and Thai mobile screenshot. Supplied face/clothing/hair align; shoes cover feet; Teddy fits within bounds; thumbnails contain individual pieces. Artifacts are ignored under `output/playwright/nmunjai/2026-10-29/`, including screenshots and actual sample downloads. This does not claim individual visual review of all 640 combinations.

Native iOS/Safari and Android saving dialogs are not available for testing here. Artwork remains draft only for the supporting body and complete composition approval. Existing Home placeholder release issues remain outside this asset update. No merge, push, or publication was performed.

## Independent review

A fresh read-only reviewer compared all 30 original/deployed PNG pairs, inspected the code, contact sheet, and Thai mobile screenshot, and found no functional blockers. One documentation note about reproducing the browser command was resolved by adding the commands above. Native mobile saving, individual visual inspection of all 640 compositions, and existing Home/final-art release items remain the explicitly documented limits.
