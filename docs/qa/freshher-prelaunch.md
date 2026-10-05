# FreshHer Parts 1–8 verification record

Date: 5 October 2026, Asia/Bangkok. Parts 6–8 were authorized after the initial Parts 1–5 delivery. The owner will supply destination URLs later.

## Environment and scope

Windows, Node 24.19.0, localhost `http://127.0.0.1:4173/`, Codex in-app Chromium browser via browser-control tools. No runtime packages or framework. Browser interaction used the available control tool because `npx`/Playwright CLI prerequisites were unavailable. This record extends [the Parts 1–5 evidence](freshher-parts-1-to-5.md); earlier checks remain recorded with their limitations.

## Automated results

- `node --test --test-isolation=none`: 20 passed, zero failures. Eight additional cases cover malformed destinations, individual missing configuration, localized image-alt hook coverage, and release checking of complete/missing/duplicated/unreplaced/unlabeled figure slots. The added cases were first run failing, then passed after implementation.
- `node scripts/check-content.mjs`: 75 matching English/Thai keys, no unresolved HTML hooks. Future `data-i18n-alt` hooks are validated alongside text and accessible labels.
- `node scripts/check-release.mjs`: exit 1, intentionally blocked with exactly four missing destination fields and ten unreplaced image slots. This is expected for the owner's placeholder preview, not a unit-test failure.

## Browser results for the final implementation

| Check | Observed result |
|---|---|
| Structure | One H1; eight required section fragments in order; ten labeled image figures |
| Actual null configuration | Both waitlist anchors and all three footer destinations have no href and `aria-disabled="true"` |
| Localized missing state | Hero/final explanations switch fully between English and Thai; unavailable footer notices remain visible |
| Temporary valid configuration | Both waitlist hrefs exactly `https://example.org/signup`; both have `_blank` / `noopener noreferrer`; social links use the same tab protections |
| Contact behavior | Configured contact uses encoded `mailto:` with no forced new tab |
| Valid footer state | Three unavailable footer notices become hidden |
| Valid bilingual disclosure | Both waitlist notices say the form opens in a new tab in the selected language, including restored Thai on load |
| Final responsive pass | English and Thai at 320/390/768/1440px: no horizontal page overflow; one H1 and correct section order retained |
| Language persistence | The configured QA page restored the Thai choice made on the normal site; returning to the normal site preserved the choice |
| Application logs | No captured warnings/errors during the final link/layout pass |
| Data collection | No local signup form, email input, success toast, or visitor signup storage |

Configured links were inspected in a temporary local HTML/module fixture using reserved example destinations; no form was submitted and no external signup data was transmitted. The real configuration remains `null` in all four fields. Temporary QA fixtures were removed before handoff.

Earlier browser checks cover first visit, denied storage, script-unavailable fallback, mobile Enter/Escape and forward-tab order, target focus/anchor offsets, saved language, normal section animation, reduced-motion/no-observer fallbacks, and keyboard reveal under withheld observer delivery. Those checks and fixes are detailed in the linked Parts 1–5 record.

## Evidence

The eight English/Thai desktop/mobile overview captures from Parts 1–5 remain in `output/playwright/`. Hero images used the normal page; full-page overview images used a reduced-motion fixture to show final visible sections. Additional link-state captures are `configured-links-desktop.jpg` and `english-waitlist-desktop.jpg`. The configured screenshot contains only reserved QA links; it is not the published page.

## Verification limits and release status

The site is implemented for local preview. Native 200% zoom, OS-level reduced-motion preference, JavaScript actually disabled, native iOS Safari/Android, and a screen-reader session remain manual release checks. Script-unavailable and reduced-motion code paths were verified using fixtures; they are not equivalent to native-device testing.

Actual destinations, ten supplied images, final logo/palette/fonts, founder/copy approval, and chosen domain/host remain owner inputs. Image replacement code and guide are provided; actual imagery/performance cannot be approved until those assets exist. The automated release check is structural/syntactic and does not establish brand approval, account ownership, external service access, or hosting readiness. No site has been published.

See [README](../../README.md) for preview/verification commands, the static deployment payload, and the complete release checklist; see [asset guide](../assets/freshher-assets.md) for replacement instructions.

## Final review and affected checks

Independent final review found a release-check false pass for directories and documents outside the deployment payload. Fixed using decoded path validation inside assets/, supported image extensions, and stat().isFile(); filesystem regression case ran failing then passed. A minor body-size discrepancy was corrected to 1rem. The reviewer rechecked both fixes and found no remaining important findings within scope.

After the CSS fix, both languages were rechecked at 320/1440px: step/reason paragraphs compute to 16px with no horizontal overflow. A temporary local SVG image fixture verified that the asset-media product image loads, fills its 4:5 reserved figure with contain sizing, and updates its alt text on language change. The fixture was removed; final imagery remains placeholders. Thai waitlist desktop/mobile captures were also saved. Native/manual checks and owner approvals listed above remain pending.
