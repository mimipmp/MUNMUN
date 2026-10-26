# Home routine and selected social previews design

**Status:** Owner approved implementation on 26 October 2026; Implemented natively; see both plans and the current QA records.
**Date:** 26 October 2026
**Project:** `C:/Users/prima/Documents/VSCode/MUNMUN`

## Intent and scope

The owner requests two Home page changes: replace the current How It Works sequence with **Press, Comb, Fresh**, and add two panels showing specific owner-selected Instagram and TikTok items. The proposed social location is immediately before the footer, after the existing Coming Soon/waitlist section. The rest of the page’s reading order, navigation, waitlist destination, N’Munjai, and Contact experience remain intact.

These are two independently testable deliverables. Use two focused implementation plans, routine first and social previews second; no need for a site redesign or an automatic social-feed subsystem.

## 1. Press, Comb, Fresh

Keep the existing three numbered cards and responsive grid. Replace the heading, card labels, and descriptions in both saved English HTML and the EN/TH dictionaries. English labels are exactly **01 — Press**, **02 — Comb**, **03 — Fresh**. Thai labels are **01 — กด**, **02 — หวี**, **03 — เฟรช**.

| Key | English | Thai |
|---|---|---|
| `how.title` | Press. Comb. Fresh. | กด หวี เฟรช |
| `how.press.title` | 01 — Press | 01 — กด |
| `how.press.body` | Press once to dispense the powder stored inside MUNMUN. | กดหนึ่งครั้งเพื่อจ่ายแป้งที่อยู่ภายใน MUNMUN |
| `how.comb.title` | 02 — Comb | 02 — หวี |
| `how.comb.body` | Comb through the area you want to refresh. | หวีบริเวณที่ต้องการเติมความเฟรช |
| `how.fresh.title` | 03 — Fresh | 03 — เฟรช |
| `how.fresh.body` | Enjoy a little refresh, then carry on with your day. | เติมความเฟรชเล็ก ๆ แล้วพร้อมไปต่อกับวันของคุณ |

Retire the unused `how.brush.*` and `how.go.*` keys after migrating their markup. Keep the existing asset-slot identifiers **`step-press`, `step-brush`, `step-go`** as stable internal references; document that the latter two now illustrate Comb and Fresh. Do not rename files or break the existing ten-slot release checker. Update the asset guide’s intended subjects. Current usage illustrations are placeholders; this request does not supply or authorize claims that final product photos exist. Do not invent dosage, safety, performance, or clinical claims.

## 2. Social section and copy

Add **`<section id="social-media">`** as the final child section of Home’s main content, directly before the footer. Use the existing cream/pink/mint tokens, local fonts, spacing, and platform icons. Give it section number **09**, an accessible heading, and a short introduction.

Desktop at **64rem and above**: two equal-width panels, Instagram left and TikTok right. Below **64rem**: stack Instagram, then TikTok. Each panel contains a platform header/icon, the actual selected-item preview, an always-visible selected-item link, and a separate profile link. The existing footer’s compact social links remain available. Keep the existing six-item menu; append `social-media` to the Story Home group’s section list without adding a menu destination.

| Key | English | Thai |
|---|---|---|
| `social.eyebrow` | FROM OUR SOCIALS | เรื่องราวจากโซเชียลของเรา |
| `social.title` | Catch up with MUNMUN | ติดตามเรื่องราวของ MUNMUN |
| `social.intro` | A few moments from our Instagram and TikTok. | เรื่องราวเล็ก ๆ จาก Instagram และ TikTok ของเรา |
| `social.instagram.open` | Open this post on Instagram | เปิดโพสต์นี้บน Instagram |
| `social.tiktok.open` | Open this video on TikTok | เปิดวิดีโอนี้บน TikTok |
| `social.instagram.follow` | Visit our Instagram | ไปที่ Instagram ของเรา |
| `social.tiktok.follow` | Visit our TikTok | ไปที่ TikTok ของเรา |
| `social.previewHint` | If the preview doesn’t appear, open it on the platform. | หากไม่เห็นตัวอย่าง เปิดดูบนแพลตฟอร์มได้เลย |
| `social.unselected` | A selected post will appear here soon. | เร็ว ๆ นี้จะมีโพสต์ที่เลือกไว้มาให้ชม |
| `social.instagram.frameTitle` | Selected MUNMUN Instagram post | โพสต์ Instagram ของ MUNMUN ที่เลือกไว้ |
| `social.tiktok.frameTitle` | Selected MUNMUN TikTok video | วิดีโอ TikTok ของ MUNMUN ที่เลือกไว้ |

Use `footer.instagram` and `footer.tiktok` for the platform names. Do not invent a caption, testimonial, engagement count, screenshot, thumbnail, or publication date. Provider-rendered captions and controls keep the platform’s own language; the site translates its surrounding copy, links, and iframe titles.

## Owner-selected content

Record the exact supplied source URLs separately from clean canonical permalinks:

- Instagram source: `https://www.instagram.com/p/Derr4VgsHLP/?utm_source=ig_web_copy_link&srtk=MzRlODBiNWFlZA==`
- Instagram permalink: **`https://www.instagram.com/p/Derr4VgsHLP/`**
- TikTok source: **`https://vt.tiktok.com/ZSgCpqYgn/`**
- TikTok resolved permalink: **`https://www.tiktok.com/@sheeo55/video/7699104466183671061`**

The TikTok short link was checked with an HTTP request during planning and returned a 301 to that exact video, with provider tracking parameters. Resolve short links during authoring, never separately in each visitor’s browser. Preserve the source URL for provenance and use the canonical permalink for the item link and embed identity.

