# N’Munjai outfit revisions and source renames — 2 November 2026

Branch: `codex/nmunjai-outfits-with-hands`, created in an isolated managed worktree from the latest locally available `origin/main` (`a076675`). The primary checkout and its unrelated untracked work were preserved. No push or pull request is part of this task.

## Scope and implementation

The owner requested replacing four outfits with the attached revisions that include hands, professionally renaming all source elements, and committing the work on a new branch without pushing.

- All four active PNGs are byte-identical to the revised source artwork. Source placement stays registered to the existing 2048px canvas; default selection, 640 looks, and style/color controls are unchanged.
- Temporary arms are removed. Only the existing neck/legs remain in the supporting body SVG. The supplied hands are visible in all four outfits. The revised daisy shirts omit their former shorts, so separate companion SVGs retain those complete tee-and-shorts looks.
- All 30 source files were renamed in `D:/Mimi/3rd year/(SHE)EO/Website/nmunjai_element` using category-first lowercase names and hyphens. A collision/hash preflight checked the entire inventory before the first rename, and every rename was hash-verified. The external folder is outside Git; `docs/assets/nmunjai-source-renames.json` commits the old/new name and hash audit. The updated manifest maps every source to its deployed image.
- Static default portrait was regenerated using the download compositor. PNG/JPG export dimensions, transparent/cream backgrounds, filenames, and quality remain unchanged.

## Verification evidence

Baseline: **92/92 Node tests passed**. Updated suite: **94/94 passed**, including four independently pinned revised PNG hashes, unique professional names for all 30 source images, and all 640 valid looks with optional companion shorts.

Before implementation, the new outfit hash assertion failed against the previous PNG and the browser pixel test reproduced the old temporary arm at a point beyond the supplied hands. After implementation, **18/18 Edge browser groups passed**. The added group composes all four outfits and checks supplied hand skin pixels, transparent pixels where the old arms used to extend, and opaque outfit bottoms. Existing groups cover all option variants, isolated thumbnails, state independence, English/Thai and keyboard behavior, pending request/reset races, image failure recovery, no-JavaScript and denied-storage fallbacks, responsive layouts from 320–1440px, actual PNG/JPG downloads, default portrait pixel identity, encoder failure recovery, and duplicate export prevention.

Browser artifacts are ignored under `output/playwright/nmunjai/2026-11-02/`, including `all-artwork.png`, bilingual mobile/desktop screenshots, and actual downloaded images. Native iOS/Android saving dialogs are not tested on this Windows machine.

All 30 renamed files were independently re-read from the external folder and compared against both the pre-rename hash record and the deployed PNGs; all match. The default portrait and full artwork contact sheet were visually inspected for aligned hands and complete outfits. Content validation passes for three pages and 197 English/Thai keys.

Release validation reports the same 11 existing release items: ten Home placeholder figures and final approval of supporting mascot artwork. Four initial generated-markup warnings were confirmed to be CRLF-only differences introduced by Windows checkout conversion. Normalizing the three local HTML files to LF cleared those warnings and produced no Git content diff. No generated markup content or unrelated page behavior was changed.

Reproduce with the bundled Node and Playwright installation:

```powershell
$munjaiNode = 'C:\Users\prima\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe'
$env:MUNJAI_PLAYWRIGHT_MODULE = 'C:\Users\prima\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules\playwright'
& $munjaiNode --test --test-isolation=none
& $munjaiNode scripts/check-nmunjai-browser.mjs
& $munjaiNode scripts/check-content.mjs
& $munjaiNode scripts/check-release.mjs
```

Local HTTP/browser execution requires loopback and process permission. Supporting neck/legs and shorts remain draft art, so final composition approval is still a release item alongside existing Home placeholders.

## Independent review and handoff

A fresh read-only reviewer independently verified all 30 external rename/hash/deployed pairs, reran the 94-test suite, checked the 197 bilingual keys, and visually reviewed the contact sheet and exported daisy outfit. No Critical, Important, or Minor findings remained. Native mobile saving and final supporting-art approval remain the limits stated above. The primary checkout's pre-task untracked inventory was preserved; it is outside the new worktree and commits.

The isolated review preview runs at `http://127.0.0.1:4175/nmunjai/` and was verified to serve the revised outfit bytes from this branch. The worktree is `C:/Users/prima/.codex/worktrees/nmunjai-outfits-hands/MUNMUN`. All changes are local; the owner will review and push when ready.
