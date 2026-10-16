# N'Munjai Dress-Up Design

**Status:** Approved by the owner; implemented natively on 16 October 2026. Temporary SVG overlays replace the planned PNG overlays for precise registration; the generated raster base is fitted to the common logical stage. See the implementation plan and artwork handoff for the decision.
**Date:** 16 October 2026

## Intent and confirmed requirements

Add `N'Munjai` to the website navigation and link it to a separate mascot page. Visitors can choose hairstyles, shirts, and other items and immediately see their choices on N'Munjai.

Use the supplied root-level `nongmunjai.png` as the visual reference and draft mascot image. The owner confirmed: **"Plan temporary dress-up layers now; replace them with final artwork later (Recommended)"**. The supplied image is a single illustration with the original hair and clothing baked in; covering it with arbitrary transparent accessories cannot provide true replacement of those parts.

Success means the new page is reachable on desktop and mobile, selections visibly replace the corresponding parts, and final artwork can replace temporary files without rewriting the interaction.

## Proposed first-version scope

These are planning defaults for owner review, rather than additional owner requests:

- Page path: `/nmunjai/`; navigation label: `N'Munjai` in both languages.
- Three hairstyles: bob, ponytail, bun.
- Three shirts/outfits: original-style green tunic with pink sleeves, pink T-shirt, cream blouse. The tunic counts as the shirt slot; do not add a separate bottoms slot to this draft.
- Accessories: none, bow, headband. This produces 27 possible combinations.
- Default selection: bob, green tunic, no accessory.
- One choice per category; choosing another item replaces that category only. A Reset button restores all defaults.
- Selections live in memory and reset on reload. Language preference keeps using the existing `freshher.language` storage key.
- Every visitor can play without signing in. Downloads, sharing, saved wardrobes, animation, scores, payments, and backend services are outside this first version.

## Approach and alternatives

**Recommended: transparent image layers over a shared stage.** Use the existing HTML/CSS/JavaScript stack and normal images. This keeps the game small, responsive, and easy to update with final artwork.

Pre-rendering every complete outfit avoids layering but requires 27 composite images for this small catalog and grows with every extra option. A canvas/game engine supports richer effects but adds rendering and accessibility work that this click-to-change interaction does not need.

## Artwork contract

Preserve the original `nongmunjai.png` unchanged. Copy it to `assets/images/nmunjai/draft-reference.png` for the page introduction and script-failure fallback. Identify it visibly as draft artwork in English and Thai.

Prepare a separate temporary body/base with the original hair and clothing removed and the covered areas reconstructed. Preserve N'Munjai's face, proportions, skin tone, and overall visual identity. The base retains legs/shoes. This is a derived prototype asset, not a claim that the final mascot art is ready.

Use transparent PNGs on the same **794 × 776 pixel** canvas as the supplied image. Every file uses the same origin, body pose, scale, and registration; keep full-canvas padding rather than independently trimming images. Draw back-to-front in this order:

1. Hairstyle back layer.
2. Body/base.
3. Shirt/outfit.
4. Hairstyle front layer.
5. Accessory.

Each hairstyle provides both back and front images, even if one is an empty transparent canvas. The accessory `none` provides no layer. Maintain item names and asset paths in a small catalog, not in click handlers. Validate every combination visually for exposed original hair/clothes, gaps, obscured faces, and bad overlaps. Temporary artwork creation and fitting are explicit implementation work.

Final artwork replacement must follow this canvas/pose contract or update the entire coordinated set together. Do not promise that a differently posed final mascot will fit existing overlays.

## Page and interaction

Reuse the brand palette (`#fff5d0`, `#92b7a1`, `#f490b1`, text `#294337`) and local Montserrat/Itim fonts. Present a short mascot introduction and draft image, then the dressing area. On wide screens show the mascot preview beside the wardrobe. Below 48rem stack the preview above the wardrobe; keep all content usable at 320px width and 200% zoom.

Use three labeled fieldsets with native radio inputs and thumbnail labels, rather than custom tabs or drag-and-drop. A focused radio supports native keyboard selection, its label provides at least a 44px target, and the selected item is indicated with text/border as well as color. The composite is one accessible image with a translated description of the complete selected outfit; individual decorative image layers have empty alt text. A polite status region reports changes, reset, and image-load failures.

Show the supplied draft image and explanatory English content without JavaScript. The interactive form remains hidden until initialization and the initial layers have loaded successfully. A failed initial asset keeps that fallback visible. For a later failed selection, retain the last successful outfit and selected controls, and announce the error. For rapid changes, only the latest requested outfit may become visible; a slower earlier load must not overwrite it. Switching language must preserve the outfit and focus.

## Existing-site integration

The site is currently a static landing page, with 20 passing Node tests and no runtime dependencies. Keep that stack and Node.js 24+ tooling.

Add the new navigation entry after Coming Soon on the homepage and on the mascot page. The mascot page uses `/#home`, `/#why-freshher`, `/#how-it-works`, `/#our-story`, and `/#coming-soon` for the existing destinations; its wordmark links to `/`. Mark the mascot link `aria-current="page"` there. Retain the mobile disclosure and EN/TH controls.

Fix `assets/js/navigation.js`: it currently calls `querySelector(link.hash)` for every mobile link, which can throw on the empty hash of a page link. Close the mobile menu for all links; move focus to a section only when the URL refers to the current document and the section exists. Cross-page links with fragments must not focus an unrelated section in the current document.

Use shared translations with `munjai.*` keys. Extend language metadata selection through optional key arguments so the mascot page retains its own title/description when switching languages while existing homepage callers remain compatible. Dynamic labels and outfit descriptions must also update.

Extend the local preview server's explicit allowlist to serve `nmunjai/index.html` at `/nmunjai/`, `/nmunjai`, and `/nmunjai/index.html`. Assets remain under `/assets/`; new-page references are root-relative and the deployment assumes the website is hosted at the domain root. Unknown paths and traversal attempts still return 404. The deployment payload becomes `index.html`, `nmunjai/`, and `assets/`; no SPA rewrite is required.

## Verification and delivery

Automate catalog/default/replacement/layer-order validation, bilingual hook coverage, page-specific metadata, navigation URL handling, and route handling with Node's built-in test runner. Extend content and release checks to inspect both pages and catalog image files; the ten existing homepage placeholders remain existing release blockers. Prototype mascot art must also be reported as a release blocker until an explicit catalog status is changed to final after owner approval.

Browser checks cover all 27 combinations, mobile/desktop routing, keyboard controls, live English/Thai switching, failed images, rapid selection, no-JavaScript fallback, zoom, and reduced motion. Record evidence and remaining native-device limitations in a feature QA document. This work prepares a local preview; publication is a separate action.
