# MUNMUN site experience refresh QA

**Date:** 22 October 2026, Asia/Bangkok
**Branch:** `codex/site-experience-refresh`
**Base revision:** `228bc4957a1d15bbf35d8082da9b5aeae7732e08`
**Execution:** Native, approved by the owner after plan review.

## Implemented scope

- Exact Home headline: `Munjai with MUNMUN` / `มั่นใจกับมันมัน`, with matching page-specific tab titles.
- Existing yellow `#fff5d0`, green `#92b7a1`, pink `#f490b1` retained; named UI tints and supporting dark ink replace scattered mascot UI colors.
- Header content minimum heights: 64px expanded / 56px compact, plus 1px border; expanded navigation begins at 75rem. Focus returns to a reachable control when CSS hides a focused link during resizing.
- Shared seven-item navigation and footer across Home, N'Munjai, and Contact Us. Contact Us is last; current pages have accessible and visual indications.
- Footer left column: current wordmark/logo, localized community label, three-column social grid populated with Instagram/TikTok only. Right column: two-column complete menu. Outer sections stack below 48rem.
- `/contact/`, `/contact`, `/contact/index.html`: primary email panel, selectable address, mailto/copy actions, Instagram/TikTok cards, translated metadata and copy feedback. No contact submission endpoint was added.
- Shared configuration/resolution plus static synchronization keeps saved HTML, runtime channel actions, and footer destinations aligned. Invalid channels have no actionable fake link.

## Automated verification

Baseline: 32 passing Node tests. After implementation:

| Command | Result |
| --- | --- |
| `node --test --test-isolation=none` | **42 passed, 0 failed** |
| `node scripts/sync-site-chrome.mjs --check` | PASS, all three saved page regions current |
| `node scripts/check-content.mjs` | PASS, **3 pages / 132 English and Thai keys** |
| `node scripts/check-site-browser.mjs` | **186 browser groups passed, 0 failed** |
| `node scripts/check-nmunjai-browser.mjs` | **13 mascot browser groups passed** |
| `git diff --check` | PASS |
| `node scripts/check-release.mjs` | Expected exit 1: the **same 11 existing image/draft-art issues** |

The release issues are the ten Home placeholder figures plus temporary mascot art. There are no new destination, translation, missing-icon, or synchronization issues. These existing release issues remain visible rather than being suppressed.

Tests were written and observed failing before the corresponding implementation: headline/short header, shared descriptor/generator/footer, Contact page/copy/routes, and the additional visual-current-page and nested-region regressions. The synchronizer validates every page before writing; missing, duplicate, or overlapping/nested regions prevent the whole write operation. Check mode is read-only; write mode preserves main content and is idempotent.

## Browser environment and commands

Installed Microsoft Edge was driven headlessly through the desktop app's bundled Playwright library. The browser and a preview server run in the same authorized local process with ephemeral localhost ports. No project runtime dependencies were installed. Restricted-shell loopback access requires the execution permission used for the earlier project HTTP checks.

```powershell
$env:MUNMUN_PLAYWRIGHT_MODULE = 'C:\Users\prima\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules\playwright'
node scripts/check-site-browser.mjs
$env:MUNJAI_PLAYWRIGHT_MODULE = $env:MUNMUN_PLAYWRIGHT_MODULE
node scripts/check-nmunjai-browser.mjs
```

`--quick` on the whole-site runner executes the functional/header/footer checks without repeating the full profile matrix. Final signoff used the full matrix. `MUNMUN_BROWSER` can select installed `webkit`/`firefox`; neither engine's executable was installed in the host QA environment, so those engines were not run. An iPhone/iPad profile under Edge remains Chromium emulation, not native Safari verification.

Clipboard behavior was tested at the browser API boundary with controlled successful/denied writes and through the real helper in Node. QA did not read or overwrite the user's system clipboard, send email, or send social messages.

## Responsive matrix

Every profile below exercised all three pages in English and Thai: **120 layout combinations** plus per-profile asset/error checks and 46 functional groups. Actual descriptor viewport values, selected engine, results, and failures are saved in ignored `output/playwright/site-experience-refresh/results.json`.

