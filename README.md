# MUNMUN pre-launch website

A static ten-section Home page, N'Munjai dress-up page, and Contact Us page in HTML, CSS, and vanilla JavaScript. English is the first-visit default; the top-right EN / TH controls switch the complete page and remember an explicit choice using `munmun.language` in localStorage. If storage is unavailable, switching still works for the current visit. Sections fade upward once as they enter view during normal scrolling, with reduced-motion and script-failure fallbacks.

Parts 1–10 are implemented for local preview, including the owner-selected Instagram and TikTok previews. On 12 October 2026 the owner renamed the brand to MUNMUN and supplied its palette, fonts, and all four destinations. Final marketing images and native-device checks remain pending. The site has no signup backend or deployment build; the 3D comb uses self-hosted Three.js modules; social previews load provider-hosted content in iframes. Signup happens on the owner's external form; localStorage holds only the language preference; browser history stores the comb section height and scroll offset for restoration. The canonical language key is munmun.language and the branded fragments are #meet-munmun / #why-munmun. A preference saved only under the previous key resets to English until the visitor chooses a language again.

## Preview and checks

Use Node.js 24 or later from this folder. No install or build step is required.

```powershell
node scripts/serve.mjs
```

Open `http://127.0.0.1:4173/`. Keep the terminal running; Ctrl+C stops it. Use HTTP rather than double-clicking the HTML file, because browsers restrict ES modules on `file:` URLs. The preview server binds localhost and serves only the page and assets.

```powershell
node --test --test-isolation=none
node scripts/sync-site-chrome.mjs --check
node scripts/sync-home-social.mjs --check
node scripts/check-content.mjs
node scripts/check-release.mjs
```

The equivalent package scripts are `dev`, `test`, `check:content`, and `check:release` if npm is available. Tests use the in-process runner because worker spawning is restricted in this Windows environment. HTTP integration tests need localhost loopback access. The release check currently exits 1 with **4 expected issues**: the two product views and Press image reserved for actual MUNMUN photography, plus the draft mascot supporting body. All four destinations are configured. Unit/content checks may pass while release checks remain blocked.

## Home routine and social previews

How It Works uses **Press. Comb. Fresh.** and matching Thai copy, retaining three cards and the original image slot identifiers. The last Home section, `#social-media`, follows Coming Soon and sits directly before the footer. Instagram is left and TikTok right from **1024px**; smaller widths stack Instagram above TikTok. Native iframe previews load lazily, with direct selected-item and profile links available independently, including without JavaScript. No host-triggered playback is added. Changing EN/TH updates the surrounding text and frame titles without replacing frames.

Selected items live in `assets/js/home-social-config.js`, separate from the account URLs in `site-config.js`:

