# FreshHer Parts 1–5 Verification Record

Date: 5 October 2026 (Asia/Bangkok)
Scope: HTML structure, shared bilingual content/configuration, language switching, navigation, and responsive styling. Parts 6–8 remain outside this implementation request.

## Environment

- Windows workspace: `C:\Users\prima\Documents\ChatGPT\FreshHer`.
- Node.js `v24.19.0`; no runtime or test dependencies installed.
- Preview: `node scripts/serve.mjs`, `http://127.0.0.1:4173/`.
- Real-browser interaction through the Codex in-app browser and its browser-control API.
- Test command: `node --test --test-isolation=none`. Default Node test isolation attempted child-process spawning and received EPERM in the Windows sandbox; the supported in-process mode ran the same test files successfully.

## Results

| Check | Result / evidence |
|---|---|
| Required sections | Eight exact fragments in the required order; one H1 |
| Placeholder assets | Ten labeled slots, including three use steps and four lifestyle moments |
| Header / footer | Requested entries present; EN / TH remains in the header outside the mobile disclosure |
| English first visit | Initial site visit displayed English and English metadata |
| Full Thai translation | All visible copy, menu labels, placeholder labels, footer states, title, description, and document language changed |
| Saved preference | Thai restored after reload once the page's modules finished loading |
| Missing / invalid preference | Unit checks confirm English fallback |
| Blocked storage | A temporary local fixture denied the localStorage getter: initialized English, switched to Thai within the visit, reloaded to English without breaking controls |
| Script unavailable | Temporary fixture omitted the application module: all eight English sections remained readable, navigation visible, language buttons hidden, waitlist destinations absent |
| Mobile keyboard | Enter opened menu; Escape closed it and returned focus to the menu button |
| Expanded-menu tab order | Reproduced Tab skipping the expanded links; moved toggle before navigation in DOM order; Enter then Tab now reaches Home |
| Mobile target selection | Selecting How It Works closed the menu, updated the fragment, and focused the target section |
| Sticky target | After scrolling settled, Thai How It Works heading top ≈ 226px; header bottom ≈ 81px, so the heading was unobscured |
| Language change mid-page | Locale changed while `#how-it-works` remained unchanged |
| Narrow and wide layout | English and Thai at 320, 390, 768, and 1440 CSS pixels had no horizontal page overflow |
| Unavailable destinations | Waitlist/contact/social affordances have no destination; localized explanations appear; no fake signup form or success state |
| Browser logs | No captured application warnings/errors |
| Local server | Root returns HTTP 200; JS returns `text/javascript; charset=utf-8`; missing file returns 404 |
| Unit checks | 12 passing, 0 failing |
| Copy coverage | 75 matching English/Thai keys; all markup hooks resolve |
| Availability explanation size | Signup/footer explanations now compute to 16px, meeting the body-copy baseline |
| Fallback skip target | Reproduced hero overlap under the script-unavailable sticky header; fallback header is now nonsticky and enhanced main target has a scroll margin |
| Section entry animation | Offscreen containers start transparent, then fade/rise during normal scroll; observed Problem opacity ≈ 0.65 during entry, settling to 1 with transform none |
| Motion fallback | Temporary reduced-motion query fixture and missing-IntersectionObserver fixture both produced zero hidden sections and opacity 1 |
| Keyboard reveal | With observer delivery deliberately withheld in a fixture, keyboard navigation initially left its section hidden; fixed focused section targets to reveal immediately, then verified opacity 1 and pending state removed |

Temporary browser fixtures were removed after their checks. An immediate read just after reload briefly saw the English HTML fallback; repeating the check after network idle confirmed Thai restoration. No application change was needed for this normal progressive-enhancement timing.

## Visual review and evidence

Reviewed the English desktop hero, English/Thai mobile hero, Thai mobile How It Works, and complete-page screenshots. The olive/cream normal-text pairing has approximately 4.78:1 contrast; pink surfaces use cream text panels. Asset figures reserve explicit aspect ratios and remain clearly marked.

Screenshots were refreshed after the accessibility fixes and animation addition. Hero captures use the normal site. Full-page captures use the reduced-motion fixture to show every section's final visible state rather than empty offscreen reveal containers.

- `output/playwright/english-desktop.jpg`
- `output/playwright/english-desktop-full.jpg`
- `output/playwright/english-mobile.jpg`
- `output/playwright/english-mobile-full.jpg`
- `output/playwright/thai-desktop.jpg`
- `output/playwright/thai-desktop-full.jpg`
- `output/playwright/thai-mobile.jpg`
- `output/playwright/thai-mobile-full.jpg`

## Remaining verification / later scope

- Native 200% browser zoom and OS-level reduced-motion emulation were not available through the in-app browser controls. Narrow-width reflow was checked; the reduced-motion JavaScript branch was exercised through a local fixture and CSS overrides were inspected. Do not claim native zoom/device testing from this evidence.
- A browser with JavaScript actually disabled was not used; the local no-module fixture verifies application-script failure behavior. The HTML additionally includes an English noscript explanation.
- Native iOS Safari and Android checks belong to the broader release QA in Part 7.
- Real signup/contact/social links, release checker, final branding/images, and final hosting handoff remain Parts 6–8.

Parts 1–5 code is implemented for visual review. This is a local pre-launch preview with intentional placeholders and unavailable external links, not a published or release-ready website.

## Independent review

A read-only reviewer independently confirmed the 12 tests, content checker, and all 65 exact draft-copy rows from the design brief. Two findings were addressed: mobile menu forward-tab order and availability notice readability. A proposed fallback-header issue was subsequently reproduced through a direct no-module skip target and fixed. Configured destinations/release readiness and native-device/zoom verification were declined as outside the present scope/evidence. The section animation was added after that review in response to the user's follow-up and verified separately as recorded above.
