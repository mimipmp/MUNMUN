# MUNMUN comb model provenance and preparation

The supplied native assembly is the placement authority. The owner confirmed FH05 is retired and no additional files are available. Its saved Default configuration contains exactly five visible, unsuppressed components: FH01, FH02, FH03, FH04, FH06. All five were decoded and placed; none were missing. Standalone FH07.stl is not referenced by this assembly and is preserved in the source folder without inventing its placement.

Source hashes and byte lengths are recorded in comb-source-hashes.json. Originals remain outside the deployment payload and were never edited or uploaded. Cached assembly XML contains historical author paths; it stays in ignored authoring scratch and is not embedded in the GLB.

## Offline extraction

Reader: [XRTC5/sldprt-export](https://github.com/XRTC5/sldprt-export), MIT, revision 7a4bc7b9b4cf41bea6d561beb2993b287609fa7b. This reader recovers saved display meshes and rigid component transforms, validates its compressed block checksums, and runs locally. It is not needed by the website.

1. Obtain that reader revision in an authoring-only directory.
2. Run Python 3.12: scripts/extract-comb-model.py --reader-dir <reader-checkout> --source-dir <Prototype-folder> --output <scratch>/assembly-meshes.json.
3. Run Node: scripts/prepare-comb-model.mjs <scratch>/assembly-meshes.json.
4. Run: node scripts/check-comb-model.mjs.

The extractor refuses an incomplete assembly report. It preserves repeated components if present; this assembly has one instance of each source part. Source units are millimetres. The preparation script centers and normalizes the whole saved assembly to height 1, preserving each source triangle and its world placement; no source shape is approximated, decimated, or replaced. Mesh-local positions are normalized beneath identity animation groups. Shading normals split at 30-degree creases; this duplicates vertices at hard edges without changing any triangle surface.

The final self-contained GLB is 2,405,848 bytes and 97,236 triangles (limits: 5 MiB / 100,000). No external textures, decoder, scripts, source paths, or proprietary animation extensions are included. Source placements and bounds are recorded in comb-model-metrics.json. Simple reference-inspired ivory/slate/gray materials are assigned for presentation; these are not manufacturing material specifications.

## Animation and visual evidence

assembly.json records five independent offsets in normalized model coordinates. They separate the existing layers along depth and move the small top component to the side; assembled progress always restores the original saved position exactly.

Initial authoring screenshots at output/playwright/home-3d-comb/asset-assembled.png, asset-rear.png, and asset-exploded.png show the recovered shape matching the supplied comb.jpg: body silhouette, rows of bristles, handle opening, and slider. The temporary fixed authoring camera is not the final all-pose camera fit. Final viewer screenshots and framing checks belong to the implementation QA.

The fallback assembled-reference.jpg is an unchanged copy of comb.jpg (373 x 714); its hash matches the supplied source.
