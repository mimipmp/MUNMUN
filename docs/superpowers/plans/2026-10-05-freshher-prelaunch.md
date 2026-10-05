# FreshHer Pre-launch Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task, or superpowers:subagent-driven-development if the user explicitly chooses delegation. Steps use checkbox (`- [ ]`) syntax for tracking. The user authorized Parts 1–5, then Parts 6–8 on 5 October 2026. Public deployment remains a separate instruction.

**Goal:** Build a bilingual, eight-section FreshHer pre-launch landing page that explains everyday use and directs visitors to an existing signup form.

**Architecture:** A semantic static HTML page contains the English content, with CSS providing responsive layout and small ES modules handling translation, mobile navigation, and external destinations. Shared content, brand tokens, and configuration are isolated so final assets can replace placeholders without redesigning the page. There is no signup backend or application framework.

**Tech Stack:** HTML5, CSS, vanilla JavaScript ES modules; Node.js built-in HTTP and test modules for development only. Local Node.js was verified as `v24.19.0`; no npm packages are required for the site or unit checks.

**Spec:** [FreshHer Pre-launch Website Design Brief](../specs/2026-10-05-freshher-prelaunch-design.md). Read it before executing this plan; it contains the exact bilingual copy, visual tokens, fragment IDs, and asset-slot contract.

**Current status:** Parts 1–8 are implemented for local preview. Twenty automated tests pass; content hooks resolve in both languages; the release checker intentionally flags four missing destinations and ten placeholders. See [full QA](../../qa/freshher-prelaunch.md) for evidence and manual verification limits. Test command: `node --test --test-isolation=none`.

## Global Constraints

- Eight sections in order: What is FreshHer? / Problem / Meet FreshHer / How It Works / Why FreshHer / Everyday Moments / Our Story / Coming Soon + Join Waitlist.
- Header: Home | Why FreshHer | How It Works | Our Story | Coming Soon.
- Footer: About | Product | Contact | Instagram | TikTok.
- Tone: Clean + Fresh + Feminine + Modern + Everyday Lifestyle.
- A single-page website using plain HTML, CSS, and JavaScript; no application framework.
- Complete English and Thai versions, with English as the default for first-time visitors.
- EN / TH language controls at the top right of the header, visible on desktop and mobile.
- How It Works explains one press, powder stored inside the brush, and use during the day. Do not explain the internal mechanism.
- Join Waitlist links to an existing signup form, such as Google Forms. There is no local email collection form.
- Initial colors: `#f2bbb8`, `#70702e`, `#fff4e7`.
- All unavailable product and lifestyle images use clearly marked placeholders until real images are ready.
- Copy is the draft in the spec, subject to owner review; no invented performance proof, launch dates, competitor claims, account URLs, or founder facts.
- No runtime dependencies, analytics, CMS, payment, image-generation work, or public deployment in version one.

## Review Focus

1. Invalid or blocked language storage: English fallback and functional language buttons; covered by Task 3 unit tests and Task 7 browser checks.
2. Thai expansion, narrow screens, and zoom: readable header language controls and no horizontal page overflow; covered by Task 5/7 browser checks.
3. Missing/unsafe signup destinations: an honest unavailable state with no navigation or fake success; covered by Task 2 validation and Task 6/7 interaction checks.
4. A sticky header, deep link, or collapsed mobile menu: every section remains reachable and the target heading is visible; covered by Task 4/7 checks.
5. Language changes while navigating: all text, metadata, placeholder labels, and link states update without changing the fragment or opening a destination; covered by Task 3/7 checks.

## Files and responsibilities

