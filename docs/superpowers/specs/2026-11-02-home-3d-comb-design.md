# Homepage interactive 3D comb design

Date: 2026-11-02 (Asia/Bangkok)
Status: Approved for Native implementation on 2026-11-02; owner subsequently confirmed FH05 is retired.

## Intent and evidence

Visitors should be able to inspect the real MUNMUN comb from every side and understand its construction through a reversible assembly animation. The owner requested one additional homepage section: 360-degree rotation, disassembly when scrolling upward, and assembly when scrolling downward. The owner subsequently required the complete MUNMUN rename across the website and codebase as the very first implementation step. The owner approved Native implementation on 2026-11-02.

The current checkout is a buildless HTML/CSS/vanilla-JavaScript site. Home has nine sections, English/Thai translation hooks, independently initialized features, four navigation groups, and local static assets. Reference commit inspected: `81c8e6b`. No repository AGENTS.md instructions were found in the inspected ancestor paths.

Supplied sources remain at `D:\Mimi\3rd year\(SHE)EO\Website\Prototype\`: FH01.SLDPRT through FH06.SLDPRT and FH07.stl. The reference is `D:\Mimi\3rd year\(SHE)EO\Website\comb.jpg` (373 x 714). FH07 is a binary STL containing 588 triangles; this verifies its container length, not its assembled location or visual role. The six SolidWorks files have not been opened or tessellated. No assembly was supplied in that folder. The owner confirmed they can provide an assembly or aligned export.

## Proposed approach and alternatives

Recommend a self-hosted Three.js viewer loading one GLB with independently movable part groups. This fits the current static site and permits exact control of rotation, animation, fallbacks, and EN/TH copy.

Alternatives considered: a hosted 3D embed reduces initial viewer work but introduces external loading and service-specific scroll integration; a rendered frame sequence simplifies rendering but limits arbitrary rotation. Neither is as well matched to both requested interactions.

## Required first step: complete the MUNMUN rename

Complete the MUNMUN rename across the website and codebase before model preparation. Use `munmun.language`, `munmun:languagechange`, `meet-munmun`, and `why-munmun` as the canonical identifiers. Include all project-owned visible English/Thai copy, metadata, code/comments, anchors/selectors, storage/event names, fixtures, temporary-file prefixes, scripts, documentation content, and filenames. Update every event listener with its producer and regenerate saved shared markup from the renamed registry.

Rename the five legacy-named Markdown files to `docs/assets/munmun-assets.md`, `docs/qa/munmun-parts-1-to-5.md`, `docs/qa/munmun-prelaunch.md`, `docs/superpowers/plans/2026-10-05-munmun-prelaunch.md`, and `docs/superpowers/specs/2026-10-05-munmun-prelaunch-design.md`; repair all references. Preserve Git history, supplied binary artwork/models/fonts, and third-party license notices. Historical records use current branding; obsolete historical filesystem paths are explicitly omitted rather than falsified.

Do not retain old branded aliases or hide old strings through encoding. Visitors whose saved preference exists only under the previous storage key start in English until their next explicit language choice. Replace the branded Meet/Why fragments with the new canonical fragments; retain all other fragment IDs. Preserve the six menu roles while updating their branded destinations. This supersedes the previous draft requirement to preserve every historical fragment and menu URL.

Acceptance requires zero case-insensitive previous-brand matches in current project-owned text/filenames, working renamed documentation links, canonical EN/TH storage/event behavior, all-page navigation, and the ordinary nine-section homepage before the 3D addition. Derive the forbidden token from the historical baseline during tests rather than leaving that token in the audit test itself. The rename runs independently of waiting for the assembly export.

## Placement and presentation

Add `#inside-munmun` immediately after `#meet-munmun` and before `#why-munmun`. Include it in the existing Home navigation group without adding a seventh menu link. Keep the ten existing image slots and all fragment IDs that do not contain the previous brand. The new section is numbered 04; subsequent section numbers become 05 through 10. Preserve the existing section bodies apart from the approved rename, and use the post-rename menu destinations.

