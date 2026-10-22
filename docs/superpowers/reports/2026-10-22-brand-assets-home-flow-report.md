# MUNMUN Brand Assets and Home Flow Planning Report

**Date:** 22 October 2026, Asia/Bangkok
**Status:** Approved and implemented natively on 22 October 2026; verification complete and independent review clean.

## Proposed result

A consistent three-page website using the supplied circular MUNMUN logo, ChulaNarak Thai typography, simpler menus, an ordered Home narrative, and a narrower footer menu placed farther right. All existing Home content stays.

## Navigation and Home flow

The owner clarified **up to four Home groups, plus N'Munjai and Contact Us**. The proposed navigation is:

**Home → Why MUNMUN → How It Works → Our Story → N'Munjai → Contact Us**

| Home group | Content retained within it |
| --- | --- |
| Home | Hero, everyday problem, Meet MUNMUN |
| Why MUNMUN | Benefits / thoughtfully simple |
| How It Works | Press–Brush–Go routine, everyday moments |
| Our Story | Brand story, launch/development invitation, waitlist |

Move the benefits section before the usage routine, then renumber the eight sections. That makes the Home reading order agree with the first four menu links. The final two links open their separate pages. All old fragment links remain valid.

Remove Coming Soon from both menus on every page. Keep its launch section and signup flow within Our Story; removing a menu item does not delete its content. Header and footer remain synchronized through the existing authoring script.

## Main features and implementation sequence

| Order / main feature | Grouped sub-features | Implementation task / reviewable outcome |
| --- | --- | --- |
| 1. Home information flow and shared navigation | Four named Home groups; benefits before usage; preserved sections, copy, actions and anchors; remove Coming Soon menu; six shared links | Task 1: complete ordered Home flow and matching menus across all pages |
| 2. Supplied brand assets | Convert/crop AI into PNG; replace every actual product-logo treatment; browser/touch icons; apply local ChulaNarak Regular/Bold/Italic; preserve source notices and font files | Tasks 2–3: independently verify logo integration, then Thai typography before final layout tuning |
| 3. Footer layout refinement | Narrow two-column menu to at most 24rem; align whole block with right container edge on tablet/desktop; retain left-aligned labels and mobile stack | Task 4: final responsive footer using the actual new logo/font metrics |
| 4. Whole-site regression and handoff | Both languages, all routes, old anchors, no-script/missing-font cases, phone/tablet/desktop matrix, contact/mascot behavior, asset provenance and QA report | Task 5: verified local preview, documented results and outstanding release prerequisites |

This order settles the content/menu structure first, installs real assets next, then tunes the footer against the final Thai font and logo sizes. Responsive verification starts in each task and ends with a full-site check.

## Asset decisions

The file on disk is `munmun_logo.ai`; `mumum_logo.ai` is treated as a typo. It is PDF-compatible, so conversion can use local tools without requiring Illustrator. Export the full supplied circular badge, crop unused artboard space, preserve the original colors/cream circle, and keep corners transparent. Produce a 1024px PNG master, 16/32px PNG favicons, and a 180px touch icon. Use 44px in the header and 96px in the footer, preserving compact header heights. Do not redesign the mark or turn ordinary product-name text into logo images.

The Thai font directory contains Regular, Bold, and Italic TTF files. Copy the complete supplied folders and readmes unchanged, host them locally, and use ChulaNarak only for Thai typography; English stays Montserrat. Check real Thai diacritics/wrapping, not merely whether the font downloaded. Keep a readable fallback if font requests fail.

The embedded font notice includes redistribution/commercial-distribution conditions. Preserve it and the supplied files, avoid conversion/subsetting, and verify permission for public hosting before publishing. No new permission is inferred from the download or embedding flag.

## Footer behavior

At 768px and wider, the brand/community side is elastic and the menu is capped at 384px, aligned to the footer's inside right edge. Its two columns retain the same six-link order as the header. On phones, stack the sections and keep a fluid, left-aligned two-column menu. All link targets stay at least 44px. The left social grid remains three tracks with only Instagram and TikTok populated.

## Acceptance and scope

- Every one of the eight Home sections remains, with all narrative content, image slots, signup actions, and direct anchors.
- No Coming Soon item in any header/footer; four Home groups and two separate destinations match everywhere.
- Supplied PNG logos and browser icons load from all three routes; no old text/dot logo treatment remains.
- ChulaNarak renders Thai correctly, English remains Montserrat, and font failures do not block use.
- Footer menu is visibly narrower and farther right on larger layouts, without overflow on phones/tablets.
- Existing contact actions, locale persistence, focus behavior, and mascot outfits continue to work.
- Existing marketing/mascot artwork blockers remain separate; there is no public deployment in this batch.

Verification will reuse the previous named device profiles in both languages, narrow/breakpoint widths and desktop sizes, plus logo/font-specific failure cases. Automated emulation and actual device/engine checks will be identified separately.

Read the [design](../specs/2026-10-22-brand-assets-home-flow-design.md) for exact requirements and the [implementation plan](../plans/2026-10-22-brand-assets-home-flow.md) for files, interfaces, task order, and verification commands. The approved grouping and sizing are implemented. Verification and the final review are recorded in the linked QA report.

## Implementation evidence

See [brand assets/Home flow QA](../../qa/2026-10-22-brand-assets-home-flow.md) for actual automated results, screenshots, final review, and release prerequisites. Nothing has been pushed or published.

Verified: **49 Node tests, 226 full browser checks across 20 profiles, 13 mascot groups**, plus three-page/133-key bilingual and synchronization checks. Final review found no actionable issues. Preview: `http://127.0.0.1:4173/`. Changes remain local on `codex/brand-assets-home-flow`; publication still requires the documented final artwork and font permission checks.
