# Brand Assets and Home Flow QA

Date: 22 October 2026, Asia/Bangkok. Baseline `05d5362`; branch `codex/brand-assets-home-flow`.
Status: Native implementation complete; independent review clean; committed locally, no publication.

## Implemented behavior

- Exactly six matching links on all three pages: Home, Why MUNMUN, How It Works, Our Story, N'Munjai, Contact Us. The first four describe contiguous Home groups. Coming Soon is removed from header/footer menus only.
- All eight original Home sections, ten image slots, narrative/copy/actions and old fragments retained. Benefits precede usage; section numbers corrected. Automated baseline comparison against `05d5362:index.html` guards content preservation.
- Supplied PDF-compatible `munmun_logo.ai` converted into a cropped 1024px RGBA master plus 16/32px PNG favicons and 180px Apple touch icon. Source unchanged; original cream circle/colors preserved. Header/footer and decorative brand treatments use that PNG; ordinary product-name text remains text.
- Complete supplied ChulaNarak Regular/Bold/Italic directory tree copied byte-for-byte, including all readmes. Original SHA-256 checks and `.gitattributes -text -whitespace` protect the archive, including original vendor whitespace. CSS-only `size-adjust: 130%` corrects smaller design metrics; nominal 16px Thai sample initially measured 13px ink height versus Tahoma 16px. All three real faces load, with no synthetic faces. English/locale controls retain Montserrat.
- Footer menu is capped at 24rem (384px), aligned with the inside right edge from 768px. Phone layout stacks with a left-aligned fluid two-column menu. Existing three-track/two-social community grid remains.

## Automated results

| Check | Observed result |
| --- | --- |
| `node --test --test-isolation=none` | 49 passed, 0 failed |
| `node scripts/sync-site-chrome.mjs --check` | Pass, all three saved pages synchronized |
| `node scripts/check-content.mjs` | Pass, 3 pages / 133 matching EN/TH keys |
| `node scripts/check-site-browser.mjs` | 226 passed, 0 failed; full mode, installed Edge/Chromium |
| `node scripts/check-nmunjai-browser.mjs` | 13 groups passed, including all 27 outfits and failure/race/cancellation cases |
| `node scripts/check-release.mjs` | Expected exit 1: same 10 Home placeholder images + 1 draft mascot artwork issue; no new missing destinations/assets/translations |
| `git diff --check` | Pass |

Node HTTP tests and Edge run with permitted local loopback access; the restricted sandbox's initial baseline run returned EACCES, while the same baseline passed 42/42 with loopback access. No product dependency was installed. Optional browser tooling uses the existing bundled Playwright module; conversion uses existing bundled Python/PDFium/Pillow. Tests do not send email/social messages or write to the user's system clipboard.

## Browser coverage

86 core functional groups plus 120 profile/page/locale layouts and 20 per-profile error/asset checks. Functional additions cover six-menu parity, all four Home anchors from each route in EN/TH, historical fragments, logo Home links and failed-image accessible names, all browser icons, real font-face loading/HTTP types, font-failure fallback, locale/outfit preservation, and 30 footer geometry cases. Prior contact, keyboard, resize/focus, blocked-storage, no-script, reduced-motion and mascot tests remain.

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
| Reflow 320 | 320×568 |
| Boundary 767 | 767×900 |
| Boundary 768 | 768×1024 |
| Tablet 1024 | 1024×768 |
| Boundary 1199 | 1199×900 |
| Boundary 1200 | 1200×900 |
| Desktop 1366 | 1366×768 |
| Desktop 1440 | 1440×900 |
| Desktop 1920 | 1920×1080 |
| Effective 200% desktop | 720×450 |

Every profile covers Home, N'Munjai, and Contact Us in EN and TH. Profile names are reference presets, not a claim about current device popularity. Device descriptors' screen and viewport inputs are recorded in `output/playwright/brand-assets-home-flow/results.json`.

## Visual inspection

Reviewed the full master and native 16/32px icons; Thai Home/contact/mascot desktop captures; Thai iPhone SE Home/footer/contact; and Thai iPad Mini mascot/footer. The full badge remains recognizable at tiny sizes, but its individual letters are inherently small at 16px; no unapproved simplified mark is substituted. Thai headings/marks, address, buttons, wardrobe labels and wrapped body copy are visible. The larger-layout footer block is visibly farther right with left-aligned text.

