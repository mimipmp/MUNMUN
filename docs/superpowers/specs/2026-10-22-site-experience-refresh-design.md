# MUNMUN Site Experience Refresh Design

**Date:** 22 October 2026, Asia/Bangkok
**Status:** Approved by the owner and implemented natively on 22 October 2026; verification evidence and remaining native-device limits are in `docs/qa/2026-10-22-site-experience-refresh.md`.
**Scope:** One coordinated website refresh covering Home, N'Munjai, and a new Contact Us page. These changes share the same navigation, footer, contact destinations, and responsive rules, so they belong in one implementation plan.

## Intent and confirmed decisions

Help visitors recognize MUNMUN, navigate comfortably on their device, and find the correct way to contact or follow the brand. Success is a consistent three-page experience with working contact actions, synchronized menus/social destinations, the requested bilingual headline, and a shorter header that retains usable controls.

The owner's requirements are:

1. Replace the Home headline with **`Munjai with MUNMUN`** in English and **`มั่นใจกับมันมัน`** in Thai.
2. Add a professionally designed Contact Us page and a Contact Us item at the right end of the main navigation. Move detailed contact information there from the old Home footer and use recognizable channel icons.
3. Use **yellow `#fff5d0`, green `#92b7a1`, and pink `#f490b1`** for corporate identity (CI).
4. Make the navigation bar smaller. Clarification: **"Make the bar shorter in height"**; do not narrow its horizontal content width.
5. Give the footer a left brand/community section with three left-aligned rows, and a right section containing every navigation menu in a two-column grid.
6. Make the whole website work on mobile phones, tablets, and computers using recognizable device models as references.

Footer clarification: **"Social platforms only: Instagram and TikTok"**. The community grid has three CSS columns but contains just those two platform cells. Leave the unused track empty; do not add a placeholder, email icon, invented platform, or dummy link. The footer's social shortcuts remain direct external links even though detailed channel information moves to Contact Us.

## Current project and constraints

- Current revision at inspection: `228bc49`, branch `codex/nmunjai-dress-up`, clean working tree before planning.
- Plain static HTML, CSS, vanilla JavaScript ES modules, Node.js 24+ development tooling; no framework, backend, runtime packages, or deployment build.
- Existing pages: `/` and `/nmunjai/`. Existing language preference: `freshher.language`, with English first-visit default and blocked-storage fallback.
- The three requested identity colors already exist in `assets/css/tokens.css`. This change is an application/consistency audit rather than replacing a different base palette.
- `site-config.js` already contains the owner-provided email, Instagram, TikTok, and signup destinations. Preserve their exact configured URL strings, including query parameters.
- The current Home footer has email, Instagram, and TikTok links. N'Munjai currently has only a page-local mini footer.
- No separate final MUNMUN logo asset exists in the inspected repository. Reuse the current MUNMUN wordmark/dot as the existing logo treatment; leave a documented replacement hook for a future supplied logo. Do not invent a new official logo or reuse the mascot as the product logo.
- Historical verification records report 32 passing Node tests and 13 browser acceptance groups for the mascot work. During this planning session the content checker passed for 2 pages / 111 keys; the full suite was not rerun because no application code changed.
- The ten Home image placeholders and temporary mascot art are existing release issues. This plan does not replace those illustrations.

## Approach

**Recommended:** retain the static architecture, centralize menu/channel definitions, and introduce a small Node authoring command that synchronizes marked header/footer/contact-card regions into the saved HTML. Visitors receive complete static navigation, readable content, and real links without JavaScript. This is a local maintenance command, not a deployment build or runtime template system.

Maintaining three independent copies with parity tests is simpler initially but makes every menu/contact edit a three-page editing operation. Rendering the entire shared shell only in browser JavaScript avoids duplication but weakens the existing script-failure fallback. The static synchronization approach best meets the requested synchronization and existing fallback behavior.

Use one navigation definition, one set of contact-channel descriptors backed by `siteConfig`, and locally served SVG channel icons. Keep the Home content, mascot controller, and Contact Us interaction separate; do not introduce a general component framework.

