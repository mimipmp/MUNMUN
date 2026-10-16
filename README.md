# MUNMUN pre-launch website

A static eight-section landing page and an N'Munjai dress-up page in HTML, CSS, and vanilla JavaScript. English is the first-visit default; the top-right EN / TH controls switch the complete page and remember an explicit choice using `freshher.language` in localStorage. If storage is unavailable, switching still works for the current visit. Sections fade upward once as they enter view during normal scrolling, with reduced-motion and script-failure fallbacks.

Parts 1–8 are implemented for local preview. On 12 October 2026 the owner renamed the brand to MUNMUN and supplied its palette, fonts, and all four destinations. Final images/logo, owner copy approval, and native-device checks are still pending. The site has no signup backend, analytics, or runtime packages. Signup happens on the owner's external form; this page stores only the language preference. The legacy storage key and fragment IDs remain compatible with earlier previews.

## Preview and checks

Use Node.js 24 or later from this folder. No install or build step is required.

```powershell
node scripts/serve.mjs
```

Open `http://127.0.0.1:4173/`. Keep the terminal running; Ctrl+C stops it. Use HTTP rather than double-clicking the HTML file, because browsers restrict ES modules on `file:` URLs. The preview server binds localhost and serves only the page and assets.

```powershell
node --test --test-isolation=none
node scripts/check-content.mjs
node scripts/check-release.mjs
```

The equivalent package scripts are `dev`, `test`, `check:content`, and `check:release` if npm is available. Tests use the in-process runner because worker spawning is restricted in this Windows environment. HTTP integration tests need localhost loopback access. The release check currently exits 1 with **11 expected issues**: ten homepage placeholder figures plus temporary mascot artwork. All four destinations are configured. Unit/content checks may pass while release checks remain blocked.

## N'Munjai dressing room

Choose `N'Munjai` in either page's navigation or open `http://127.0.0.1:4173/nmunjai/` directly. The local preview also accepts `/nmunjai` and `/nmunjai/index.html`. Three hairstyles, three outfits, and three accessory choices (including None) make 27 combinations. Native radio controls support keyboard arrows and Space; Start fresh restores the original look. Outfit choices stay in memory for this visit and reset when the page reloads. EN/TH switching keeps the current outfit.

The original root-level `nongmunjai.png` is preserved and copied into deployed assets as the draft reference. The game uses a generated transparent body base and aligned SVG prototype overlays. See [mascot artwork handoff](docs/assets/nmunjai-assets.md) for catalog paths, the 794×776 logical canvas, layer order, and replacing the temporary art with final PNGs. The game needs no account, backend, build step, or runtime dependencies. Without JavaScript, visitors can still view the supplied draft illustration.

Both pages are included in content checks. Release checks also inspect all catalog assets, including dynamically loaded layers. Keep the catalog's `artworkStatus` as `draft` until final art is approved. See [N'Munjai QA](docs/qa/2026-10-16-nmunjai-dress-up.md) for browser coverage and remaining device checks.

Optional browser regression checks run with `node scripts/check-nmunjai-browser.mjs` using Playwright and installed Microsoft Edge. If Playwright is provided by an external tool bundle, set `MUNJAI_PLAYWRIGHT_MODULE` to its module directory; the QA document includes this machine's command. These tools are for development only and are excluded from the static deployment payload.

## Add destinations

Edit `assets/js/site-config.js` and replace each `null` with the supplied string:

| Field | Required value |
|---|---|
| `waitlistUrl` | Supplied Google Form: `https://forms.gle/b1r7oMwq2Vp2qRbp6` |
| `contactEmail` | Supplied contact address: `wearesheeo@gmail.com` |
| `instagramUrl` | Supplied MUNMUN Instagram URL, including the owner's query string |
| `tiktokUrl` | Supplied `sheeo55` TikTok URL, including the owner's query string |

Missing or invalid fields keep their unavailable state without a clickable destination. Both waitlist links and social links open valid HTTPS destinations in a new tab with `noopener noreferrer`. Contact uses `mailto:`. Reload after editing. Never put credentials or secrets in this public configuration file. URL validation checks syntax; manually verify ownership and where each real link leads.

## Edit copy and branding

- `assets/js/content.js`: matching English/Thai keys. Add new keys in both dictionaries, including image alt text. Keep English text and metadata in `index.html` synchronized so the script-failure fallback remains current.
- `assets/css/tokens.css`: palette `#fff5d0`, `#92b7a1`, `#f490b1`; dark green text `#294337` preserves contrast; Montserrat English and Itim Thai font stacks, spacing, and maximum width.
- `assets/fonts/`: locally served Montserrat/Itim files from the official Google Fonts repository, with their OFL licenses. No external font requests are needed. Preserve both licenses in the deployment payload.
- `index.html`: section structure, anchor IDs, image slots, header and footer wordmarks.
- [Asset replacement guide](docs/assets/freshher-assets.md): all ten image slots, sizes, alt hooks, logo/font instructions.
- [Full QA record](docs/qa/freshher-prelaunch.md): test evidence and limits; [original design brief](docs/superpowers/specs/2026-10-05-freshher-prelaunch-design.md) contains the draft bilingual copy.
- [12 October MUNMUN update QA](docs/qa/2026-10-12-munmun-brand-update.md): current branding, fonts, supplied links, and verification; supersedes earlier branding/release-count notes.

The site uses one URL with a client-side language switch. English is the initial HTML and primary indexing content. Dedicated indexed Thai/English URLs and `hreflang` would require a separate scope decision.

## Static hosting handoff

The deployment payload is **`index.html`, the entire `nmunjai/` directory, and the entire `assets/` directory**, preserving paths. Host at the domain root: the mascot page uses root-relative asset and navigation URLs. No Node runtime is needed on the host. Exclude the root reference `nongmunjai.png`, `docs/`, `tests/`, `scripts/`, `output/`, `.superpowers/`, and `.git/`. Remove temporary `assets/qa-*` fixtures if any are used during later testing. Serve `.js` as JavaScript with HTTPS; no SPA rewrite is needed. The canonical mascot URL `/nmunjai/` uses its directory `index.html`; slashless handling follows the host's normal directory behavior. On a host with restrictive CSP, allow this site's local module scripts/styles. The `data:` favicon is temporary and should be replaced with the supplied brand favicon.

Choose a static host and domain when ready. There is no deployment account, domain, or publication configured. On staging, verify the root page, every local asset, anchors, language persistence, and each actual external destination. Avoid long-lived caching of HTML/configuration during pre-launch updates; version changed asset filenames if the host caches them aggressively.

## Before publication

- [ ] Supply and open all four actual destinations; check signup form access from an unsigned-in browser.
- [ ] Approve English/Thai copy and confirm Our Story reflects the founder's actual story and product status.
- [ ] Apply final logo, palette, fonts with Thai coverage, and favicon; recheck text contrast.
- [ ] Replace all ten placeholders with supplied images and bilingual alt text; check cropping, dimensions, loading, and page performance with real files.
- [ ] Run tests, content check, and release check successfully. The automated release checker inspects this project's figure structure, alt hooks, local image-file existence, and destination syntax; it cannot approve image content, brand facts, or account ownership.
- [ ] Verify native 200% zoom, reduced-motion preference, JavaScript disabled, keyboard/screen-reader use, and iOS Safari / Android browser behavior.
- [ ] Select host/domain and set approved canonical/share metadata and social preview image in `index.html`; verify on staging.
- [ ] Authorize publication as a separate action.