```text
index.html                         Semantic page and English fallback content
assets/css/tokens.css              Replaceable brand colors, fonts, spacing
assets/css/site.css                Layout, states, accessibility, reduced motion
assets/js/content.js               Matching en/th dictionaries from the spec
assets/js/site-config.js           Owner-provided destinations (initially null)
assets/js/language.js              Locale choice and DOM translation
assets/js/navigation.js            Mobile disclosure and Escape/resize behavior
assets/js/scroll-reveal.js         Optional section-entry fade/upward movement
assets/js/external-links.js        Destination validation and affordance states
assets/js/main.js                  Initialization, with isolated error handling
scripts/serve.mjs                  Local-only static HTTP preview
scripts/check-content.mjs          Dictionary and HTML translation-hook validation
scripts/check-release.mjs          Required destination and placeholder checks
tests/content.test.mjs             Dictionary/hook coverage checks
tests/language.test.mjs            Language fallback and persistence logic
tests/links.test.mjs               HTTPS/email validation and required destinations
docs/qa/freshher-prelaunch.md      Browser evidence and release checklist
docs/assets/freshher-assets.md     Slot inventory and replacement instructions
README.md                         Preview, tests, configuration, static hosting handoff
output/playwright/                 Local QA screenshots, ignored by Git
package.json                      Private ESM marker and convenience scripts only
.gitignore                        Generated QA artifacts and OS/editor noise
```

The deployment payload is `index.html` plus `assets/`. Development scripts, Node, tests, and docs are not required by the public site. Do not create an `npm install` step; `package.json` has `"private": true`, `"type": "module"`, and no dependencies.

## Delivery sequence

Tasks 1–2 establish the page/data contract; Task 3 adds languages; Tasks 4–5 complete navigation and visual layout; Task 6 connects real-destination states; Task 7 verifies the complete preview; Task 8 prepares replacement and release instructions. Execute sequentially for this small shared page. Each task ends with a reviewable deliverable; commits are optional checkpoints when Git writes are permitted.

## Coding parts and implementation steps

These parts map directly to Tasks 1–8 below. Complete them in order; each row has a visible or checkable result before moving on.

| Part | Coding work | Main files | Result to check |
|---|---|---|---|
| 1. Page structure | Create header, footer, all eight English sections, native anchor links, and ten image placeholders; add local preview | `index.html`, `scripts/serve.mjs` | Complete English page is readable and each section can be reached |
| 2. Shared content and settings | Add matched English/Thai copy and fields for signup, contact, and social destinations | `content.js`, `site-config.js`, validation functions | Every translation key exists in both languages; missing URLs remain explicit |
| 3. Language switching | Wire the top-right EN / TH controls, English default, remembered selection, and complete text/metadata changes | `language.js`, `main.js` | Switch and reload correctly in both languages, including blocked storage |
| 4. Navigation interactions | Add mobile menu, keyboard behavior, section navigation, and responsive menu state | `navigation.js`, `index.html` | Menu works on mobile; language controls stay visible; section headings are reachable |
| 5. Visual design | Apply brand tokens, responsive section layouts, button states, typography, image ratios, and reduced-motion support | `tokens.css`, `site.css` | Cream/olive/pink design is readable on phones and desktops in both languages |
| 6. Waitlist and footer links | Connect supplied destinations, show honest unavailable states, disclose external signup, and add the release check | `external-links.js`, `check-release.mjs` | Configured signup links open the intended form; missing links cannot pretend to work |
| 7. Verification and fixes | Run focused unit/content checks and real-browser checks; correct observed defects and capture evidence | `tests/`, `docs/qa/`, `output/playwright/` | Preview checks pass for English/Thai, keyboard navigation, narrow layouts, and link states |
| 8. Replacement and handoff | Document replacing the logo/fonts/images, configuring actual URLs, and preparing static hosting | `docs/assets/`, `README.md` | Another developer can preview, update assets, and follow the release checklist |

### Part 1 page-building order

1. **Header + footer:** wordmark, requested navigation entries, language-control position, section targets, and footer destination slots.
2. **Hero + Problem:** introduce the brush immediately, then make the everyday pain recognizable.
3. **Meet FreshHer + How It Works:** reveal the product and explain Press → Brush → Go on with your day using three consumer-facing steps.
4. **Why FreshHer + Everyday Moments:** explain the intended convenience and show the four everyday usage moments.
5. **Our Story + Coming Soon:** build connection, state development status, and place the external waitlist action.

### Preview and release checkpoints

- After Part 1: content/structure preview; styling and interactions are still to come.
- After Part 5: visual and bilingual interaction review, with explicit placeholder assets.
- After Part 7: verified preview, with any missing owner inputs recorded.
- After Part 8: handoff package. Public release remains dependent on real links, approved assets/copy, final checks, and a separate publication instruction.

