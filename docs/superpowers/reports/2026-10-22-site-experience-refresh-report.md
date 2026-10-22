# MUNMUN Website Refresh Planning Report

**Date:** 22 October 2026
**Status:** Plan approved and Native implementation completed on 22 October 2026. This document preserves the feature grouping/order; verification is recorded below and in the linked QA record.

## Intended result

A consistent bilingual MUNMUN website with a shorter header, a clearer community footer, and a dedicated Contact Us page that helps visitors choose the right channel. The refresh applies to Home, N'Munjai, and Contact Us, including phone, tablet, and desktop layouts.

## Decisions confirmed during planning

- "Lower the width" means **make the navigation bar shorter in height**. Its horizontal content width remains unchanged.
- The footer community area includes **Instagram and TikTok only**. Use the requested three-column grid with two populated cells; do not put email or a fake third platform there.
- Detailed email/social contact information moves from the old Home footer to Contact Us. The redesigned footer retains direct social shortcuts on every page, as separately requested.
- Native execution was the established preference and was subsequently authorized by the owner after reviewing these artifacts. The approved implementation is now complete.

## Main features and real implementation order

| Order / main feature | Sub-features grouped into it | Deliverable and dependency |
| --- | --- | --- |
| **1. Brand identity and compact navigation** | Exact EN/TH Home slogan; matching Home tab titles; consistent yellow/green/pink application; smaller header height; safe touch targets and offsets | A visible, independently reviewable improvement to the existing two pages. Establishes the dimensions/tokens later pages use. |
| **2. Shared navigation and community footer** | One menu/page definition; one validated contact-channel source; recognizable local SVG icons; shared static header/footer synchronization; three left-aligned brand/community rows; two social cells in a three-column grid; two-column footer menu | Home and N'Munjai have synchronized chrome and the requested footer. Initially retain six working menu items so there is no broken Contact link. |
| **3. Contact Us destination and connected contact flow** | `/contact/`; email-first panel; visible address and Email us/Copy email; Instagram/TikTok cards; translated metadata/statuses; invalid-channel handling; seventh/rightmost Contact Us menu across every header/footer | A complete discoverable Contact Us page, using the same channel URLs as the footer. Depends on the shared definitions from stage 2. |
| **4. Responsive completion and release evidence** | All Home sections, mascot wardrobe, new Contact page and shared chrome; named device profiles; orientations/breakpoints; zoom/focus/keyboard; no-script and failure behavior; regression checks and deployment documentation | A verified three-page experience, with screenshots/results and clearly separated emulated versus native-device coverage. Depends on all three pages being present. |

This sequence groups related work into four implementation tasks rather than treating six closely connected requests as independent changes. Contact Us and the complete seven-item menu ship together in stage 3. Responsive checks start within each stage and finish with a full-site sweep in stage 4.

## Proposed visitor experience

**Contact flow:** any page → Contact Us → email for an inquiry, or the named social channel → actual destination. Email is readable/selectable, with a mailto action and a copy button for visitors who prefer another mail app. Failed copying shows manual-copy guidance. No account, contact form, or invented response-time claim is added.

**Community flow:** footer → Instagram or TikTok directly. Both links always resolve from the same configuration used by Contact Us. Corresponding platform icons and short captions make the destinations recognizable.

**Navigation:** wordmark left, menus in the middle/right, Contact Us last, EN/TH controls right. Desktop closed content height targets 64px; compact layouts target 56px, plus the existing border. At widths below 1200 CSS px, use the disclosure menu so seven translated labels can fit comfortably.

**Footer:** brand/community section on the left and complete menu on the right at tablet/desktop sizes. On phones the sections stack, while the menu stays a two-column grid. All three community rows remain left-aligned.

## Identity and assets

The requested colors already exist in the website's theme: yellow `#fff5d0`, green `#92b7a1`, pink `#f490b1`. The implementation will audit their use and replace unrelated UI tints with deliberate named theme values. Dark green `#294337` remains supporting text/focus ink for readability.

The Home H1 will be exactly **Munjai with MUNMUN** / **มั่นใจกับมันมัน**. Existing local English/Thai fonts remain. The current MUNMUN wordmark/dot serves as the logo treatment until a separate final product logo is supplied. New official-logo design and final mascot/marketing-image replacement are outside this refresh.

## Responsive reference coverage

Use representative named Playwright profiles: iPhone SE (3rd gen), iPhone 13, iPhone 15 Pro Max, Galaxy S24, Pixel 7, iPad Mini, and iPad Pro 11; include tablet landscape and 1366/1440/1920px desktop references. These are useful device-family references, not a claim that they are the latest or most popular models. Exact descriptor viewport/screen distinctions are recorded in the design.

Add a 320px narrow boundary and checks on either side of layout transitions, in both languages. Maintain 44px standalone control targets and readable wrapping. [Playwright's emulation documentation](https://playwright.dev/docs/emulation) explains the profile inputs; [W3C reflow guidance](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) informs the narrow-layout target. Native iOS/Android and actual browser UI zoom must be recorded separately from automated emulation.

## Definition of ready

- All seven header/footer menus agree on every page; Contact Us is discoverable and its aliases load directly.
- Header is shorter without shrinking touch targets or clipping Thai/English text.
- Footer has the requested rows/columns and only the two confirmed social channels.
- Email, platform links, copy feedback, language persistence, and no-JavaScript fallbacks behave correctly.
- No horizontal page overflow, hidden headings, clipped addresses, or overlapping controls across the agreed matrix.
- Existing mascot combinations, image failures, and pending-load cancellation still pass.
- Static synchronization, Node tests, content checks, and applicable browser checks pass; expected pre-existing release blockers remain explicitly listed.

## Scope and implementation notes

No required clarification is outstanding. The approved email-first layout, 64px/56px header targets, 1200px expanded-menu threshold, current wordmark, and static synchronization are implemented. No phone/address/hours or third social account was invented.

The current ten Home placeholder images and temporary mascot art remain separate release work. Availability of native devices and additional browser engines affects what can be verified during implementation, not the completeness of this plan.

Read the [design](../specs/2026-10-22-site-experience-refresh-design.md) for exact copy/layout/device details and the [completed implementation plan](../plans/2026-10-22-site-experience-refresh.md) for files, interfaces, test cycles, commands, and commits.

## Implementation verification

All four stages are implemented on `codex/site-experience-refresh`: 42 Node tests, 186 whole-site browser groups across 20 profiles, and 13 mascot browser groups pass. Content covers three pages / 132 matching English and Thai keys; shared HTML is synchronized. Existing artwork release blockers remain, and native-device/engine limits are explicitly documented. See [refresh QA](../../qa/2026-10-22-site-experience-refresh.md).

Fresh whole-branch review found no Critical, Important, or Minor issues. The review independently reran 20 focused Node checks and the synchronization/content/whitespace checks. The local preview is available at `http://127.0.0.1:4173/contact/`; all three page routes return HTTP 200. Nothing has been pushed or published.