| Profile | CSS viewport |
| --- | --- |
| iPhone SE (3rd gen) | 375×667 |
| iPhone 13 | 390×664 |
| iPhone 15 Pro Max | 430×739 |
| Galaxy S24 | 360×780 |
| Pixel 7 | 412×839 |
| iPad Mini | 768×1024 |
| iPad Pro 11 | 834×1194 |
| iPhone 13 landscape | 750×342 |
| iPad Mini landscape | 1024×768 |
| iPad Pro 11 landscape | 1194×834 |
| Narrow reflow | 320×568 |
| Boundary before tablet | 767×900 |
| Tablet boundary | 768×1024 |
| Tablet landscape boundary | 1024×768 |
| Compact-navigation boundary | 1199×900 |
| Expanded-navigation boundary | 1200×900 |
| Desktop/laptop | 1366×768 |
| Desktop/laptop | 1440×900 |
| Large desktop | 1920×1080 |
| Effective 200% desktop layout | 720×450 |

These are emulated CSS viewports from named profiles/custom boundaries, not physical panel resolutions or a market-popularity claim. The 320px case exercises the effective narrow reflow width; the 720px case exercises a 1440px layout reduced to the CSS space available at 200%. Neither claims actual browser-chrome zoom verification.

Across the matrix: no horizontal page overflow; no clipped menu links/email; header/language/menu controls remain usable; standalone targets stay at least 44px; header/footer menus match; exactly one footer landmark exists; footer columns/grid shapes match the design. Captured phone, tablet, and desktop screenshots were visually inspected, including the Contact email-first hierarchy, exact Home headline, and Thai community footer.

Additional browser coverage: denied storage; EN/TH persistence and page-specific metadata; menu Escape/resize focus; visible keyboard focus; sticky-header anchor clearance; reduced motion; direct/social URL parity including queries; JavaScript-disabled navigation/contact/social fallback; copy success/denial; invalid configuration; mobile navigation and Back/Forward. Existing mascot verification retains all 27 combinations, reset, keyboard controls, localization, image-failure recovery, stale-request prevention, and cancellation of pending selection.

## Screenshot evidence

All screenshots are ignored local QA artifacts under `output/playwright/site-experience-refresh/`:

- `contact-desktop-1440-en.png`, `contact-desktop-1440-th.png`.
- `contact-iphone-se-3rd-gen--en.png`, `contact-iphone-se-3rd-gen--th.png`.
- `contact-ipad-mini-en.png`, `contact-ipad-mini-th.png`.
- Corresponding `munjai-…` page captures.
- Home `…-hero.png` and `…-footer.png` captures for the same reference sizes/languages.
- `contact-no-javascript.png`.

The mascot runner also retains its previous screenshot evidence under `output/playwright/nmunjai/`.

## Implementation decisions and remaining limits

- Continued in the user's existing workspace on a new local feature branch rather than another checkout, preserving preview/file access. Trade-off: less filesystem isolation.
- Adapted Bash-only task bookkeeping to PowerShell and used the approved optional local browser runner instead of installing a CLI. Trade-off: manual task bookkeeping and environment-specific development-tool configuration.
- Kept the current wordmark/dot as the product logo and preserved the existing draft illustrations, as approved. Final brand/mascot/marketing assets remain separate release work.
- WebKit, Firefox, native iOS/Android hardware, real browser UI zoom, and screen-reader output were not available/verified. Responsive emulation and effective zoom-width checks do not replace those checks.

## Final whole-branch review

A fresh read-only reviewer inspected the implementation diff, browser acceptance runner, full 186-group result, and Thai phone Contact screenshot. The reviewer independently reran 20 focused Node tests plus synchronization, bilingual content, and whitespace checks. All passed. Findings: **no Critical, Important, or Minor issues**; ready to merge for the approved scope. No publication blockers were suppressed or cleared by this review.

The reviewer deferred these areas, which remain explicit scope/evidence limits:

- Final product logo/marketing/mascot illustrations: excluded from this refresh, with the same 11 release issues retained. Cost: final artwork still needs owner approval before publication.
- WebKit/Firefox, native iOS/Android, actual browser UI zoom, and screen-reader output: unavailable for this run. Cost: those environments remain unverified despite the passing Chromium/device-profile checks.
- External-account ownership, local mail-client delivery, and social service availability: owner-provided destinations are preserved, and tests do not send messages. Cost: actual delivery/service behavior needs an owner smoke check; selectable/copyable email provides a fallback.

The user-facing preview was also checked independently of the ephemeral test server: `/`, `/contact/`, and `/nmunjai/` each return HTTP 200 HTML at `http://127.0.0.1:4173/`. The work remains local on `codex/site-experience-refresh`; merge, push, and public deployment are separate actions. No minor findings were deferred.