The external signup service handles signup collection. Coding here covers the landing page and its outbound links, so it does not require a database or custom form backend.

### Task 1: Semantic page, English content, and local preview

**Files:** Create `index.html`, `scripts/serve.mjs`, `package.json`, `.gitignore`.

**Interfaces:**
- Produces the eight exact fragment IDs in spec order and `main#main-content`.
- Produces text hooks `data-i18n="key"`, accessible-label hooks `data-i18n-aria-label="key"`, and ten `data-asset-slot="slot-id"` figures.
- Produces `#language-controls` (initially hidden), buttons `[data-language="en"]` / `[data-language="th"]`, `#menu-toggle`, `#primary-navigation`, and links `[data-external="waitlist|instagram|tiktok|contact"]`.
- Produces `node scripts/serve.mjs`, serving workspace static files on `http://127.0.0.1:4173`; bind localhost, reject traversal, send correct HTML/CSS/JS MIME types, and report a clear error when the port is occupied.

- [x] Create the English HTML using the spec's copy, section composition, ten labeled figures, skip link, header/footer links, and metadata. Use one H1 and logical H2/H3 hierarchy. Keep external links without `href` and with `aria-disabled="true"` until configuration is applied.
- [x] Add the small local static server and ESM package marker. Add scripts `dev`, `test`, `check:content`, and `check:release` mapped to the commands defined in this plan. Ignore `output/playwright/`; do not add a build process.
- [x] Run `node scripts/serve.mjs`; expected output identifies `http://127.0.0.1:4173`. In a second terminal, run `Invoke-WebRequest -Uri 'http://127.0.0.1:4173/'`; expect HTTP 200 and the English H1. A missing file must return 404.
- [ ] Open the preview in a real browser. With JavaScript disabled, verify all eight sections, native fragment links, visible image-placeholder labels, and the noscript limitation note are readable. No fake signup action should appear functional.
- [x] Review the section sequence against the spec; checkpoint the deliverable if Git is writable.

### Task 2: Bilingual content and destination contracts

**Files:** Create `assets/js/content.js`, `assets/js/site-config.js`, `assets/js/external-links.js`, `scripts/check-content.mjs`, `tests/content.test.mjs`, `tests/links.test.mjs`.

**Interfaces:**
- `content.js` exports `translations: { en: Record<string,string>, th: Record<string,string> }`, using every key and exact draft string in the spec.
- `site-config.js` exports `siteConfig: { waitlistUrl: string|null, contactEmail: string|null, instagramUrl: string|null, tiktokUrl: string|null }`, all initially null.
- `external-links.js` exports `isHttpsUrl(value: unknown): boolean`, `isContactEmail(value: unknown): boolean`, and `validateDestinations(config): string[]` (required missing/invalid field names).
- `scripts/check-content.mjs` validates every HTML translation hook and dictionary parity, exiting nonzero on a missing key or empty value. It may use a narrow attribute scanner for this controlled source rather than introduce an HTML-parser dependency.

- [x] Write meaningful unit checks: identical English/Thai key sets; every source translation hook resolves; no empty strings; required How It Works wording exists in both languages; no external destination is implicitly fabricated.
- [x] Write validation tests. `isHttpsUrl(null)`, `isHttpsUrl('javascript:alert(1)')`, `isHttpsUrl('http://example.org')`, and an HTTPS URL containing user credentials must be false. `isHttpsUrl('https://example.org/signup')` must be true. Reject malformed email values and control characters; accept `team@example.org`. `validateDestinations` for the initial null config must name all four missing fields.
- [x] Run `node --test tests/content.test.mjs tests/links.test.mjs`; expect initial failures for missing modules or functions. Implement the exports and exact two-locale copy, then rerun until all cases pass.
- [x] Run `node scripts/check-content.mjs`; expect zero missing keys/empty values. If a key is absent, repair the dictionary or markup rather than silently showing English inside Thai.
- [x] Review the bilingual copy and placeholder labels; checkpoint the deliverable if Git is writable.