Screenshots/results: `output/playwright/brand-assets-home-flow/` (ignored generated evidence). Before capture, await font readiness. Home `*-hero.png` captures the actual initial viewport, then captures the footer separately: element-screenshot auto-scrolling had produced an artificial sticky-header/old-focus overlay, so screenshot capture was corrected after a normal top-of-page probe confirmed header top=0 and a fully visible heading. No product behavior changed for this capture correction. Representative files:

- `home-iphone-se-3rd-gen--th-hero.png`
- `home-iphone-se-3rd-gen--th-footer.png`
- `contact-iphone-se-3rd-gen--th.png`
- `munjai-ipad-mini-th.png`
- `home-desktop-1440-en-hero.png`
- `contact-desktop-1440-th.png`
- `home-missing-thai-font.png`

## Limits and release prerequisites

- Physical iOS/Android, native Safari/Firefox, actual browser-UI zoom, and screen-reader output were not verified. Chromium device emulation/effective 200% width is not certification of those environments. Other engines were not installed/configured for this run.
- The existing eleven marketing/mascot artwork blockers remain. Logo replacement does not approve the separate final product/mascot artwork.
- ChulaNarak public-hosting permission is a separate release prerequisite, based on the preserved embedded notice's redistribution/commercial-distribution conditions. Font assets/readmes are unchanged; no grant is inferred and no publication or external inquiry occurred. See [asset sources and notice](../assets/brand-assets.md).
- Configured external destinations are preserved. Their ownership, current external service availability, and actual mail delivery remain owner checks; no contact messages were sent.
- Deployment payload remains `index.html`, `nmunjai/`, `contact/`, and `assets/`, preserving root-relative paths and font notices. No runtime conversion tooling is needed.

## Implementation record and rulings

- Ruling: Use current workspace on new feature branch, following established session workflow — keeps the local preview and supplied planning files together — costs filesystem isolation from concurrent local edits.
- Ruling: Use PowerShell briefs/ledger and existing bundled Playwright scripts — Bash-specific helper scripts/CLI installs add no product value here — costs manual bookkeeping and optional tool-path configuration.
- Task 2: complete; RED new assets/head/HTTP checks failed; GREEN 14/14 focused tests, 48/48 quick browser checks, sync/content pass. Master and 16/32px icons visually inspected. Ruling: Full supplied badge is retained for tiny icons as approved; individual letters are small at 16px — recognizable color/badge cue without inventing a new mark — costs tiny-size word legibility.

Additional verified implementation corrections: preservation test caught and prevented an image-slot number change during section renumbering; Thai design metrics were adjusted in CSS after a measured failing glyph-height check; supplied readmes were protected from future Windows checkout byte conversion after its regression check failed. All corresponding checks pass.

## Independent review and local handoff

One fresh read-only whole-branch review covered `05d5362..66d224b`. No Critical, Important, or Minor findings. The reviewer independently ran the Node suite (48 passed; the HTTP test hit sandbox EACCES), then reran the three focused HTTP tests with permitted loopback access, all passing. Synchronization, 133-key bilingual validation, and whole-range whitespace checks passed. The reviewer inspected the 226-pass full browser result and selected phone/tablet/desktop/font-fallback/logo images without repeating the full matrix. A subsequent documentation-only commit updates the existing active asset guide; no runtime changes followed the reviewed code.

The review's four declined areas were explicitly accepted as documented limits: native-device/engine/zoom/screen-reader behavior, font hosting permission, final marketing/mascot art, and external destination ownership/availability/delivery. Each remains recorded in the release prerequisites above; none is claimed verified.

Actual local preview: `http://127.0.0.1:4173/`, `/contact/`, and `/nmunjai/` all return HTTP 200 with supplied-logo markup. The preview server is left running. Work remains on `codex/brand-assets-home-flow`. Nothing has been pushed, merged, or published.

### Final review rulings

- Final: Ruling: Physical devices/native Safari/Firefox/actual zoom/screen reader remain unverified — Chromium evidence supports the local implementation and QA states the limits — costs unverified behavior in those environments.
- Final: Ruling: Font public-hosting permission is not established — local integration is approved, public deployment remains outside this batch — costs a permission check before publication.
- Final: Ruling: Final product/mascot artwork is not approved by this refresh — existing11artwork blockers are retained rather than hidden — costs separate final-art replacement/review before release.
- Final: Ruling: External ownership/service availability/mail delivery remain owner checks — preserve supplied destinations and avoid unauthorized external messages — costs external-service behavior not being established by local QA.
