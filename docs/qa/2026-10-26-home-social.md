# Home selected social previews QA — 26 October 2026

Owner approved both 26 October Home plans. Native execution on `codex/home-routine-social`, starting at `026efe5`. Routine QA is recorded separately; this record covers the selected social panels and their shared regressions.

## Implemented result

Final Home section `#social-media`, after Coming Soon and before the footer, with two equal columns at 1024px+, Instagram then TikTok; one column below. Local EN/TH copy, meaningful iframe titles, reserved preview space, native lazy loading, no autoplay permission or host player commands, and separate item/profile links. Configuration and generated fallback HTML share the same validated item resolver. Header/footer/profile settings and N’Munjai behavior remain intact.

Selections:

- Instagram source: `https://www.instagram.com/p/Derr4VgsHLP/?utm_source=ig_web_copy_link&srtk=MzRlODBiNWFlZA==`; canonical item: `https://www.instagram.com/p/Derr4VgsHLP/`; provider frame: `/p/Derr4VgsHLP/embed/` on `www.instagram.com`.
- TikTok source: `https://vt.tiktok.com/ZSgCpqYgn/`; resolved canonical item: `https://www.tiktok.com/@sheeo55/video/7699104466183671061`; player: `/player/v1/7699104466183671061` with autoplay/loop off and native controls enabled. Planning verified the source’s HTTP 301 to that exact video.

No scraped/rehosted thumbnails, invented captions, API credentials, SDK, runtime dependency, publishing, or account modifications were introduced. Provider content/controls remain within cross-origin frames.

## Verification evidence

RED: model/generator tests failed on absent modules; controller tests failed on missing initializer; browser assertions found zero frames before implementation. GREEN: **65/65 Node tests**, including routine copy, canonical URL validation, unsafe/path-trick rejection, saved item/profile distinction, HTML escaping, generator read-only/idempotent behavior, malformed markers, null entries, mount isolation, title localization, and frame identity.

Commands:

```powershell
node --test --test-isolation=none
node scripts/check-content.mjs
node scripts/sync-site-chrome.mjs --check
node scripts/sync-home-social.mjs --check
$env:MUNMUN_PLAYWRIGHT_MODULE = 'C:\Users\prima\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules\playwright'
node scripts/check-home-social-browser.mjs
$env:MUNJAI_PLAYWRIGHT_MODULE = $env:MUNMUN_PLAYWRIGHT_MODULE
node scripts/check-nmunjai-browser.mjs
node scripts/check-release.mjs
```

Content: **3 pages / 168 matching EN/TH keys**, passed. Both generated-markup checks passed. Release check retains exactly **11 pre-existing issues** (ten homepage marketing-image placeholders and temporary mascot art); no social selection, stale-markup, missing-file, or translation errors.

**Eight deterministic Home browser groups passed:**

1. Two exact selected-item frames, separate unchanged profile URLs, correct order and final-section location.
2. Repeated initialization and language changes preserve the same iframe nodes while updating titles.
3. Twelve responsive EN/TH cases at 320/390/768/1023/1024/1440px, exact 1024px breakpoint, effective 200% layout, reachable 44px links, no document overflow; routine labels remain correct.
4. One or both provider requests blocked: item/profile links and language controls remain usable.
5. Held provider requests: local fallback links are visible without waiting for remote success.
6. One missing selection: the other frame initializes.
7. No JavaScript: both saved selected-item/profile links remain available and no iframe is required.
8. No uncaught page exceptions or missing local assets in normal Home flow.

Fixtures are intercepted test-only provider pages. Their screenshots are labeled `fixture-*`; they do not demonstrate real media availability. The independent N’Munjai runner also passed **17/17 groups**, including downloads/pixel checks and responsive/language regressions.

## Real-platform and visual checks

Separately opened both actual configured iframe URLs in installed Edge without interception. Both returned provider documents and **visually rendered the selected content**: Instagram showed the `munmun.girls` graphic post; TikTok showed the selected `sheeo55` video with native controls, initially paused at 00:00. A user-style click on its play button started playback; a later frame showed changed video content. No cross-origin iframe DOM was inspected. HTTP status alone was not used as proof.

Viewed desktop side-by-side panels, mobile stacked real content, and the Thai routine screenshot. The Instagram post remains scrollable inside its fixed-height frame where provider content exceeds the viewport; item/profile actions remain outside it. TikTok keeps its 9:16 shape. Screenshots captured while scrolling may include the sticky header; this is not an extra header in the DOM.

Ignored artifacts under `output/playwright/home-social/`: `real-desktop.png`, `real-mobile.png`, `real-tiktok-playing.png`, `real-provider-results.json`, and `fixture-{390,1440}-{en,th}.png`. Routine artifacts are under `output/playwright/home-routine/`.

## Limits and handoff

Real media was available in this browser/session; future provider, region, login, moderation, or account changes can affect embedding. The always-visible selected-item link and separate account link remain available. Native Safari/iOS and Chrome/Android were not available; responsive Edge checks do not certify native browsers. Final marketing images and mascot artwork remain the existing publication limitations.

Replace selections in `assets/js/home-social-config.js`, then run `sync-home-social.mjs` and its check. For profile/account changes in `site-config.js`, run both the social and shared-chrome generators. Local feature branch is retained; no merge, remote push, or publication was performed.

Implementation rulings: retained the supplied checkout on a dedicated branch for the established preview workflow (no second checkout isolation); used PowerShell/direct Node tooling because Bash helpers are unavailable (manual ledger/commit verification). No product design deviations were needed.

## Independent final review

Fresh read-only reviewer inspected `026efe5..e4d9b56`, both plans/spec, actual code, QA, and real desktop/mobile screenshots. Verdict: **Ready**, with no actionable Critical, Important, or Minor findings, and no behaviors declined as outside scope. Reviewer independently passed 64 unit/structure tests; its sandbox blocked the HTTP test’s loopback connection with EACCES. The implementer’s permitted full run passed all **65/65**. Reviewer also passed content validation and both generated-markup checks. The local preview returned HTTP 200 with the approved routine and both selected item IDs. Working tree was clean before recording this review; no publication was performed.