### Task 3: Full-page language switching and remembered choice

**Files:** Create `assets/js/language.js`, `assets/js/main.js`, `tests/language.test.mjs`; modify `index.html`.

**Interfaces:**
- `resolveLanguage(saved: unknown): 'en'|'th'` accepts only exact `en`/`th`, otherwise returns `en`.
- `readLanguagePreference(storage: Pick<Storage,'getItem'>|null): 'en'|'th'` reads `freshher.language` and safely catches denied reads.
- `saveLanguagePreference(language: 'en'|'th', storage: Pick<Storage,'setItem'>|null): boolean` writes that key and reports false on unavailable storage.
- `applyLanguage(language: 'en'|'th', root: Document): void` updates text via `textContent`, accessible labels, document language/title/description, and EN/TH `aria-pressed` states. It must not replace structural HTML or change the fragment.
- `initLanguage(root: Document): { getLanguage(): 'en'|'th' }` applies preference, exposes the controls, and dispatches `freshher:languagechange` with `{ language }` after explicit switches.
- `main.js` initializes independent features; denied local storage must not prevent navigation or link initialization.

- [x] Add tests named `defaults_to_english`, `restores_thai_only_when_explicitly_saved`, `invalid_saved_value_defaults_to_english`, `denied_read_defaults_to_english`, and `denied_write_reports_failure_without_throwing`. Use an injected storage double that throws, rather than a DOM imitation.
- [x] Run `node --test tests/language.test.mjs`; expect missing-module/function failures. Implement the named exports, then rerun until all cases pass.
- [x] Add `<script type="module" src="assets/js/main.js"></script>` and wire the buttons. Add a complete translated accessible label to the language group. Initialize English before exposing the control; saved Thai is then applied safely.
- [x] Browser check: clear language preference, reload → English; click TH → complete Thai page and `lang="th"`; reload → Thai; click EN → complete English. Repeat while storage is blocked; buttons must still work during that visit.
- [x] Verify title/description, nav, footer, disabled-link explanation, and all ten placeholder labels change. Switching at `#how-it-works` keeps that fragment and keyboard focus. No automatic navigation occurs.
- [x] Run `node --test tests/language.test.mjs` and `node scripts/check-content.mjs`; expect success. Checkpoint the deliverable if Git is writable.

### Task 4: Accessible desktop and mobile navigation

**Files:** Create `assets/js/navigation.js`; modify `assets/js/main.js`, `index.html`.

**Interfaces:**
- `initNavigation(root: Document): void` operates `#menu-toggle` and `#primary-navigation` using `aria-expanded`, a shared `matchMedia('(min-width: 64rem)')` breakpoint, and a CSS `.is-open` state.
- Menu labels use `a11y.menuOpen`/`a11y.menuClose` from the active locale and update on `freshher:languagechange`.
- All internal targets remain native anchors; no scroll framework or custom history manager.

- [x] Wire the disclosure button so click, Enter, and Space toggle the menu; Escape closes it and returns focus; selecting a header anchor closes it. Returning to desktop resets the mobile disclosure state while keeping desktop links visible.
- [x] Keep EN/TH visible outside the menu at all widths. Provide a no-JavaScript layout in which navigation stays visible; collapse only after successful initialization.
- [x] Browser check at 390 pixels: open/close by keyboard; use Escape; choose each target; switch language with the menu open; resize to desktop and back. Focus must never disappear into hidden navigation.
- [x] Browser check: directly open `/#our-story` and use every header/footer fragment link. Each targeted heading must sit below the sticky header after layout/asset space settles.
- [x] Save the deliverable. Git is read-only and has no HEAD; no commit was attempted. Do not add unit tests that merely mirror DOM event wiring; the real-browser checks verify the interaction.

### Task 5: Responsive visual system and honest placeholders

**Files:** Create `assets/css/tokens.css`, `assets/css/site.css`; modify `index.html`.