Use the existing cream `#fff5d0`, mint `#92b7a1`, pink `#f490b1`, ink `#294337`, Montserrat, and ChulaNarak tokens. On wide screens show concise copy beside a large model stage; below 1024px stack copy above the stage. Use the supplied model's appearances where available and the reference image for comparison; do not infer manufacturing functions from file names.

Proposed English copy: heading “Explore MUNMUN in 3D”; body “Take a closer look at how the parts come together.” Instructions: “Drag to rotate. Scroll down to assemble; scroll up to separate.” Controls: “Load 3D view”, “Rotate left”, “Rotate right”, “Reset view”, and range label “Assembly”. Provide matching Thai translations through `content.js` before delivery. Avoid unsupported claims about the internal mechanism.

## Interaction contract

- Assembly progress `p` is 0 for fully separated parts and 1 for fully assembled parts. Scrolling down increases `p`; scrolling up decreases it. Use absolute section position, not accumulated wheel deltas, so reversal, restored scroll, touch, keyboard scrolling, and fragment navigation agree.
- In enhanced motion mode the section has a sticky presentation wrapper containing copy, model stage, and controls below the actual measured header. The outer section has no block padding; spacing belongs inside this wrapper. Its total enhanced height is the wrapper's measured height plus scroll travel of one viewport height, at least 480 CSS pixels. The top endpoint is exploded and the bottom endpoint assembled. Entering from below starts assembled. The pre-loading reference image is assembled; it is a loading/fallback image, not an animation endpoint. If copy, stage, and controls cannot fit below the header at a small viewport height or zoom level, use the ordinary-height manual inspection mode described for reduced motion. When space is available again, restore scroll-derived progress unless reduced motion remains enabled.
- With section top in viewport coordinates `top`, measured sticky header height `header`, section height `height`, and sticky stage height `stage`, compute `p = clamp((header - top) / (height - stage), 0, 1)`. A nonpositive travel returns 1. Apply smoothstep `p*p*(3-2*p)` to the position interpolation, without a time-based loop or scroll inertia.
- Cache each group's assembled translation once. At progress `p`, apply `assembledPosition + explodedOffset * (1 - smoothstep(p))`. Rotation and scale stay at their authored values. Repeated updates must not accumulate translation error. Offsets are expressed in the shared parent coordinate system.
- Unlimited horizontal orbit gives full 360-degree inspection. Vertical orbit is limited to -80 through +80 degrees to prevent flipping. Initial view is yaw 35 degrees, pitch 15 degrees. Reset restores these angles and changes neither scroll nor assembly progress. There is no automatic spinning.
- Mouse left-drag rotates. Wheel and trackpad scrolling always scroll the document; no wheel zoom or panning is added. Touch horizontal drag rotates; vertical drag scrolls. Set `touch-action: pan-y pinch-zoom`, classify a touch gesture only after 8 CSS pixels, and claim horizontal gestures only when `abs(dx) > abs(dy)`. Release on pointer cancellation. Native two-finger browser zoom remains available.
- Provide normal keyboard-focusable Rotate left/right buttons, each changing yaw by 15 degrees. Pointer dragging is not the only way to inspect the model. Keep controls at least 44 x 44 CSS pixels.
- Provide a native 0–100 Assembly range control. Changing it sets a manual pose without moving the page. In normal motion mode, the next actual document scroll resumes the position-derived pose; changing language does not. In reduced-motion mode, the assembled pose is the default and only explicit range changes alter assembly. There is no continuous live announcement of scroll progress.

## Model handoff and preparation

First obtain the owner's assembly with referenced parts, or preferably an assembled GLB with separate components. STEP containing the assembly is an acceptable intermediate if a compatible CAD tessellator is available. A flattened single mesh cannot support this design. If GLB export is available in the owner's SolidWorks installation, export geometry and appearances without relying on proprietary exploded-view animation playback. The site authors its own animation.

