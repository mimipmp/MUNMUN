# Home Press, Comb, Fresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace Home’s current usage sequence with the owner’s exact Press, Comb, Fresh steps in English and Thai.

**Architecture:** Update the existing static three-card markup and translation entries. Preserve the current route, grid, deep link, and image-slot identifiers; adjust the historical content test to permit this specific approved change while retaining other section protection.

**Tech Stack:** Existing HTML/CSS and vanilla JavaScript dictionaries; Node.js 24+ built-in tests; existing optional Playwright/Edge tooling. No new dependency.

**Spec:** [Home routine and selected social previews design](../specs/2026-10-26-home-routine-social-design.md), sections 1 and Verification. Owner approved execution on 26 October 2026. This plan can ship independently; the social-preview plan follows separately.

## Global Constraints

- English labels are exactly **01 — Press**, **02 — Comb**, **03 — Fresh**.
- Thai labels are **01 — กด**, **02 — หวี**, **03 — เฟรช**.
- Keep the existing asset-slot identifiers **`step-press`, `step-brush`, `step-go`** as stable internal references.
- Retire the unused `how.brush.*` and `how.go.*` keys after migrating their markup.
- Do not invent dosage, safety, performance, or clinical claims.
- Preserve `#how-it-works`, all existing destinations, EN/TH switching, and the other seven original Home sections.

## Review Focus

1. Saved English HTML versus translated copy: the same three labels appear before/after language initialization; Task 1 pins both.
2. Old translation hooks or stale Brush/Go labels: none remain in this section after migration; Task 1 asserts their absence.
3. Stable placeholder/asset IDs: release validation still finds the original ten slots; Task 1 checks slot equality.
4. Historical-content assertions: permit only the intended routine change and continue protecting the other sections; Task 1 retains those checks.
5. Thai expansion and narrow/zoomed layout: exactly three readable cards, no overflow, and a reachable deep link; Task 1 includes browser verification.

---

## File structure

| File | Responsibility |
|---|---|
| `index.html` | Exact heading, three step labels/descriptions, updated translation hooks |
| `assets/js/content.js` | Spec’s seven EN/TH routine strings; remove retired keys |
| `tests/home-routine.test.mjs` (new) | Exact labels/order, fallback copy, semantic three-card structure and retained slots |
| `tests/site-structure.test.mjs` | Keep historical content protection with the routine-specific exception |
| `docs/assets/freshher-assets.md` | Existing `step-brush` and `step-go` slots now mean Comb and Fresh |
| `docs/qa/2026-10-26-home-routine.md` (new) | Commands/results and bilingual layout evidence |

Paths are relative to `C:/Users/prima/Documents/VSCode/MUNMUN`. No public function or stylesheet change is required.

### Task 1: Update and verify the three-step routine

**Files:** Modify `index.html`, `assets/js/content.js`, `tests/site-structure.test.mjs`, `docs/assets/freshher-assets.md`; create `tests/home-routine.test.mjs` and `docs/qa/2026-10-26-home-routine.md`.

**Interfaces:** Consume the existing `translations` export, `#how-it-works`, and `.steps-grid > .step-card`. Produce the spec’s `how.title`, `how.press.*`, `how.comb.*`, and `how.fresh.*` keys. No JavaScript public API changes.

- [x] **Step 1: Write the failing tests.** In `tests/home-routine.test.mjs`, extract only the `#how-it-works` section, then assert exactly three list items; heading `Press. Comb. Fresh.` in static markup and `translations.en['how.title']`; exact label arrays below; every English/Thai description equals the spec; hooks use the three new prefixes; retired keys/hooks are absent; asset slots stay `['step-press','step-brush','step-go']`. Keep all translation-key parity checks.

```js
assert.deepEqual(['press','comb','fresh'].map(id => translations.en[`how.${id}.title`]),
  ['01 — Press','02 — Comb','03 — Fresh']);
assert.deepEqual(['press','comb','fresh'].map(id => translations.th[`how.${id}.title`]),
  ['01 — กด','02 — หวี','03 — เฟรช']);
assert.equal('how.brush.title' in translations.en, false);
assert.equal('how.go.title' in translations.th, false);
```

- [x] **Step 2: Run** `node --test --test-isolation=none tests/home-routine.test.mjs`; expect FAIL because Comb/Fresh keys and copy are missing.
- [x] **Step 3: Apply the seven spec strings to saved HTML and both dictionaries.** Replace only the routine’s heading/title/body hooks and copy, leaving its three figures and stable slot IDs intact. Remove retired dictionary keys. Update the asset guide’s subjects to “Combing the area to refresh” and “Enjoying the refreshed moment”; preserve current placeholder status.
- [x] **Step 4: Update the historical test deliberately.** In `tests/site-structure.test.mjs`, replace its old-content equality assertion for `how-it-works` with the new routine invariants from Step 1; continue comparing the other seven original sections against the existing baseline. Keep the exact current section order, six menu destinations, ten image slots, and section numbers unchanged for this standalone plan. Do not relax the test globally.
- [x] **Step 5: Run** `node --test --test-isolation=none`, `node scripts/check-content.mjs`, and `node scripts/sync-site-chrome.mjs --check`; expect PASS with loopback permission for HTTP tests. Run `node scripts/check-release.mjs`; expect the existing 11 placeholder/draft issues and no missing keys or new slot errors. If the social plan is already applied, its new section/order assertions also remain in force.
- [x] **Step 6: Verify the routine in the local browser** at 320, 390, 768, and 1440px, both languages, effective 200% zoom, and JavaScript disabled. Check the `/#how-it-works` deep link, exact visible order, three-card count, no horizontal overflow, and legible Thai marks. Record commands/results/screenshots in the QA document; screenshot artifacts belong under ignored `output/playwright/home-routine/`.
- [x] **Step 7: Commit** these six files with `fix: use Press Comb Fresh for the Home routine`.

## Self-review and handoff

The owner’s first requirement is covered by Task 1’s static/dictionary assertions and browser check. The stable slot names intentionally remain legacy internal names; user-visible wording and asset guidance change. No social feature or unrelated product copy is bundled into this task. Plan/spec signatures and keys agree. All five Review Focus entries have owning checks.

Planning inspected the current routine, dictionaries, release slots, historical-content assertions, and shared structure. Product files were not changed. Owner review/implementation authorization is still required. Preserve the session’s Native execution approach unless the owner requests otherwise.

## Implementation result

Completed natively on `codex/home-routine-social`; 58 Node tests and ten bilingual viewport cases passed. See `docs/qa/2026-10-26-home-routine.md`.