## Brand and Home copy

Keep the exact three CI colors as the primary brand tokens. Use yellow for the base canvas, green for community/structural surfaces, and pink for restrained highlights. Keep `#294337` as the existing supporting text/focus color; these pastel brand colors should not replace readable dark text. Put deliberate tints/alpha treatments behind named tokens rather than scattered unrelated pastel hex values. Do not recolor illustration assets as part of the CSS audit.

Keep the local Montserrat and Itim fonts. Preserve the user's headline spelling, capitalization, and lack of a trailing period. Update the English static `<h1>` and both `hero.title` translations. For consistent browser-tab branding, use `Munjai with MUNMUN` as the Home English `meta.title` and `มั่นใจกับมันมัน | MUNMUN` as the Thai title. Keep existing descriptive product copy and metadata descriptions unless wording is required for the new Contact Us page. Do not overwrite mascot metadata.

Named UI roles: `--color-surface-mint` is a 25% mint / 75% yellow mix; `--color-surface-pink` is a 20% pink / 80% yellow mix; `--color-rule` is supporting ink at 16% opacity; `--color-rule-strong` is supporting ink at 35% opacity. Provide the yellow base as the fallback for mixed surfaces. Use solid ink for focus rings and selected-control outlines. Reuse these roles for the mascot/contact panels and dividers instead of introducing more unrelated UI colors.

The existing dark text has calculated contrast of approximately 9.85:1 on yellow, 4.87:1 on green, and 4.85:1 on pink. Verify the actual states after styling; these calculations alone do not certify the entire website.

## Shared header

- Preserve the existing horizontal content maximum of 72rem and the current left wordmark/right language controls arrangement.
- Target closed header content height: **64px at desktop navigation widths**, **56px for compact navigation**. The 1px header border is additional. These are minimum heights, not clipping heights: translated text and zoom may increase the header naturally.
- Maintain **44 × 44 CSS px** minimum interaction areas for the hamburger, language buttons, nav links, social controls, and other standalone buttons.
- Use the expanded desktop navigation from **75rem (1200 CSS px)**; below it, use the disclosure menu. Match the media query used in CSS and `navigation.js`. The current 64rem trigger is too optimistic once a seventh link is added.
- Final order: Home, Why MUNMUN, How It Works, Our Story, Coming Soon, N'Munjai, Contact Us. Contact Us is the last/rightmost menu before EN/TH. On compact layouts it is the final item in the opened menu.
- Shared destination URLs: `/#home`, `/#why-freshher`, `/#how-it-works`, `/#our-story`, `/#coming-soon`, `/nmunjai/`, `/contact/`.
- Keep English and Thai labels, keyboard disclosure, Escape-to-close, resize focus handling, and safe cross-page fragment handling. Mark the current page appropriately. A smaller header must not hide the language controls or require tiny labels.
- Tie section scroll offsets and the mascot sticky preview offset to the new closed-header heights so anchors/preview content are not hidden behind it.

## Shared footer

Apply the same site footer to all three pages. The mascot's return-home link can remain as an in-page link above the footer; replace the page-local `<footer>` with an ordinary page action container to avoid two competing footer landmarks.

At 48rem and wider, use two outer columns, left and right, with flexible widths. Below 48rem, stack the brand/community section first and menu section second. Each section stays left-aligned.

The left column has exactly three content rows:

1. Existing MUNMUN product wordmark/logo treatment, linking home.
2. **`JOIN OUR COMMUNITY`** in English; **`เข้าร่วมชุมชนของเรา`** in Thai.
3. A three-column social grid with Instagram and TikTok cells, in that order. Each cell has the recognizable platform mark plus a short visible platform caption and a direct link. A short caption also keeps a missing icon from becoming an unexplained blank target.

The right column is a two-column menu grid in the same order and with the same destinations as the header. It includes all seven items after Contact Us is added. Do not retain the old About/Product aliases in place of the actual header items. Allow labels to wrap; the final odd menu occupies one cell without a dummy eighth item.