If the exporter cannot make GLB, use a CAD-capable tool to tessellate the aligned assembly, then a mesh authoring tool to preserve components and produce GLB. Do not assume Blender or FreeCAD can directly import the supplied SLDPRT files. Exact CAD software/version and conversion settings must be recorded once the owner supplies the export. Do not upload sources to an online converter without separate authorization.

Final asset contract:

- `/assets/models/comb/munmun-comb-v1.glb`, a self-contained glTF 2.0 GLB, no external resources or required compression decoders.
- Five direct child groups `FH01`, `FH02`, `FH03`, `FH04`, `FH06` under one common assembly parent, each with nonempty mesh descendants. Preserve every instance/body belonging to a source within its group. If the supplied assembly reveals extra source components, reconcile the inventory before adopting this five-group contract; do not drop geometry to satisfy it.
- Preserve relative assembled placement, local child geometry, and appearances. During authoring, normalize and center the assembly to height 1 scene unit, Y up, and bristle face toward +Z. Bake that shared normalization into the five top-level groups' base transforms under an identity common assembly parent; preserve mesh-local geometry through child/group transforms. Keep original physical units recorded in the source record. Manifest offsets use this same normalized parent coordinate system. The web renderer must not apply another normalization scale.
- `/assets/models/comb/assembly.json` has `schemaVersion: 1`, `modelUrl`, and `parts: [{id, nodeName, explodedOffset: [x,y,z]}]`. IDs and node names are FH01, FH02, FH03, FH04, and FH06; offsets are finite numbers, at least one is nonzero. Determine actual offsets from the converted geometry and review the fully separated pose; numeric offsets cannot be responsibly specified from the photograph alone.
- Target GLB size at most 5 MiB and total visible triangles at most 100,000. Preserve the bristle silhouette, openings, and separate groups when simplifying. If these budgets cannot be achieved with acceptable fidelity, stop the asset task and present measured alternatives instead of silently flattening or omitting parts.
- Copy the supplied `comb.jpg` unchanged to `/assets/images/comb/assembled-reference.jpg` with recorded SHA-256. Preserve all originals outside the deployment payload.

The assembly export and visually checked offsets are prerequisites for completing the live viewer. Static section and interaction logic can be developed while waiting for the asset. A fabricated substitute is not an acceptable final model.

## Runtime, fallback, and lifecycle

Keep HTML, CSS, and vanilla modules. Vendor Three.js 0.180.0 from its r180 release with MIT license: `build/three.module.js`, `build/three.core.js`, `examples/jsm/loaders/GLTFLoader.js`, and `examples/jsm/utils/BufferGeometryUtils.js`. Use one homepage import map for `three`; the loader's utility import remains relative. Record upstream URLs and hashes. Use a small custom yaw/pitch input adapter instead of default orbit controls that also consume wheel/touch gestures. No React, GSAP, backend, CDN, decoder, or deployment build is required.

Initialize a lightweight section controller independently from existing features. Import the renderer and its vendor modules only when the section is within 300px of the viewport, or when the visitor focuses its controls. After attaching its handler, reveal a “Load 3D view” button while idle; it provides an explicit loading path even without IntersectionObserver. Hide this button once loading begins. Fetch the GLB and manifest once per initialization attempt. Show the reference image until the first successful 3D frame; hide loading text after failure and offer an explicit Retry action with fresh initialization.

Only enable sticky scroll travel after successful rendering. Exclude this section's sticky container from the existing generic fade/translate reveal because transformed ancestors can interfere with sticky positioning. Before enhancement and on failure, keep an ordinary-height readable section with the reference image. WebGL2 unavailable, invalid manifest, missing group, malformed/404 model, and vendor-module failure all preserve this fallback and the surrounding homepage.

