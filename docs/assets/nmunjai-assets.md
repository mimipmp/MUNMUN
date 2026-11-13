# N'Munjai artwork handoff

## Update: 13 November long hair

The owner supplied a redrawn long hair as `Munjaibrown.png` (2048×2048 RGBA, fill #302319, lines #211a14). It is copied byte-for-byte to `hair/long-hair-brown.png`. The new shape curls the ends inward instead of cutting them straight. Its brown is darker than the brown used by the other styles (#3d2d20) and the swatch (#3e2d21).

The other four colors were not supplied. They are derived from the brown file by recoloring only. Each pixel's position on the source fill→line ramp is mapped onto the fill/line pair already used by the supplied set: black #000000/#211a14 (as in `bob-black.png`), light brown #90633d/#69492e, blond #fffcd9/#d3c699 and red #801f17/#4d130e. Alpha, shape and canvas registration are unchanged. The thumbnail crop height is now 911 to fit the new alpha bounds with the same 20px margin.

The five `hair-long-*.png` hashes in `nmunjai-supplied-assets.json` and `nmunjai-source-renames.json` now describe these deployed files. The earlier long-hair copies in the external `nmunjai_element` folder are superseded and no longer match.

## Current: 2 November outfits with hands and source naming

The four revised 2048×2048 PNGs replace the active mint/purple dress and pink/blue daisy shirt images without changing their pixels or canvas registration. Their previous filenames were `Dressori.png`, `Dresspurple.png`, `Untitled_Artwork 2.png`, and `Blueshirt.png`. All four now include the supplied hands. The temporary arms were removed from `body-support.svg`; it contains only the existing neck and legs.

The revised daisy shirt images omit the shorts that were in the previous tee-and-shorts artwork. Two small companion SVGs retain the previous shorts shape and colors (#575d69 charcoal with the pink tee, #354872 navy with the blue tee). They are automatic parts of those outfit variants, rendered below the supplied shirt. Dresses have no shorts layer. The updated order is neck/legs → shoes → optional shorts → outfit with hands → head → hair → accessory. All layers retain (-259,-220,1280,1280) placement on the 794×776 stage. The daisy thumbnail crop fits the supplied shirt and hands; it contains no head or whole character.

All 30 files in the supplied `nmunjai_element` folder were renamed in place using lowercase descriptive names and hyphens, with category first: `hair-bob-black.png`, `hair-braids-blonde.png`, `hair-long-light-brown.png`, `hair-double-buns-red.png`, `outfit-original-dress-mint.png`, `outfit-daisy-shirt-blue.png`, `shoes-flats-pink.png`, `accessory-daisy-clips-blue.png`, `accessory-teddy-brown.png`, and `character-head.png`. No files were deleted or overwritten during renaming. Every file's hash was checked before and after the rename.

`nmunjai-source-renames.json` records all 30 previous names, new names, and SHA-256 hashes. `nmunjai-supplied-assets.json` maps the new source names to deployed filenames and current hashes. Only the four outfit hashes changed from the October set; the other 26 deployed PNGs are unchanged. Runtime asset URLs and existing option IDs remain stable. The external source folder is not a Git repository, so its filename changes are documented in the committed rename record; the revised deployed images are committed in the website repository.

The static default portrait was regenerated from the same compositor as PNG/JPG downloads. The default choices, 640 combinations, 1588×1552 output, and style-then-color flow remain unchanged. The neck/legs and companion shorts remain draft supporting artwork.

## Historical: 29 October supplied element set

This section supersedes the historical contracts below. The owner supplied 30 transparent 2048×2048 PNGs in `D:/Mimi/3rd year/(SHE)EO/Website/nmunjai_element`. All are copied without raster edits. `nmunjai-supplied-assets.json` maps every source filename to its deployed path and SHA-256. The source typo `Linghair_brown.png` maps to `hair/long-hair-brown.png`; `Muay` is labeled Double buns. The existing 15 hair copies were already byte-identical and remain unchanged.

The catalog uses four hair styles × five supplied colors; Original dress in mint/purple; Daisy tee & shorts in pink/blue; Flats in pink/brown; and None/Bow/Daisy clips/Teddy. Accessories are mutually exclusive and each exposes its single supplied color. This gives 640 complete combinations with independently selected shoes. Thumbnails crop only the element's transparent canvas, never show the whole character, and all source images remain intact.

Every supplied layer shares the full-canvas rectangle **(-259,-220,1280,1280)** on the retained 794×776 stage. The uniform scale preserves the source aspect ratio and registration. Order: supporting body → shoes → outfit → supplied head → hair → accessory. The complete art fits within the export including Teddy. Preview and export use the same layer descriptors.

`Head_Munjai.png` contains only the head; no body was supplied. `body-support.svg` is a temporary, code-native layer containing a hidden neck, simple arms, and legs in the supplied head's sampled skin tone (#f3d0bc). It adds no face, hair, garment, or shoes. The previous generated `base.png` and temporary SVG outfits/accessories are retained as historical assets but are no longer referenced by the active catalog. Final approval of the complete composition remains outstanding, so `artworkStatus` stays `draft`.

The default now uses the supplied black bob, original mint dress with pink sleeves and cream collar, pink shoes, and no accessory. `default-look.png` is composed by the application's download renderer at 1588×1552; regenerate with `node scripts/render-nmunjai-default.mjs` using development-only Playwright and Edge. PNG is transparent; JPG remains cream (#fff5d0) at quality 0.92. The original root reference and `draft-reference.png` remain unchanged.

## Historical implementation before the supplied element set

The original `nongmunjai.png` is unchanged. `assets/images/nmunjai/draft-reference.png` is a byte-for-byte deployed copy. The dressing stage uses a derived base so original hair and clothing cannot show through replacements.

The base was edited with the built-in imagegen tool using the supplied illustration as the edit target: preserve the frontal face, huge glossy eyes, blush, skin, pose, and shoes; remove hair and reconstruct a bald head; replace original clothes with a cream underdress; transparent background, no props/text. Prompt and output are recorded in the implementation conversation. Output source: `exec-9e1bbd7e-c855-4c7b-99b2-eb04dd07cd0d.png`. This generated image is a temporary interpretation, not final approved character art.

Hair, shirts, and accessories are hand-authored SVG prototype art. Their shared logical canvas is 794×776, with transparent margins and fixed pose registration. The raster base is stretched to that same logical stage; its intrinsic square canvas is preserved without destructive raster editing. Layer order is hair back → body → shirt → hair front → accessory. Do not independently crop any layer.

The catalog is `assets/js/nmunjai/catalog.js`. Asset paths are website-root-relative strings without a leading slash; the renderer adds the slash. IDs and translated label keys are separate from asset filenames. Final transparent PNGs can replace SVG entries by changing catalog paths. Supply both front/back hair layers (a transparent empty back layer is allowed), the base, three shirts and optional accessories in the same pose/registration. A changed pose requires updating the coordinated set.

Keep `artworkStatus: 'draft'` until the owner approves final art. Review all 27 combinations at full size and mobile size after replacing assets; check face visibility, seam coverage, neckline, side hair, hands, and shoes. The release checker lists draft art separately from existing homepage placeholders.

## 26 October customization revision

Owner supplied 15 transparent 2048×2048 hair PNGs in `D:/Mimi/3rd year/(SHE)EO/Website/nmunjai_element`. Deployed copies preserve their bytes; `nmunjai-hair-sha256.json` pins SHA-256 values. Bob `<Color>_munjai.png`, braids `Braids_<color>.png`, double buns `Muay_<color>.png`. No recoloring or replacement hair was generated.

The 794×776 logical stage is retained. Hair full-canvas rectangles: bob (-162,-160,1100,1100); braids (-235,-260,1210,1210); double buns (-238,-288,1260,1260). Thumbnail crops: bob (566,371,947,774); braids (652,499,818,772); double buns (644,517,785,466). All five colors share each style’s rectangle. Optional separate back layers are unnecessary for this supplied art.

Nine garments and six accessories are self-contained, hand-authored temporary SVGs. All use full-stage placement. Garments: pink/mint/cream gingham, collared dress, pinafore. Accessories: pink/mint/cream bow and headband, plus layerless None. Existing generated base is reused without raster editing; fitting shows all three styles cover its scalp while preserving the face. The default is black bob, pink gingham with doll sleeves/lace, no accessory.

`default-look.png` is the 1588×1552 transparent canvas composition of the same body/garment/hair rectangles used in the editor. Original `nongmunjai.png` and `draft-reference.png` remain unchanged as source history. Catalog remains draft; the old art contract above is historical and is superseded by these style/color variants and placement rectangles.
