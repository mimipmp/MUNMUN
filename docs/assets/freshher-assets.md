# FreshHer asset replacement guide

All current image figures are deliberately labeled placeholders. Supply the final photographs/illustrations before replacing them; the current artwork does not represent a finalized product. Keep each `data-asset-slot` unique.

| Slot | CSS ratio/class | Intended subject |
|---|---|---|
| `hero-product` | 4:5 / `asset-product` | Main product view |
| `meet-product` | 4:5 / `asset-product` | Secondary product view |
| `step-press` | 1:1 / `asset-step` | A person pressing once |
| `step-brush` | 1:1 / `asset-step` | Brushing the area to refresh |
| `step-go` | 1:1 / `asset-step` | Continuing with the day |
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

The text FreshHer wordmark appears in both header and footer. Replace each `.wordmark` contents with the supplied logo, retaining the `href="#home"` and accessible FreshHer name. A meaningful logo image can use `alt="FreshHer"`; reserve its intrinsic dimensions and constrain its header size. Remove the decorative `.wordmark-dot` if the final logo includes its own punctuation. A logo is additional to the ten required section slots.

Update the three color tokens and `--font-body` in `assets/css/tokens.css`. Put supplied, licensed fonts in `assets/fonts/`, declare local `@font-face` with `font-display: swap`, and preserve system fallbacks. Verify that the font covers Thai and renders Thai marks without clipping. Do not download or select a replacement font until branding is decided.

Set the matching `meta[name="theme-color"]` in `index.html`, replace the temporary favicon, and rerun contrast/readability checks after changing the palette. Review the hero/header and both languages after any logo or font change. Domain/canonical/Open Graph metadata waits for a chosen domain and approved share image.