Use a perspective camera fitted to a bounding sphere covering every part at both animation endpoints, allowing 360-degree orbit without clipping the exploded pose. Use simple local lights and existing materials; no remote HDR or texture request. Cap pixel ratio at 1.5. Render on input, scroll, resize, model load, and visibility return, coalesced into at most one requestAnimationFrame. No perpetual idle loop. Pause offscreen and while the document is hidden; remeasure absolute progress on return. Resize changes camera framing without discarding yaw/pitch or manual pose.

On reduced motion, retain 3D rotation and the range control, disable sticky travel and all scroll-driven assembly, and start assembled. A runtime preference change to reduced motion switches to assembled without a tween; switching back resumes measured scroll progress. Language changes update labels/status only and preserve the model, camera, progress, and focus.

Context loss restores the image and removes enhanced travel; Retry builds a fresh viewer. Disposal cancels animation frames, observers, listeners, pending work, and renderer resources, including geometry, materials, textures, and owned image bitmaps. Late async results after disposal must be ignored and freed.

## Acceptance and verification

Automated checks must prove reversed scrolling returns exact base transforms, initial/restored midpoint scroll is honored, manual assembly and reduced motion behave as above, and camera rotation never changes assembly. Browser checks must exercise desktop dragging, horizontal touch rotation, vertical touch scrolling, wheel scrolling over the canvas, keyboard controls, EN/TH switching during a partial pose, failed/late loads, resize, hidden/offscreen suspension, and context loss/retry.

Check 320, 390, 768, and 1440 CSS-pixel widths, 200% zoom, JavaScript disabled, reduced motion, and both languages. Capture front/reference angle, rear, exploded, and half-assembled views. Native iOS Safari and Android touch behavior requires a real-device check; browser emulation alone is not certification. Confirm no additional 3D requests above the lazy-loading boundary and no animation-frame rendering while idle/offscreen.

First verify the complete rename checkpoint before introducing the viewer. Run the existing Node tests, content check, both markup sync checks, and the targeted browser checks. Extend release checking for required model/manifest/reference assets. The documented existing 11 release issues (ten image placeholders and the draft mascot body) are outside this feature; report the actual baseline rather than claiming publication readiness.

## Technical references

- [Three.js r180 package/version and exports](https://github.com/mrdoob/three.js/blob/r180/package.json).
- [GLTFLoader source and its imports](https://github.com/mrdoob/three.js/blob/r180/examples/jsm/loaders/GLTFLoader.js).
- [WebGLRenderer requirements](https://threejs.org/docs/pages/WebGLRenderer.html).
- [SolidWorks Extended Reality export](https://help.solidworks.com/2024/english/SolidWorks/sldworks/t_export_using_extended_reality.htm) documents GLB/glTF export; availability must be checked in the owner's installation, and its advanced animation features must not be assumed portable.
- [MDN touch-action](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action) explains browser handling of vertical panning, pinch zoom, and pointer cancellation.

## Verified source inventory update

The owner confirmed FH05 is retired and no further exports are available. Offline decoding of Assem1.SLDASM recovered its complete saved configuration: five visible positioned components, FH01/FH02/FH03/FH04/FH06, totaling 97,236 triangles. Use that native assembly inventory and its cached display meshes, preserving placements. FH07.stl is a separate supplied source absent from this assembly; preserve it externally without inventing its placement. Native SLDPRT/STL sources remain unchanged. The original seven-group expectation is superseded by this verified five-group contract. The offline reader is an authoring tool only; the deployed page still loads GLB and self-hosted Three.js.

## Restoration correction from final review

A restored pixel offset may lie beyond the collapsed fallback section, preventing its lazy observer from seeing it. Preserve the last enhanced height and page-hide scroll offset in the namespaced munmunComb field of the current browser history entry, retaining other state. On reload/back-forward only, reserve that previous height before lazy observation and restore the saved offset. Remove the temporary reservation after the first successful frame or on failure/disposal; fresh visits retain ordinary fallback height. History unavailability must not break normal initialization. Update height metadata only when geometry changes, not on every scroll frame; save the offset on pagehide.