Profile links continue to use the owner’s existing `siteConfig.instagramUrl` and `siteConfig.tiktokUrl` **verbatim**, including their query strings. Selected items and profile destinations are separate settings; changing the selected post must not change Contact/footer profile links.

## Embed approach and alternatives

**Recommended:** selected-item provider iframes inside ordinary accessible cards. This preserves actual post/video content and provider attribution, while keeping the static site small. Instagram uses the selected post’s provider-hosted `/embed/` document; TikTok uses its documented Embed Player. Keep fallbacks outside each iframe and reserve preview space before loading.

An automatic feed would introduce platform API/account infrastructure and content the owner has not selected. Locally uploaded posters with links offer more visual control but need additional owner-supplied media and do not provide the requested native post/video previews. Neither is part of this revision.

Specific embed sources for this selection:

- Instagram: **`https://www.instagram.com/p/Derr4VgsHLP/embed/`**.
- TikTok: **`https://www.tiktok.com/player/v1/7699104466183671061?autoplay=0&loop=0&controls=1&description=1&music_info=1&rel=0`**.

Use `loading="lazy"`, meaningful translated iframe `title`, and `allow="fullscreen"` where needed. Do not grant autoplay permission or trigger playback from the host. TikTok parameters set **`autoplay=0`**, **`loop=0`**, and **`controls=1`**. Do not add custom player messaging, an SDK, oEmbed credentials, a backend proxy, third-party aggregators, or a runtime dependency. The provider controls content inside its cross-origin frame; do not try to inspect that DOM or override its controls.

The iframe width is 100% of its panel media container. TikTok’s media area is capped at 360px wide with a 9:16 ratio; Instagram is capped at 400px wide with a 640px initial height. Center the media areas and allow their own scrolling rather than clipping provider content. Panel headings and actions align; do not stretch the actual video to force equal picture heights. At 320px, the page itself must not overflow horizontally. Any provider minimum-width constraint must be confirmed against the actual embed; allow scrolling inside the media container if needed, keeping the item/profile links fully accessible outside it.

Render only the two selected items. The first implementation must include a manual check that these exact selections display publicly and permit embedding. An HTTP 200 or iframe `load` event is **not** proof that media is visible: it may be a provider error/login page. If either provider cannot display the item, keep its chosen-item link and neutral hint visible; do not invent a cause or silently replace it with another item. Flag the real-media limitation in QA.

## Progressive enhancement and authoring

Store selections in **`assets/js/home-social-config.js`** as `homeSocialPosts`. Each platform entry has `{sourceUrl, permalink}`; `null` means unselected. Generate the saved two-card HTML from this configuration so public selected-item/profile links work without JavaScript. Keep generation in a dedicated `scripts/sync-home-social.mjs`, following the existing project’s check/write pattern, with its own `home-social` marker pair inside the new section. Existing generated header/footer regions remain owned by `sync-site-chrome.mjs`.

On Home initialization, insert the two iframe elements into their saved media mounts. Native lazy loading postpones below-fold work; do not block language/navigation/scroll-reveal initialization on network success. No JavaScript means readable platform cards, selected-item/profile links, and a neutral preview hint. Missing, invalid, blocked, deleted, private, or restricted content never removes access to the other panel or the rest of the page.

Accept only HTTPS canonical Instagram `p` or `reel` permalinks on `instagram.com` / `www.instagram.com`, and canonical TikTok `/@<username>/video/<numeric-id>` permalinks on `www.tiktok.com` / `tiktok.com`. Reject credentials, lookalike hosts, malformed/encoded path tricks, profile URLs in selection slots, and arbitrary embed HTML. Build iframe URLs from parsed provider IDs and fixed provider origins. Never insert source strings using `innerHTML` in the browser. Keep source URLs as provenance only.

Language switching updates only local text/title attributes, preserving mounted iframes and playback state. Repeated initialization must not create duplicate frames. Test provider failures with deterministic route interception; keep a separate manual real-platform check, since a unit test cannot establish third-party availability.

## Verification and boundaries

Routine acceptance: exact English order, matching Thai meaning, exactly three cards, retained asset slots and deep link, and a no-JavaScript English fallback. Social acceptance: exact selected IDs, correct ordering/location, no profile URL substituted for a selected item, two-to-one column behavior, bilingual keyboard use, no overflow, independent fallbacks, no host-triggered playback, and easy configuration replacement.

Run existing Node/content/shared-markup checks, new authoring/model tests, a focused Home browser runner, and the N’Munjai browser regression. Update Home’s historical content test only for the intentionally changed routine and newly added social section; preserve its checks for the other seven original sections. Existing ten homepage image placeholders and draft mascot release warnings remain separate from these features.

Planning references checked on 26 October 2026:

- [TikTok Embed Player](https://developers.tiktok.com/docs/en/embed-player): fixed player URL structure and playback parameters.
- [TikTok Embed Videos](https://developers.tiktok.com/docs/en/embed-videos): migration notice pointing to Embed Player; do not introduce the older embed-script integration.
- [Instagram selected embed endpoint](https://www.instagram.com/p/Derr4VgsHLP/embed/): direct HTTP check returned 200 with an Instagram HTML document. Instagram help/developer documentation was inaccessible through the available reader; that response does not confirm public-media rendering. Revalidate the actual item in the implementation browser.

The owner authorized implementation after reviewing the plans. Both changes are implemented and verified as recorded in the plans/QA. No account, dependency, merge, remote push, or deployment changes were made.