**Interfaces:**
- Brand tokens, dimensions, and responsive breakpoints are exactly those in the spec.
- Follow-up user choice adds `initScrollReveal(root: Document): void` in `assets/js/scroll-reveal.js`: seven non-hero section containers fade in over 600ms and rise 20px, once on entry; keep normal scrolling. Reduced-motion, no-script, missing-observer, observer errors, and keyboard-focus states must keep content readable.
- Each of the ten figures keeps its `data-asset-slot`, ratio, visible localized label, and caption. Replacement images later reuse that container.
- Navigation classes/state from Task 4 define visible/hidden mobile links. All sections are visible without animation.

- [x] Implement cream surfaces, olive text/buttons, pink decoration, the temporary font stack, spacing scale, maximum width, and focus styles. Use cream text panels over pink where normal-size text is needed.
- [x] Implement section-specific hierarchy: product-first hero/reveal, readable problem/story paragraphs, three ordered usage steps, three reasons, and four everyday moments. Apply the exact responsive column transitions in the spec.
- [x] Give placeholder figures reserved dimensions and explicit translated labels. Keep artwork empty/neutral rather than inventing a product appearance. Add image-replacement classes without requiring missing image files.
- [x] Add `scroll-margin-top`, visible keyboard focus, minimum hit areas, natural Thai wrapping, and reduced-motion overrides. Never set fixed card heights that clip Thai copy.
- [x] Browser check both languages at widths 320, 390, 768, and 1440 CSS pixels. Expected: no horizontal page overflow, no clipped CTA/heading, language switch remains top right, and placeholders have stable ratios.
- [ ] Check 200% zoom and reduced motion; all content remains reachable and no essential information depends on motion. Verify normal text uses the olive/cream pairing.
- [x] Capture desktop and narrow-screen screenshots in both languages to `output/playwright/`; checkpoint the deliverable if Git is writable.

### Task 6: External waitlist and footer destinations

**Files:** Modify `assets/js/external-links.js`, `assets/js/main.js`, `index.html`; create `scripts/check-release.mjs`; extend `tests/links.test.mjs`.

**Interfaces:**
- `initExternalLinks(root: Document, config: typeof siteConfig): void` binds the hero/final waitlist affordances and footer destinations.
- Valid HTTPS destinations become anchors with `target="_blank"` and `rel="noopener noreferrer"`. Contact becomes `mailto:` without a forced new tab.
- Missing/invalid destinations have no `href`, retain a localized explanation, and do not react as a successful signup. Reapply localized state text on language change.
- `node scripts/check-release.mjs` exits nonzero if required destinations are missing/invalid or placeholder slots are unreplaced; it prints actionable field/slot names. This is a release gate, separate from preview/unit-check success.

- [x] Extend tests for a fully valid config, each individual missing field, and malformed destinations. Test that the initial null config is accepted as an intentionally incomplete preview but fails required release validation.
- [x] Run `node --test --test-isolation=none tests/links.test.mjs`; expect the new cases to fail before implementing the missing behavior. Implement link binding and the release script, then rerun until unit cases pass.
- [x] Browser check with the actual null config: neither waitlist CTA nor unavailable footer item navigates; English/Thai explanations are complete. There is no email input, local stored email, or fake success toast.
- [x] In a temporary local QA config, set the waitlist URL to `https://example.org/signup`. Intercept or inspect its destination without submitting data; both CTAs must open exactly that configured destination in a new tab. Restore the null config afterward; do not commit test destinations.
- [x] Run `node scripts/check-release.mjs`; for this placeholder preview, expect a nonzero exit naming the four missing destinations and ten unreplaced image slots. Document this intentional release block, not as a site test failure.
- [x] Save the deliverable. Git is read-only and has no HEAD; no commit was attempted.

### Task 7: Whole-site verification and evidence

**Files:** Create `docs/qa/freshher-prelaunch.md`; screenshots in `output/playwright/`. Modify product files only to correct observed issues.

**Interfaces:** QA record lists environment, checks performed, evidence paths, observed failures/fixes, and preview-ready versus release-ready status.