Keep the copyright/development-status row below these columns. Social destinations are the same values used on Contact Us. Email is a detailed contact channel on Contact Us, not a community-grid item.

## Contact Us page and visitor flow

Canonical URL: **`/contact/`**. The preview server also serves `/contact` and `/contact/index.html`. Static hosting uses the directory's `index.html` and ordinary directory handling.

Flow: any page → Contact Us in header/footer → choose email for an inquiry or a social platform for that channel → open the actual destination. Visitors never need to create an account or complete a form on this website.

Page structure:

1. Shared header with Contact Us marked current.
2. Intro: `Contact Us` / `ติดต่อเรา`, with a short invitation to choose a channel.
3. Primary email panel containing an envelope icon, a readable selectable `wearesheeo@gmail.com`, an **Email us** mailto action, and an optional-JavaScript **Copy email** button. Email is the clearest general-inquiry route. If a mail app is unavailable, the visible address and copy action still give visitors a way forward.
4. Secondary Instagram and TikTok cards, each with the correct icon, platform label, a short purpose description, and a clear direct external action. Describe these as social channels/updates; do not promise that a DM will receive support or a particular response time.
5. Shared footer.

Use a prominent cream/green email panel and two quieter social cards. On phones, cards are single-column and the email actions can wrap vertically; on tablets/desktops the social cards sit side by side. Wrap the visible address safely rather than shrinking it into unreadable type.

The copy button writes only the validated configured email. Reveal it only when its handler is initialized. Success is announced in a polite status region; denied/missing Clipboard API produces manual-copy guidance and leaves the address visible/selectable. Do not show copied-success feedback when copying fails.

Use the existing email, Instagram, and TikTok destinations exactly. HTTPS social actions open a new tab with `noopener noreferrer` and a translated indication; email uses `mailto:` in the current browsing context. Do not add a phone number, address, map, hours, response-time promise, contact form, submission endpoint, analytics, or new social account.

Invalid/missing configuration produces a translated unavailable state without an actionable fake `#` destination. Channel information, labels, and icons remain understandable. Runtime hydration and the static synchronization check both use the same destination resolver.

### Exact new core copy

| Key | English | Thai |
| --- | --- | --- |
| `nav.contact` | Contact Us | ติดต่อเรา |
| `footer.community` | JOIN OUR COMMUNITY | เข้าร่วมชุมชนของเรา |
| `contact.title` | Contact Us | ติดต่อเรา |
| `contact.intro` | Have a question about MUNMUN? Choose the channel that works for you. | มีคำถามเกี่ยวกับ MUNMUN ใช่ไหม? เลือกช่องทางที่สะดวกสำหรับคุณได้เลย |
| `contact.emailTitle` | Let's talk | คุยกับเรา |
| `contact.emailBody` | For questions about MUNMUN, email us. | หากมีคำถามเกี่ยวกับ MUNMUN ส่งอีเมลหาเราได้เลย |
| `contact.emailAction` | Email us | ส่งอีเมลหาเรา |
| `contact.copy` | Copy email | คัดลอกอีเมล |
| `contact.copied` | Email address copied. | คัดลอกอีเมลแล้ว |
| `contact.copyFailed` | Could not copy automatically. Select and copy the email address. | คัดลอกอัตโนมัติไม่สำเร็จ กรุณาเลือกและคัดลอกที่อยู่อีเมล |
| `contact.socialTitle` | Find us on social | ติดตามเราบนโซเชียล |
| `contact.instagramBody` | Follow MUNMUN on Instagram. | ติดตาม MUNMUN บน Instagram |
| `contact.tiktokBody` | Follow MUNMUN on TikTok. | ติดตาม MUNMUN บน TikTok |
| `contact.instagramAction` | Visit Instagram | ไปที่ Instagram |
| `contact.tiktokAction` | Visit TikTok | ไปที่ TikTok |
| `contact.unavailable` | This channel is currently unavailable. | ช่องทางนี้ยังไม่พร้อมใช้งาน |
| `a11y.opensNewTab` | opens in a new tab | เปิดในแท็บใหม่ |
| `contact.meta.title` | Contact Us — MUNMUN | ติดต่อเรา — MUNMUN |
| `contact.meta.description` | Contact MUNMUN by email or find our Instagram and TikTok channels. | ติดต่อ MUNMUN ทางอีเมล หรือพบกับเราบน Instagram และ TikTok |

