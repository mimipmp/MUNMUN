# MUNMUN asset replacement guide

Seven figures now use the owner's selected Pexels photographs. The main/secondary product views and Press remain deliberately labeled placeholders, reserved for real MUNMUN photos. Keep each `data-asset-slot` unique.

## Selected homepage photographs — 3 November 2026

Installed selections from the review board: commuting A, classes A, presentation A, friends B, Fresh A, Comb A, and brand story B. `homepage-photo-sources.json` records every selection, Pexels ID, photographer, original page, public download URL, license link, source/deployed hashes, and exact deployed dimensions. Local WebPs and a deployable credit record are in `assets/images/home/`. All seven files together are 676,650 bytes (about 661 KiB).

Edits are limited to EXIF orientation normalization, proportional resizing within 1600×1600, and WebP encoding (quality 82, method 6). Source downloads are archived under ignored `output/playwright/homepage-photos/2026-11-03/sources/`. Images are not hotlinked and no generative editing was used. CSS applies the reviewed crop within the existing square/4:3 figure ratios. The ordinary brushing photo is marked as illustrative; the collaboration photo shows anonymous hands and is not presented as the actual MUNMUN team. Alt text describes visible content in English and Thai.

The [Pexels license](https://www.pexels.com/license/) was rechecked on 3 November 2026 and allows free website use and modifications with optional attribution; it prohibits implying endorsement by depicted people or brands. Preserve `PHOTO-CREDITS.txt` with the deployed image directory. Final local paths are in the source manifest; repeat simple processing with Pillow using `ImageOps.exif_transpose`, `convert('RGB')`, `thumbnail((1600,1600), Image.Resampling.LANCZOS)`, then `save(..., 'WEBP', quality=82, method=6)`.

| Slot | CSS ratio/class | Intended subject |
|---|---|---|
| `hero-product` | 4:5 / `asset-product` | Main product view |
| `meet-product` | 4:5 / `asset-product` | Secondary product view |
| `step-press` | 1:1 / `asset-step` | A person pressing once |
| `step-brush` | 1:1 / `asset-step` | Combing the area to refresh |
| `step-go` | 1:1 / `asset-step` | Enjoying the refreshed moment |
| `moment-commute` | 4:3 / `asset-lifestyle` | After commuting |
| `moment-classes` | 4:3 / `asset-lifestyle` | Between classes |
| `moment-presentation` | 4:3 / `asset-lifestyle` | Before a presentation |
| `moment-friends` | 4:3 / `asset-lifestyle` | Before meeting friends |
| `story-team` | 4:3 / `asset-story` | Supplied image relevant to the actual brand story |

## Replace a figure

1. Put optimized, owner-supplied local images in `assets/images/`. Prefer WebP/AVIF with a supported fallback when appropriate. As a starting export size, use 1200×1500 for product, 800×800 for steps, and 1200×900 for lifestyle/story; adjust to the actual image and inspect sharpness/file size on target screens.
2. Find the figure by `data-asset-slot` in `index.html`. Change `asset-placeholder` to `asset-media`, preserve its ratio class, and replace **all** its placeholder children with the real image. Remove placeholder SVG, label, number, and signature; don't hide a placeholder label underneath a photo.
3. Set a relative local `src`, English fallback `alt`, a matching `data-i18n-alt` key, and the real intrinsic pixel `width`/`height`. Add the approved image description in both dictionaries in `assets/js/content.js`. Describe what the actual image conveys; never infer mechanisms or claims from the slot name.
4. Use `loading="eager"` and optionally `fetchpriority="high"` on the hero; use `loading="lazy" decoding="async"` for images below the fold. Preserve the figure's CSS ratio even if intrinsic dimensions differ.
5. Run all three checks in README and view both locales at narrow/wide widths. The release checker rejects unreplaced figures, missing alt hooks/dimensions, and missing local files. Check visually that heads, hands, and product details aren't cut off.

Example structure for a supplied product image (replace file, dimensions, and English alt with the real values):

```html
<figure class="asset-media asset-product" data-asset-slot="hero-product">
  <img src="assets/images/hero-product.webp"
       width="1200" height="1500"
       alt="OWNER-APPROVED ENGLISH DESCRIPTION"
       data-i18n-alt="image.heroProduct"
       loading="eager" decoding="async" fetchpriority="high">
</figure>
```

Add `image.heroProduct` to both `translations.en` and `translations.th`; replace the example alt text with actual approved copy before release. This is a documentation example, not an asset or copy supplied for this preview.

`.asset-media` is implemented in `assets/css/site.css`. Product/step images use `object-fit: contain`; lifestyle/story images use `cover`. For a cover photo that needs a different crop, add a selector such as `[data-asset-slot="moment-commute"] img { object-position: 50% 30%; }`, then verify the result. For `<picture>`, keep one `<img>` with the same dimensions/alt hook and check every source file manually; the automated checker verifies the `<img src>` fallback only.

## Logo, fonts, and color

The supplied circular MUNMUN logo is installed in all three headers/footers and decorative brand placements. The shared renderer uses `.brand-link` / `.brand-logo`, with a root Home link `href="/"` and translated accessible name. It displays the 1024px PNG master at 44px in headers and 96px in footers, reserving square dimensions. Edit `scripts/lib/site-chrome.mjs` and regenerate shared chrome rather than editing generated regions. A logo is additional to the ten required product/story slots. See [supplied brand assets](brand-assets.md) for the AI source, export command, icons, hashes and font notice.

The owner selected cream `#fff5d0`, mint `#92b7a1`, and pink `#f490b1` on 12 October 2026. `--color-ink: #294337` provides readable text on these pastel surfaces. Update the tokens in `assets/css/tokens.css` for future palette changes, then recheck contrast.

English uses locally served Montserrat; Thai uses supplied ChulaNarak through `html[lang="th"]`. Local faces are Regular 400 normal, Bold 700 normal and Italic 400 italic, with `font-display: swap` and CSS-only `size-adjust: 130%` for readable design metrics. Font-stack tokens are `--font-english` and `--font-thai`; EN/TH controls retain Montserrat. Preserve Montserrat's OFL notice and the complete original `assets/fonts/chulanarak/` archive/readmes unchanged. `.gitattributes` protects those bytes from line-ending conversion and retains original vendor whitespace. Do not convert/subset ChulaNarak. Its public-hosting permission is a release prerequisite; the [brand asset record](brand-assets.md) preserves the embedded notice. Retain system fallbacks and verify Thai marks after future typography changes.

Keep matching `meta[name="theme-color"]` values on all three pages. Local 16/32px PNG favicons and the 180px touch icon are installed in every page head; preserve their root-relative paths. Rerun contrast/readability checks after changing the palette. Review the hero/header and both languages after any logo or font change. Domain/canonical/Open Graph metadata waits for a chosen domain and approved share image.