- [x] Run `node --test --test-isolation=none`; expected: all content, language, and destination tests pass. Run `node scripts/check-content.mjs`; expected: complete hook/dictionary coverage. Run the release check separately and record its expected owner-input failures.
- [x] Start `node scripts/serve.mjs` and test the live page in a real browser. Use the installed Playwright skill if its CLI prerequisites exist at execution time, otherwise an available browser-control tool. Node is present now, but `npx` was not found; do not claim the CLI is ready or install dependencies just to write this plan.
- [x] Verify the exact eight-section order, complete English/Thai copy, one H1, all requested header/footer entries, ten placeholder labels, external-form disclosure, and visible development status.
- [x] Exercise first visit, saved Thai, invalid language storage, blocked storage, repeated toggles, hash preservation, mobile menu Escape, direct deep links, missing destinations, configured destinations, no-JavaScript fallback, and reduced motion.
- [ ] Native 200% zoom remains pending; both languages at 320/390/768/1440 pixels were checked. Inspect accessible names and keyboard order: skip link → header links/menu → language controls → section links → waitlist/footer. Tab must not land on unavailable anchor destinations.
- [x] Record console/network errors; expected: no application errors or missing local assets. English and Thai rendering must remain readable with the temporary fonts.
- [x] Save four required overview screenshots: English desktop, Thai desktop, English mobile, Thai mobile; also capture close-ups of the header, How It Works, and unavailable waitlist state if overview images do not make them legible.
- [x] Fix defects found, then repeat only affected checks plus the unit/content suite. Record native iOS Safari and Android smoke tests as pending release checks if real devices are unavailable; do not claim emulation is a native-device test.
- [x] Mark the page preview-ready only when implemented checks pass. Do not mark it release-ready while required external destinations, imagery, or owner copy review remain incomplete.

### Task 8: Asset replacement and release handoff

**Files:** Create `docs/assets/freshher-assets.md`, `README.md`; finish `docs/qa/freshher-prelaunch.md`.

**Interfaces:** A future implementer can preview locally, change translations/brand tokens, replace each figure, configure destinations, and prepare portable static hosting without discovering hidden dependencies.

- [x] Document each of the ten asset slots, aspect ratio, intended subject, localized alt-text requirement, and replacement procedure. Include logo and final-font replacement locations; do not choose a logo or download fonts on the owner's behalf.
- [x] Document preview and verification commands, translation key rules, language persistence behavior, actual deployment payload, and configuration fields. Explain that the site links to an external signup service and stores no visitor signup data.
- [x] Add a release checklist: actual four destinations supplied and verified; founder story and bilingual copy reviewed; final logo/colors/fonts applied; all ten placeholders replaced; real-image performance/layout rechecked; native-device smoke checks; chosen host/domain; domain metadata/share image set when available; release check passes.
- [x] Explain the bilingual SEO boundary: one client-side-switch URL defaults to English; dedicated indexed locale URLs are a separate scope decision. Do not invent `freshher.com` ownership, canonical URLs, a host account, or a launch date.
- [x] Review the docs from a new implementer's perspective: all named modules/hooks/functions exist, commands match package scripts, and missing owner inputs are listed explicitly. Checkpoint the deliverable if Git is writable.

## Definition of done

**Preview-ready:** All eight sections and required navigation exist; both languages work with English default; top-right language controls work on mobile/desktop; image slots are clearly labeled; external links are safe and honest about missing values; automated and recorded browser checks pass.

**Release-ready:** Preview criteria plus real destinations, approved brand assets/imagery/copy, founder factual review, native-device checks, selected host/domain, refreshed image performance checks, and a passing release check. Publication is a separate user instruction.

## Plan self-review

- Coverage: hero/problem/reveal/use/reasons/moments/story/coming-soon are owned by Tasks 1 and 5; header/footer by Tasks 1, 4, and 6; bilingual behavior by Tasks 2–3; placeholders/brand replacement by Tasks 5 and 8; waitlist by Tasks 2 and 6; QA by Task 7.
- Interface consistency: translation hook names, `freshher.language`, `freshher:languagechange`, eight fragments, ten slots, and four configuration fields are shared without alternate spellings.
- Review focus: each listed failure mode has an owning task and concrete verification.
- Scope: this plan contains decisions and checkable deliverables, not product implementation bodies. It adds no commerce, signup backend, or speculative engineering visualization.
- Owner inputs: missing URLs and assets are explicit preview/release states rather than guessed values or hidden assumptions.