- Instagram: `https://www.instagram.com/p/Derr4VgsHLP/`.
- TikTok: `https://www.tiktok.com/@sheeo55/video/7699104466183671061` (resolved from the owner's `https://vt.tiktok.com/ZSgCpqYgn/`).

To replace a selection, edit its canonical `permalink` and retain the supplied `sourceUrl` for provenance. Instagram supports public `/p/<id>/` and `/reel/<id>/` links; TikTok needs a full `/@<name>/video/<numeric-id>` link. Resolve a new short link once during authoring. Do not paste arbitrary embed HTML, tokens, or secrets. Then run:

```powershell
node scripts/sync-home-social.mjs
node scripts/sync-home-social.mjs --check
node scripts/check-content.mjs
node scripts/check-release.mjs
```

`sync-home-social.mjs` owns only the `home-social` marker region in Home; header/footer markup remains owned by `sync-site-chrome.mjs`. Run **both generators** after changing an account/profile URL. A null/invalid selection creates an unavailable card, not an empty iframe, and the release check reports the missing selection. Public media availability and embedding permissions require a real browser check; links remain available if a provider cannot show its content.

Optional deterministic browser checks use `node scripts/check-home-social-browser.mjs` with `MUNMUN_PLAYWRIGHT_MODULE` pointing to the same existing Playwright module as whole-site QA below. They intercept providers with test fixtures and do not depend on live availability. Real selected embeds were separately viewed in Edge, and TikTok playback was checked after a user click. See [routine QA](docs/qa/2026-10-26-home-routine.md) and [social preview QA](docs/qa/2026-10-26-home-social.md). With a restrictive hosting CSP, permit frames from `https://www.instagram.com` and `https://www.tiktok.com`; the host page needs no external script source for these previews.

## Selected homepage photographs

Seven homepage photos selected by the owner on 3 November are installed under `assets/images/home/`. They are existing Pexels photos with only simple resizing/compression and CSS crops. The two product views and Press remain reserved for actual product photography. See [photo sources and credits](docs/assets/homepage-photo-sources.json) and [photo QA](docs/qa/2026-11-03-homepage-selected-photos.md). Run `node scripts/check-homepage-photos-browser.mjs` with `MUNMUN_PLAYWRIGHT_MODULE` for focused responsive/alt-text checks.

## Interactive 3D comb

Home includes “Explore MUNMUN in 3D” after Meet MUNMUN. Drag for 360-degree rotation; scroll down to assemble and up to separate. Wheel/trackpad and vertical touch gestures scroll the page; horizontal touch drag rotates. Rotate left/right, Reset view, and the Assembly range support keyboard/manual inspection. Reduced motion and viewports too short for the full presentation use manual assembly, defaulting to assembled.

The section loads near the viewport or on focus/Load 3D view. The supplied image remains available without JavaScript or WebGL2, on failed loading, and after graphics-context loss. Retry reinitializes the viewer. EN/TH changes and resize preserve the camera/manual pose; rendering stops while idle, offscreen, and document-hidden. Reload/back-forward entries reserve their previously enhanced section geometry and restore the saved pixel offset until the viewer is ready, while preserving unrelated history state. The model stage shrinks to at least 160 CSS pixels before using manual layout.

The saved native assembly supplies FH01, FH02, FH03, FH04, FH06 and all their placements: 97,236 triangles in a 2,405,848-byte GLB. FH05 is retired; standalone FH07 is absent from the assembly. Original CAD/STL files were neither modified nor uploaded. See [model provenance](docs/assets/comb-model.md), [source hashes](docs/assets/comb-source-hashes.json), [vendor record](docs/assets/three-vendor.md), and [QA](docs/qa/2026-11-02-home-3d-comb.md).

Replace the component-preserving GLB, assembly.json offsets and provenance records together, preserving the normalized shared-parent coordinate contract. The provenance guide records the offline extractor/preparation commands. Native CAD and authoring tools stay outside the deployment payload.

Run `node scripts/check-comb-model.mjs` and the normal full Node/content/sync/release checks. For browser checks, set `MUNMUN_PLAYWRIGHT_MODULE` to an existing Playwright installation and run `node scripts/check-comb-browser.mjs`; `MUNMUN_BROWSER` selects an installed engine. Chromium touch profiles are not native iOS/Android certification.

Static deployment still copies the three pages and all assets, including models/comb and vendor/three. Serve .glb as model/gltf-binary, .json as application/json, and .js as JavaScript. For restrictive CSP, allow local modules and authorize the exact homepage import map with a script hash or matching nonce. Preserve the Three.js MIT license.

## N'Munjai dressing room

Choose `N'Munjai` in the navigation or open `http://127.0.0.1:4173/nmunjai/` directly. The local preview also accepts `/nmunjai` and `/nmunjai/index.html`. Meet her in the default black bob, original mint dress, and pink shoes, then choose **custom your own n’munjai** to open the dressing room. Hair, Outfit, Shoes, and Accessories show isolated elements with style choices before color swatches. Four hairstyles in five colors, an original dress in mint/purple, a daisy tee with shorts in pink/blue, flats in pink/brown, and Bow/Daisy clips/Teddy/None make **640 combinations**. Each style exposes only the colors in the supplied art. Native radio controls support arrows and Space. Reset restores the default; refresh clears outfit choices. EN/TH switching preserves the current outfit and editor state.

The original root-level `nongmunjai.png` and historical `draft-reference.png` are preserved. All 30 current supplied PNGs retain their source bytes, checked by SHA-256 in `docs/assets/nmunjai-supplied-assets.json`. The game uses the supplied head, 20 hair variants, four revised outfits with hands, two shoes, and three accessories. The temporary body now supplies only a neck and legs. Separate companion shorts preserve the complete daisy outfits because the revised shirts omit shorts. The previous generated face and temporary arms are no longer used. All 30 source images in `D:/Mimi/3rd year/(SHE)EO/Website/nmunjai_element` have descriptive lowercase names; the [rename record](docs/assets/nmunjai-source-renames.json) maps every previous name to its new name and unchanged hash. See [mascot artwork handoff](docs/assets/nmunjai-assets.md) for placement and supporting artwork details. Without JavaScript, visitors still see the complete default character and introduction.

**Download your N’Munjai** offers transparent PNG or cream-background (`#fff5d0`) JPG, both **1588×1552 pixels**. Files are `my-nmunjai.png` and `my-nmunjai.jpg`; JPG quality is 0.92. Downloads contain only the composed character and happen locally, without an account, upload, backend, build step, or runtime dependency. Pending changes and in-flight exports lock download actions; errors preserve the outfit and allow retry.

All three pages are included in content checks. Release checks inspect every color variant, thumbnail, companion layer, and default/body/head image. Keep `artworkStatus` as `draft` until final art is approved. See [current N’Munjai QA](docs/qa/2026-11-02-nmunjai-outfits-with-hands.md) for browser coverage, download evidence, and native mobile limitations. The October QA reports are historical. Regenerate the static default after changing the catalog with `node scripts/render-nmunjai-default.mjs` (Playwright + Edge required for this authoring step).

Optional browser regression checks run with `node scripts/check-nmunjai-browser.mjs` using Playwright and installed Microsoft Edge. If Playwright is provided by an external tool bundle, set `MUNJAI_PLAYWRIGHT_MODULE` to its module directory; the QA document includes this machine's command. These tools are for development only and are excluded from the static deployment payload.

## Add destinations

Edit `assets/js/site-config.js` to maintain the supplied destinations:

| Field | Required value |
|---|---|
| `waitlistUrl` | Supplied Google Form: `https://forms.gle/b1r7oMwq2Vp2qRbp6` |
| `contactEmail` | Supplied contact address: `wearesheeo@gmail.com` |
| `instagramUrl` | Supplied MUNMUN Instagram URL, including the owner's query string |
| `tiktokUrl` | Supplied `sheeo55` TikTok URL, including the owner's query string |

Missing or invalid fields keep their unavailable state without a clickable destination. Both waitlist links and social links open valid HTTPS destinations in a new tab with `noopener noreferrer`. Contact uses `mailto:`. After editing, run `node scripts/sync-site-chrome.mjs` and `node scripts/sync-home-social.mjs` so saved HTML also has the latest contact/profile links without JavaScript, then run their `--check` modes and the other checks. Reload after editing. Never put credentials or secrets in this public configuration file. URL validation checks syntax; manually verify ownership and where each real link leads.

## Contact Us and shared page layout

Open `/contact/` or choose Contact Us, the last item in every header/footer. The preview also serves `/contact` and `/contact/index.html`. Email is the primary inquiry action; the visible address can be selected manually or copied with Copy email. The copy button appears after its handler initializes; failed clipboard access gives manual-copy guidance. Social cards link directly to the configured Instagram/TikTok profiles. There is no local message form or submission backend.

The shared footer has the supplied circular MUNMUN logo, community label, and a three-column grid with only Instagram/TikTok cells on the left, plus the complete two-column menu on the right. The menu block is capped at 24rem and aligned to the inside right edge from 48rem; it stacks and aligns left on phones. The header uses 64px desktop / 56px compact minimum content heights, keeps 44px controls, and switches to expanded navigation at 75rem. Home uses the final pitch slogan “From oily hair to confidence” / “เปลี่ยนผมมัน เป็นมั่นใจ”. The English/Thai copy connects the refillable oil-control brush, Press. Comb. Fresh. routine and N’Munjai confidence story; see [pitch-copy QA](docs/qa/2026-11-12-pitch-copy.md).

- `assets/js/site-structure.js`: shared page registry, four ordered Home content groups, derived six-link navigation, validated contact-channel descriptors.
- `assets/js/site-config.js`: actual external destinations; never duplicate them in new page logic.
- `scripts/lib/site-chrome.mjs`, `scripts/lib/contact-markup.mjs`: semantic English fallback renderers with translation hooks.
- `scripts/sync-site-chrome.mjs`: synchronizes marked header/footer/contact-card regions in the saved page files. Edit the renderers or shared definitions, then run this command; hand edits inside generated regions are overwritten.
- `assets/icons/`: local platform/envelope SVGs; [icon source record](docs/assets/social-icons.md).

```powershell
node scripts/sync-site-chrome.mjs
node scripts/sync-site-chrome.mjs --check
```

This is an authoring tool, not a deployment build or runtime dependency. The read-only check fails for stale content or missing/duplicate region markers. All pages contain their shared layout, links, and readable English content without JavaScript. Current-page metadata and EN/TH controls remain page-specific.

Optional whole-site browser QA:

```powershell
# Use a bundled Playwright module if it is not on ordinary Node resolution paths.
$env:MUNMUN_PLAYWRIGHT_MODULE = 'C:\Users\prima\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules\playwright'
node scripts/check-site-browser.mjs
```

The default browser is installed Microsoft Edge (Chromium). `MUNMUN_BROWSER=webkit` or `firefox` selects those engines when installed. Named device profiles emulate viewport/touch inputs; they are not native-device certification. Screenshots and results go under ignored `output/playwright/brand-assets-home-flow/`. See [brand/Home flow QA](docs/qa/2026-10-22-brand-assets-home-flow.md) for current results and limits, and [previous refresh QA](docs/qa/2026-10-22-site-experience-refresh.md) for earlier evidence.

## Edit copy and branding

- `assets/js/content.js`: matching English/Thai keys. Add new keys in both dictionaries, including image alt text. Keep English text and metadata in `index.html` synchronized so the script-failure fallback remains current.
- `assets/css/tokens.css`: palette `#fff5d0`, `#92b7a1`, `#f490b1`; dark green text `#294337` preserves contrast; Montserrat English and ChulaNarak Thai font stacks, spacing, and maximum width.
- `assets/fonts/`: local Montserrat with its OFL notice, plus the complete supplied ChulaNarak folders and notices. No external font requests are needed; preserve the supplied font files and notices. See the brand asset record for the ChulaNarak public-hosting prerequisite.
- `index.html`: section structure, anchor IDs, image slots, saved logo/icon markup and generated header/footer.
- [Asset replacement guide](docs/assets/munmun-assets.md): all ten image slots, sizes, alt hooks, logo/font instructions.
- [Full QA record](docs/qa/munmun-prelaunch.md): test evidence and limits; [original design brief](docs/superpowers/specs/2026-10-05-munmun-prelaunch-design.md) contains the draft bilingual copy.
- [12 October MUNMUN update QA](docs/qa/2026-10-12-munmun-brand-update.md): current branding, fonts, supplied links, and verification; supersedes earlier branding/release-count notes.

The site uses one URL with a client-side language switch. English is the initial HTML and primary indexing content. Dedicated indexed Thai/English URLs and `hreflang` would require a separate scope decision.

## Static hosting handoff

The deployment payload is **`index.html`, the entire `nmunjai/` and `contact/` directories, and the entire `assets/` directory**, preserving paths. Host at the domain root: pages use root-relative asset and navigation URLs. No Node runtime is needed on the host. Exclude the root reference `nongmunjai.png`, `docs/`, `tests/`, `scripts/`, `output/`, `.superpowers/`, and `.git/`. Remove temporary `assets/qa-*` fixtures if any are used during later testing. Serve `.js` as JavaScript with HTTPS; no SPA rewrite is needed. Canonical `/nmunjai/` and `/contact/` use their directory `index.html`; slashless handling follows the host's normal directory behavior. Keep local font/icon licenses in the payload and run the synchronization check before copying it. On a host with restrictive CSP, allow this site's local module scripts/styles. Every page declares local 16/32px PNG favicons and a 180px Apple touch icon derived from the supplied AI logo. Preserve the complete supplied ChulaNarak folders and readmes without byte conversion; `.gitattributes` protects those files on checkout.

Choose a static host and domain when ready. There is no deployment account, domain, or publication configured. On staging, verify the root page, every local asset, anchors, language persistence, and each actual external destination. Avoid long-lived caching of HTML/configuration during pre-launch updates; version changed asset filenames if the host caches them aggressively.

## Before publication

- [ ] Supply and open all four actual destinations; check signup form access from an unsigned-in browser.
- [ ] Approve English/Thai copy and confirm Our Story reflects the founder's actual story and product status.
- [x] Integrate supplied logo/PNG icons, existing palette, and local ChulaNarak typography for local review.
- [ ] Verify ChulaNarak public-hosting permission against its preserved embedded notice before publishing.
- [ ] Supply real MUNMUN photos for the two product views and Press. Seven owner-selected stock photographs are installed with bilingual alt text; verify their final presentation before publishing.
- [ ] Run tests, content check, and release check successfully. The automated release checker inspects this project's figure structure, alt hooks, local image-file existence, and destination syntax; it cannot approve image content, brand facts, or account ownership.
- [ ] Verify native 200% zoom, reduced-motion preference, JavaScript disabled, keyboard/screen-reader use, and iOS Safari / Android browser behavior.
- [ ] Select host/domain and set approved canonical/share metadata and social preview image in `index.html`; verify on staging.
- [ ] Authorize publication as a separate action.

### Supplied product logo and Thai typeface

See [brand asset provenance and notices](docs/assets/brand-assets.md). The PNG product badge, PNG browser/touch icons, and complete unmodified ChulaNarak Regular/Bold/Italic folders are local assets. Public-hosting permission for ChulaNarak remains a release prerequisite; this work prepares a local site and does not publish it. No logo/font conversion tools are needed for deployment.

### Home groups and menu order

Home → Why MUNMUN → How It Works → Our Story → N'Munjai → Contact Us. The first four links correspond to contiguous Home groups: hero/problem/introduction; benefits; usage/everyday moments; story/launch and waitlist. Coming Soon is removed from menus only. All eight Home sections and old anchor IDs remain, with benefits before usage. Edit `homeGroups` in `assets/js/site-structure.js` and the corresponding saved Home sections together, then regenerate/check shared chrome.
