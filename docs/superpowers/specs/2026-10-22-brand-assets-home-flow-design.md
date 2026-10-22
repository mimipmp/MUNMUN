# MUNMUN Brand Assets and Home Flow Design

**Date:** 22 October 2026, Asia/Bangkok
**Status:** Approved by the owner on 22 October 2026; implemented natively; verification complete and fresh independent review clean. See `docs/qa/2026-10-22-brand-assets-home-flow.md`.
**Baseline:** `05d5362`, `codex/site-experience-refresh`; the previous refresh is complete.
**Scope:** The existing three-page static website: Home, N'Munjai, and Contact Us.

## Intent and confirmed decisions

Give the website the supplied official product logo and Thai typeface, simplify its menus, and make the Home reading order agree with navigation. Preserve all existing Home content and actions, the compact header, bilingual behavior, mascot game, and contact flow.

The owner confirmed that the limit means **up to four Home groups, plus N'Munjai and Contact Us**. It does not mean four navigation links total. The proposed result is six links, down from seven. Contact Us remains last. The owner approved this batch and authorized the preserved Native execution method.

The supplied file is actually named `munmun_logo.ai`, at `D:\Mimi\3rd year\(SHE)EO\Website\munmun_logo.ai`. Treat `mumum_logo.ai` in the request as a filename typo, not a second asset. Local inspection found one PDF-compatible A4 page, containing a cream circular badge with green/pink stacked lettering, with transparent surrounding artboard space. Use the supplied art unchanged; its embedded artwork colors take precedence over recoloring the logo to CSS theme tokens.

## 1. Navigation and Home reading flow

Recommended menu, left to right:

| Order | English / Thai | Destination | Existing Home content in this group, in reading order |
| --- | --- | --- | --- |
| 1 | Home / หน้าแรก | `/#home` | Hero → everyday problem → Meet MUNMUN |
| 2 | Why MUNMUN / ทำไมต้อง MUNMUN | `/#why-freshher` | Benefits / thoughtfully simple |
| 3 | How It Works / วิธีใช้ | `/#how-it-works` | Press–Brush–Go steps → everyday moments |
| 4 | Our Story / เรื่องราวของเรา | `/#our-story` | Brand story → development/launch invitation and waitlist |
| 5 | N'Munjai / existing translated label | `/nmunjai/` | Separate mascot page |
| 6 | Contact Us / existing translated label | `/contact/` | Separate contact page |

Only the first four represent Home groups. Do not insert mascot/contact content into Home to simulate section destinations. The logo links to `/` from every page.

Move the existing benefits section before the usage section. The complete Home section sequence becomes `home`, `problem`, `meet-freshher`, `why-freshher`, `how-it-works`, `everyday-moments`, `our-story`, `coming-soon`. Correct the visible section numbers to 01–08 in that order. Keep native semantic sections; no redundant wrapper headings or new marketing copy are needed.

Remove only the Coming Soon **menu item** from the shared menu definition, hence from every header/footer. Preserve its section, signup button, development note, translation strings, and existing story-to-launch link. The `#coming-soon` anchor remains a valid direct bookmark. Preserve every existing anchor ID, all ten Home image slots, all narrative paragraphs/cards/quotes, the exact bilingual Home headline, and all configured destinations. The menu's Home link continues to have the current-page treatment on Home; this batch adds no scroll-tracking subsystem.

Alternative considered: put all product information under one Explore MUNMUN link and keep only four links total. The owner chose up to four Home groups plus the two separate pages, so the more explicit six-link structure is preferred. A dropdown hierarchy adds complexity without helping this small site and is excluded.

## 2. Product logo and website icons

- Export the PDF-compatible Illustrator source through a local PDF rasterizer; do not rename the `.ai` extension to `.png`, redraw/generate the logo, or use a screenshot from Illustrator.
- Rasterize at sufficient resolution, find the nontransparent artwork bounds, crop the unused A4 area, retain transparent corners outside the original cream circle, and preserve the full circle and lettering. Never remove cream pixels as a background-removal shortcut.
- Produce a 1024×1024 RGBA `assets/images/brand/munmun-logo.png`, and derive square `favicon-16.png`, `favicon-32.png`, and `apple-touch-icon.png` (180×180) from that same master. Fit the cropped artwork inside the centered 984×984px area of the master, leaving 20px transparent safety padding on each side rather than clipping antialiased edges. These are exports of the full supplied badge, not an invented monogram or recolored variant.
- Replace the old text/dot logo in all three headers and footers. Header image: 44×44 CSS px, preserving the 56px compact / 64px wide header content heights; footer image: 96×96 CSS px. Keep linked branding at least 44×44px and give it a translated Home accessible name. Logo text alternative is `MUNMUN`.
- Replace decorative `.mini-wordmark` and `.asset-signature` branding with the same supplied PNG. Decorative uses have empty alt and retain adjacent section labels/numbers; do not replace the product name inside headings, sentences, copyright, or metadata with images. Keep all image placeholders until their separate artwork work is complete.
- Add explicit PNG favicon links and the Apple touch icon to all three HTML heads using root-relative `/assets/images/brand/...` URLs, replacing `href="data:,"`. Do not add a PWA, service worker, or app manifest.
- Record the source path, source SHA-256, crop/export procedure, output dimensions, and conversion tool in `docs/assets/brand-assets.md`. Keep the original AI untouched and outside the deployed payload. The committed PNGs are sufficient for hosting; Illustrator/Python is not a website runtime dependency.

