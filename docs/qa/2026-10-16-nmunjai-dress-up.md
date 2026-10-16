# N'Munjai dress-up QA — 16 October 2026

## Scope and implementation

Homepage navigation now has a sixth N'Munjai link to `/nmunjai/`. The separate static page provides 3 hairstyles × 3 outfits × 3 accessory choices, with a live layered preview, Reset, EN/TH switching, native keyboard controls, and a supplied-image fallback without JavaScript. Outfit state is session-only; the existing language storage key is unchanged.

Temporary art uses a generated transparent base and hand-authored SVG overlays. The original draft file is unchanged and remains visible in the page's draft note and fallback. See `docs/assets/nmunjai-assets.md` for the replacement contract. SVG overlays use the agreed 794×776 logical canvas; the generated square raster is fitted to that stage. This is a documented deviation from the plan's all-PNG temporary assets to make registration deterministic.

## Automated checks

- Baseline: Node v24.19.0; 20 tests passed before implementation.
- Final Node suite: **32/32 passed**, run `node --test --test-isolation=none` with localhost loopback permission. It covers domain selection and layer ordering, every combination's file references, unchanged draft bytes, page fallback semantics, bilingual metadata, section URL classification, real HTTP loads and 404s, and content/release validation.
- `node scripts/check-content.mjs`: PASS, 2 pages and 111 matching English/Thai keys.
- `node scripts/check-release.mjs`: expected exit 1, exactly 11 issues: ten pre-existing homepage placeholders and one explicit temporary mascot-art issue. No missing catalog assets or new destination/translation issues.

The restricted shell initially denied outgoing loopback connections (`EACCES`) in the HTTP tests. Running those checks with local networking permission passes; this was environmental rather than an application failure. The first imported legacy preview server also started a listener during the failing-test phase; the new factory/CLI guard removes that import side effect.

## Browser evidence

Ran the installed Microsoft Edge headlessly through the bundled Playwright library; no project packages were installed. The preview server and browser ran in the same authorized local process. The ordinary sandbox preview could not be reached from an external test process, so isolated-process loopback was used instead.

The persistent browser regression runner is `scripts/check-nmunjai-browser.mjs`. It uses Playwright as an optional development tool and installed Microsoft Edge; neither is a website runtime dependency. On this machine, run with local networking/process permission:

```powershell
$env:MUNJAI_PLAYWRIGHT_MODULE = 'C:\Users\prima\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules\playwright'
node scripts/check-nmunjai-browser.mjs
```

If Playwright is available through normal Node module resolution, omit the environment variable. Browser screenshots are ignored artifacts under `output/playwright/nmunjai/`.

Thirteen browser acceptance groups passed:

1. Direct route and initial bob / green tunic / no accessory outfit.
2. All 27 combinations load, preserve independent choices, and contain 4 or 5 fully loaded layers as appropriate.
3. Reset and native keyboard ArrowRight/Space selection retain focus and update checked controls.
4. EN/TH switching preserves the outfit and changes dynamic descriptions plus page-specific metadata.
5. No horizontal overflow at 320, 390, 768, 1024, and 1440px, in both languages.
6. Effective 200% desktop layout (720px viewport from a 1440px baseline) remains usable; reduced motion disables option transitions.
7. Mobile homepage → mascot → homepage section links, plus Back/Forward.
8. No uncaught JavaScript errors or HTTP failures during the normal flow.
9. JavaScript disabled: supplied draft illustration visible, interactive form hidden.
10. Denied localStorage: game initializes and language switching still works.
11. Blocked default image: fallback remains; blocked later image: previous complete outfit and checked controls remain.
12. A held bun request finishing after a ponytail request cannot overwrite the selected ponytail. The request is intercepted before initial thumbnails can cache it; the test asserts that the preview is still busy before selecting the second hairstyle.
13. Selecting bob while a bun replacement is pending cancels that replacement. A held image request reproduced the review finding before the fix; the same check passes afterward. While loading, radio controls now show the requested choice and the preview retains the last complete outfit. Failures restore committed radio choices.

Screenshots are under ignored `output/playwright/nmunjai/`:

- `desktop-final.png`: English desktop page.
- `390-thai.png`, `1440-thai.png`: Thai mobile/desktop layouts.
- `27-combinations.png`: full combination sheet, visually inspected for face visibility and layer registration.
- `no-javascript.png`: script-disabled mobile fallback.

The generated art retains the draft mascot's large eyes, blush, palette and pink shoes, while temporarily reconstructing the base. The cream underdress is part of the base and may show at prototype outfit edges. These are temporary artistic choices; final artwork should replace the coordinated set before publication.

## Limits

Browser emulation covers responsive CSS and keyboard state, not native iOS Safari or Android touch behavior. Real browser UI zoom and screen-reader output still need native-device checks; the automated 200% check uses the equivalent reduced CSS viewport and is not a claim of native zoom verification. Final mascot art and the ten homepage images remain release work. Nothing was published or pushed.

## Final review and implementation decisions

A fresh read-only reviewer inspected the entire branch, screenshots, and plan, independently ran 17 focused Node checks and the content checker, and found one Important issue: selecting the committed radio could not cancel a pending replacement. This was reproduced with a held network request, fixed by keeping the requested option checked during loading, then verified with 13/13 browser groups and the green 32/32 Node suite. No Critical or Minor findings remain.

Decisions made during implementation:

- Kept work in the existing workspace on `codex/nmunjai-dress-up` instead of a separate checkout, preserving the user's preview workspace. Trade-off: less checkout isolation.
- Used generated raster base art plus deterministic SVG overlays on the shared logical stage. Trade-off: the prototype styling and fitted base may need refinement when final art arrives; replacement paths remain in the catalog.
- Adapted Bash bookkeeping to PowerShell instead of installing a shell. Trade-off: task bookkeeping was manual.
- The reviewer deferred final illustration approval; the draft artwork status and release issue remain. Trade-off: the owner still needs to approve the final coordinated artwork.
- The reviewer deferred native devices, actual browser UI zoom, and screen-reader output; these limits remain explicit above. Trade-off: emulated checks cannot guarantee those environments.

The branch is preserved locally for review. It has not been merged, pushed, or published.
