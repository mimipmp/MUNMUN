# N'Munjai artwork handoff

The original `nongmunjai.png` is unchanged. `assets/images/nmunjai/draft-reference.png` is a byte-for-byte deployed copy. The dressing stage uses a derived base so original hair and clothing cannot show through replacements.

The base was edited with the built-in imagegen tool using the supplied illustration as the edit target: preserve the frontal face, huge glossy eyes, blush, skin, pose, and shoes; remove hair and reconstruct a bald head; replace original clothes with a cream underdress; transparent background, no props/text. Prompt and output are recorded in the implementation conversation. Output source: `exec-9e1bbd7e-c855-4c7b-99b2-eb04dd07cd0d.png`. This generated image is a temporary interpretation, not final approved character art.

Hair, shirts, and accessories are hand-authored SVG prototype art. Their shared logical canvas is 794×776, with transparent margins and fixed pose registration. The raster base is stretched to that same logical stage; its intrinsic square canvas is preserved without destructive raster editing. Layer order is hair back → body → shirt → hair front → accessory. Do not independently crop any layer.

The catalog is `assets/js/nmunjai/catalog.js`. Asset paths are website-root-relative strings without a leading slash; the renderer adds the slash. IDs and translated label keys are separate from asset filenames. Final transparent PNGs can replace SVG entries by changing catalog paths. Supply both front/back hair layers (a transparent empty back layer is allowed), the base, three shirts and optional accessories in the same pose/registration. A changed pose requires updating the coordinated set.

Keep `artworkStatus: 'draft'` until the owner approves final art. Review all 27 combinations at full size and mobile size after replacing assets; check face visibility, seam coverage, neckline, side hair, hands, and shoes. The release checker lists draft art separately from existing homepage placeholders.