Local inspection proved the source can be parsed and rendered by bundled PDFium. Planning used a temporary inspection rendering; implementation subsequently installed the PNG exports described above. Review icon readability at actual 16/32px. If the full badge proves too small to identify clearly, report the result for an owner-approved simplified source; do not silently redesign it.

## 3. Thai typography

Source: `D:\Mimi\3rd year\(SHE)EO\Website\TH Font`, with Regular, Bold, and Italic subdirectories. Each contains the corresponding `.ttf` and a `readme.html`. Embedded family names were inspected: ChulaNarak Regular (400 normal), Bold (700 normal), and Italic (400 italic).

Copy the complete supplied directory tree into `assets/fonts/chulanarak/`, retaining filenames, font bytes, and readmes. Register three local `@font-face` declarations with `font-display: swap` and CSS-only `size-adjust: 130%` (actual sample ink measured 13px before adjustment at nominal 16px), and use `"ChulaNarak", Tahoma, sans-serif` for Thai UI through the existing `--font-thai` token. Keep Montserrat for the English UI and EN/TH controls. Thai headings stay weight 400; intentional Thai emphasis uses the supplied 700 face. Do not request a nonexistent bold-italic face or rely on synthetic italics/bold. Do not convert/subset the fonts to WOFF/WOFF2.

Retune Thai size/line-height only where the new font needs it, using screenshots of actual site copy. Check combining marks, vowels above/below letters, headline wrapping, menu labels, radio labels, status messages, and the contact address. Avoid fixed text heights. When the font is slow or missing, Tahoma/sans-serif keeps all content/actions usable. Thai language persistence, switching in either direction, and in-progress mascot selections remain unchanged.

The embedded font notice identifies Thai Electronic Publishing Club copyright, calls the font copyrighted freeware, and sets conditions on redistribution, commercial distribution, and modifications. The supplied readme is generic and provides no useful license grant beyond that notice. Preserve the embedded notice verbatim in the asset record, preserve all supplied files, and record verification of permission for public web hosting as a release prerequisite. This plan makes no legal conclusion from the font's embedding flag. Local preparation is distinct from public deployment; do not substitute another font silently if permission remains unresolved.

## 4. Compact, right-aligned footer menus

Keep the existing brand/community column and social-only three-track grid intact. Its two populated cells remain Instagram and TikTok, with the current destinations, captions, and touch targets.

At widths at least 48rem, use an elastic left track and a right menu track capped at **24rem**. Align the entire menu block with the right inside edge of `.footer-main`. Within it retain two equal columns, a 1.25rem column gap, and row-major DOM order matching the header: Home/Why, How/Story, N'Munjai/Contact Us. Labels stay left-aligned; moving the block right does not mean right-aligning its text. Allow Thai labels to wrap while preserving at least 44px link targets.

Below 48rem, stack the footer sections, left-align the menu block, and use `width: min(100%, 24rem)` with two fluid columns. Do not apply a desktop horizontal offset or fixed narrow column width on phones. Confirm fit at 320px and 768px as well as desktop; tune the gap within the agreed structure if font metrics require it.

## Architecture and files

Continue static HTML/CSS/vanilla ES modules with no framework/backend/runtime dependencies. Extend `assets/js/site-structure.js` with a `homeGroups` definition (id, labelKey, href, ordered sectionIds); derive the Home part of `navigationItems` from it, then append the existing mascot/contact destinations. This records the grouping once and lets a meaningful integration test detect reordered/missing Home sections. Existing renderer consumers still receive `{ id, labelKey, href }` items.

Keep `scripts/lib/site-chrome.mjs` and `scripts/sync-site-chrome.mjs` as the shared header/footer authoring path. Replace logos in the renderer, regenerate all pages, and preserve marker validation, no-JavaScript HTML, and check-mode idempotence. Logo head links and in-page decorations remain ordinary saved HTML; tests cover parity across pages. A small development-only Python export utility makes the supplied AI conversion reproducible.

## Acceptance and implementation boundaries

All eight Home sections and their content remain. Header/footer menus match on all pages, contain exactly four Home groups plus two destinations, have no Coming Soon entry, and lead to sections in actual reading order. Every previous deep link works; launch/signup remains usable. The supplied logo appears in every actual logo placement and the browser icons load from all routes. Both languages retain working menus, copy email, social links, contact actions, and mascot combinations.

Use the previous named phone/tablet/desktop profile matrix in both languages, with 320px reflow, 767/768px and 1199/1200px boundaries, portrait/landscape, and representative 1366/1440/1920px desktops. Record font readiness before visual capture, plus blocked-font and no-JavaScript cases. Check keyboard/focus/resize, reduced motion, 44px controls, no horizontal overflow, logo aspect ratio, Thai diacritics, and sticky-header anchor clearance. Emulated profiles do not establish physical-device, screen-reader, native Safari/Firefox, or actual browser-zoom coverage; record those separately.

Existing ten Home placeholder images and draft mascot artwork remain the same eleven release blockers. Font hosting permission is a separate release prerequisite and must not be hidden behind those existing blockers. No product artwork replacement, new product copy, redesigned logo, additional pages, new contact methods, or publishing is included.