Platform names remain Instagram and TikTok in both languages. Decorative icons have empty alt text; visible text/link accessible names identify the action. New-tab accessible names must retain the visible platform/action words.

## Responsive acceptance

Use content-driven CSS breakpoints, not device-name CSS. General layout groups are below 48rem (stacked), 48rem through below 75rem (tablet/compact header), and 75rem+ (expanded header). Existing section-specific breakpoints may remain when they fit their content; audit all eight Home sections, the entire mascot wardrobe, shared chrome, and Contact Us.

Required profile references were read from the installed Playwright device descriptors. These are **CSS viewport emulation values**, not claims about physical screen pixels or current market popularity:

| Reference | Portrait viewport | Coverage |
| --- | --- | --- |
| Small reflow boundary | 320×568 | Narrow layout and long labels |
| iPhone SE (3rd gen) | 375×667 | Compact phone |
| iPhone 13 | 390×664 (profile screen 390×844) | Common phone-size reference |
| iPhone 15 Pro Max | 430×739 (profile screen 430×932) | Large phone |
| Galaxy S24 | 360×780 | Android phone reference |
| Pixel 7 | 412×839 (profile screen 412×915) | Android phone reference |
| iPad Mini | 768×1024 | Small tablet |
| iPad Pro 11 | 834×1194 | Larger tablet |
| Tablet landscape boundary | 1024×768 | Compact menu and two-column layouts |
| Desktop/laptop | 1366×768, 1440×900, 1920×1080 | Expanded header, full content |

Also check actual descriptor landscape variants where available and boundary widths 767/768, 1199/1200 CSS px. Test all three pages in both languages, no horizontal page overflow, readable text/addresses, no overlapping menu/language controls, correct footer grids, visible focus, and at least 44px standalone touch targets. Check reduced motion, script-disabled navigation/contact fallback, blocked storage, and browser Back/Forward. Preserve the mascot's 27 outfit combinations and pending-load cancellation behavior.

Plan Chromium-based automation with the installed Edge fallback, plus WebKit/Firefox runs when those engines are available. Report unavailable engines honestly. Include real browser UI zoom at 200%, 400% reflow at an effective 320px width, and native iOS Safari/Android Chrome smoke checks where hardware is available; an emulated iPhone profile alone is not native iOS verification.

## Verification and delivery

Automated tests cover shared destination derivation, generated header/footer parity, HTML fallback, Contact routing, email-copy outcomes, metadata/language switching, and missing configuration. Browser checks own layout/interaction assertions; do not test CSS responsiveness by matching source strings. Extend content/release checks to all three pages, all channel-icon files, and generated-region drift. The release checker should still report the existing 11 artwork/placeholder issues unless owner-supplied art separately changes them.

Deliver the implementation plan plus a separate readable report that groups sub-features into real implementation workstreams and lists their dependency order. Preserve the existing Native execution preference if implementation is later authorized; this planning request does not start implementation.

## Sources used for verification strategy

- [Playwright device emulation](https://playwright.dev/docs/emulation): device profiles configure viewport and related browser inputs; use the installed named profiles rather than guessing model dimensions.
- [W3C Reflow guidance](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html): informs the 320 CSS px reflow boundary.
- [W3C Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html): basis for this project's chosen 44px control target; this is a project target, not a claim that every WCAG level requires 44px.
- [Simple Icons upstream](https://github.com/simple-icons/simple-icons): candidate source for recognizable local platform SVGs; record the exact source revision and notices when vendoring, without adding a runtime icon/CDN dependency.
