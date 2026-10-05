# FreshHer Pre-launch Website Design Brief

Date: 5 October 2026 (Asia/Bangkok)
Status: Proposed design for review; the confirmed requirements below come from this chat. This document does not authorize implementation or publication.

## Purpose and source

Introduce FreshHer before launch, explain its everyday use, build brand connection, and direct interested visitors to an existing signup form. The visitor should understand the product and next action within a brief first visit.

The source is the requirements in this chat and the referenced conversation, **Beat the Biz CEO 2026**, conversation ID `6a749c1d-37f4-83ec-a431-a2eccc25c58d`. Its assistant-generated suggestions provide context, rather than evidence of tested product performance. The accessible reference describes a product still in prototype development. Do not present proposed benefits, an OEM route, launch dates, user-testing milestones, or patent status as proven facts.

## Confirmed requirements

- Eight sections in order: What is FreshHer? / Problem / Meet FreshHer / How It Works / Why FreshHer / Everyday Moments / Our Story / Coming Soon + Join Waitlist.
- Header: Home | Why FreshHer | How It Works | Our Story | Coming Soon.
- Footer: About | Product | Contact | Instagram | TikTok.
- Tone: Clean + Fresh + Feminine + Modern + Everyday Lifestyle.
- A single-page website using plain HTML, CSS, and JavaScript; no application framework.
- Complete English and Thai versions, with English as the default for first-time visitors.
- EN / TH language controls at the top right of the header, visible on desktop and mobile.
- How It Works explains one press, powder stored inside the brush, and use during the day. Do not explain the internal mechanism.
- Join Waitlist links to an existing signup form, such as Google Forms. There is no local email collection form.
- Initial colors: `#f2bbb8`, `#70702e`, `#fff4e7`.
- Logo, final colors, and fonts are being decided and will be supplied later.
- All unavailable product and lifestyle images use clearly marked placeholders until real images are ready.
- Follow-up animation choice: subtle fade and upward movement as sections enter view, retaining normal scrolling. No full-screen snapping.

## Recommended architecture and boundaries

Use one semantic `index.html` with all English content readable before JavaScript loads. Native fragment anchors provide navigation. Small JavaScript modules translate text, operate the mobile menu, and configure external links; they do not construct the entire page.

Keep brand tokens in one CSS file, English/Thai copy in one dictionary module, and external destinations in one configuration module. This makes later brand, copy, and asset changes possible without altering interaction logic. Use no runtime packages, CMS, backend, analytics, or embedded social feed in version one.

An HTML/CSS/JavaScript page is preferred to a React app because the interactions are limited and there is no local signup workflow. A collection of separate pages would fragment the requested emotional journey. Neither alternative is included in the implementation plan.

Serve the site over HTTP during development. ES modules are not supported by simply double-clicking the HTML file in all browsers. A small development-only Node server supplies this local preview; deployed files remain static.

## Audience and emotional journey

Write for people who spend long days commuting, studying, working, and meeting others, and want to refresh their hair between activities. The reference discusses a Gen Z / 18–25 audience, but that remains research context rather than a verified market segment or an exclusion rule.

The hero gives a quick definition. The body then follows the requested sequence: recognize the problem → understand FreshHer → understand everyday use → see a reason to care → imagine a use moment → connect with the story → follow the launch.

## Section design

| Section / fragment | Visitor question | Layout and content | Action |
|---|---|---|---|
| Hero / `#home` | What is FreshHer? | Wordmark, short product definition, large product placeholder; two-column desktop, copy-first mobile | Discover FreshHer → `#meet-freshher`; Join Waitlist → configured form |
| Problem / `#problem` | Is this my everyday problem? | Brief empathetic statement and three situations: heat/commute, long day, next appointment | Natural scroll into product reveal |
| Meet FreshHer / `#meet-freshher` | What is the product? | Large product placeholder; explain brush + powder; three intent-based benefits: everyday use, powder inside, simple routine | How It Works → `#how-it-works` |
| How It Works / `#how-it-works` | Can I understand how to use it? | Three numbered steps: Press, Brush, Go on with your day. One labeled visual placeholder per step | Natural scroll into reasons to care |
| Why FreshHer / `#why-freshher` | Why is the idea interesting? | Three quiet cards: familiar brushing routine, powder and brush together, designed around days away from home | No competitor scorecard or unsupported superiority claims |
| Everyday Moments / `#everyday-moments` | When would I use it? | Four captioned lifestyle placeholders: commuting, between classes, before a presentation, before meeting friends | Natural scroll into brand story |
| Our Story / `#our-story` | Does this brand understand me? | Short brand-origin proposal; one team/story placeholder; copy awaiting factual founder review | Coming Soon → `#coming-soon` |
| Coming Soon / `#coming-soon` | What can I do now? | Honest development status, launch-update invitation, prominent Join Waitlist, signup destination disclosure | Existing external signup form |

Do not add extra top-level sections from the reference, such as an exploded engineering view, development timeline, or simulated UGC gallery. The requested eight-section structure is the complete version-one scope.

## Navigation and responsive behavior

- Use a sticky header with a wordmark linking to `#home`; the five header links preserve the requested order.
- Desktop: wordmark at left, navigation in the middle, EN / TH at the far right. The hero and final section carry the waitlist CTA; an additional header waitlist CTA is unnecessary.
- Below `64rem`: show wordmark left and menu button + EN / TH right. The language control remains outside the collapsible navigation.
- Mobile navigation is an inline disclosure below the header, not a modal. Enter/Space toggles it; Escape closes it and returns focus to the menu button. Selecting a section closes it; do not trap focus.
- At desktop widths, the navigation is always visible and the mobile menu button is hidden.
- Use native anchors, stable fragment IDs, and `scroll-margin-top: 7rem` on targets. EN/TH switches preserve the current fragment, focus, and reading position as far as text reflow permits.
- Footer About → `#our-story`; Product → `#meet-freshher`. Contact, Instagram, and TikTok use supplied external destinations. Unconfigured destinations are labeled unavailable in previews and cannot navigate.
- External waitlist and social destinations open a new tab with `rel="noopener noreferrer"`. Clearly disclose that signup opens an external form. Contact email uses a normal `mailto:` link.
- EN / TH are buttons with `aria-pressed`; retain the short labels in both languages. Update the document language, title, description, accessible labels, and all user-facing content.
- Store explicit language choice under `freshher.language`. Accept only `en` and `th`. Missing/invalid saved choice defaults to `en`; unavailable storage does not break switching. Do not auto-select Thai from browser or location.
- Before JavaScript initializes, English content and native navigation remain usable. Hide language controls until functional. With JavaScript disabled, show a short English note that language switching and external destinations require JavaScript; do not show a working-looking waitlist button with no destination.

## Visual system

- `--color-cream: #fff4e7`: primary background, text on olive buttons, and text panels inside pink surfaces.
- `--color-olive: #70702e`: body text, headings, links, controls, and focus outlines.
- `--color-pink: #f2bbb8`: decorative accents, alternating surfaces, and placeholder borders/backgrounds.
- Calculated contrast: olive/cream ≈ 4.78:1; olive/pink ≈ 3.11:1; pink/cream ≈ 1.54:1. Use olive on cream for normal-size text. Pink panels must contain cream text panels when displaying body copy. Do not use pink as small text or as the only indicator of a control boundary.
- Temporary font stack: `system-ui, "Segoe UI", Tahoma, sans-serif`. It avoids font downloads and provides a Thai fallback; verify actual Thai rendering on the target browser. Final brand fonts replace CSS tokens after delivery.
- Spacing scale: `0.5rem`, `0.75rem`, `1rem`, `1.5rem`, `2rem`, `3rem`, `4rem`, `6rem`. Content maximum width `72rem`; side padding `1rem` on narrow screens and `2rem` on wide screens.
- Heading sizes use CSS `clamp()`; body text at least `1rem`, line-height `1.7`. Preserve natural Thai wrapping without letter-spacing on Thai copy.
- Hero/reveal: two columns from `64rem`. Steps: three columns from `48rem`. Lifestyle: two columns from `48rem`, four from `64rem`. All collapse into one column on narrow screens.
- Controls have at least `44 × 44` CSS-pixel hit areas; focus outline `3px solid var(--color-olive)` with `3px` offset.
- Use whitespace and restrained shapes instead of ornamental effects. The user subsequently requested section-entry reveals: a 600ms fade from opacity 0 to 1 with 20px upward movement, once per section, alongside native smooth scrolling. Respect `prefers-reduced-motion`. Reveal styling is a progressive enhancement only: content already in view, focused content, and content without scripts/IntersectionObserver stays visible.
- No carousel, autoplay, parallax, 3D model, or canvas animation is needed to explain the product.

## Proposed bilingual copy

This is implementation-ready draft copy for review, not a claim that brand wording or the founder history has already been approved. Use the exact key names in both locale dictionaries.

| Key | English | Thai |
|---|---|---|
| `meta.title` | FreshHer — Your everyday hair refresh | FreshHer — รีเฟรชผมระหว่างวัน |
| `meta.description` | Meet FreshHer, a brush designed to bring powder and brushing together for a simple hair refresh during the day. Follow our launch. | รู้จัก FreshHer หวีที่ออกแบบให้แป้งและการหวีผมอยู่ด้วยกัน เพื่อรีเฟรชผมระหว่างวันได้ง่ายขึ้น ติดตามการเปิดตัวของเรา |
| `nav.home` | Home | หน้าแรก |
| `nav.why` | Why FreshHer | ทำไมต้อง FreshHer |
| `nav.how` | How It Works | วิธีใช้ |
| `nav.story` | Our Story | เรื่องราวของเรา |
| `nav.soon` | Coming Soon | พบกันเร็ว ๆ นี้ |
| `action.discover` | Discover FreshHer | รู้จัก FreshHer |
| `action.waitlist` | Join Waitlist | ลงชื่อรับข่าวเปิดตัว |
| `action.how` | See how to use it | ดูวิธีใช้ |
| `hero.eyebrow` | Meet your next everyday essential | ไอเทมใหม่สำหรับทุกวันของคุณ |
| `hero.title` | Your everyday hair refresh. | รีเฟรชผม พร้อมไปต่อทุกวัน |
| `hero.body` | A brush with powder inside, designed for a simple hair refresh wherever your day takes you. | หวีที่มีแป้งอยู่ภายใน ออกแบบมาเพื่อให้รีเฟรชผมระหว่างวันได้ง่าย ไม่ว่าวันนี้คุณจะไปที่ไหน |
| `problem.title` | Your day keeps going. Your hair deserves a refresh. | วันของคุณยังไม่จบ ผมก็พร้อมรีเฟรชได้ |
| `problem.body` | Heat, commuting, and a busy day can leave hair feeling oily and flat before your next moment. There is not always time to wash and start again. | อากาศร้อน การเดินทาง และวันที่มีกิจกรรมต่อเนื่อง อาจทำให้ผมมันและลีบก่อนถึงนัดถัดไป แต่เราไม่ได้มีเวลาสระผมใหม่เสมอไป |
| `problem.commute` | After a warm commute | หลังเดินทางท่ามกลางอากาศร้อน |
| `problem.day` | In the middle of a busy day | ระหว่างวันที่มีกิจกรรมต่อเนื่อง |
| `problem.next` | Before your next appointment | ก่อนถึงนัดถัดไป |
| `meet.title` | Meet FreshHer | รู้จัก FreshHer |
| `meet.body` | FreshHer brings powder and brushing together in one brush. A familiar routine, reimagined for life between moments. | FreshHer รวมแป้งและการหวีผมไว้ในหวีเดียว เปลี่ยนกิจวัตรที่คุ้นเคยให้เข้ากับช่วงเวลาระหว่างวัน |
| `meet.everyday` | Made for everyday moments | ออกแบบเพื่อช่วงเวลาในทุกวัน |
| `meet.powder` | Powder stored inside | มีแป้งอยู่ภายในหวี |
| `meet.simple` | A simple brushing routine | ใช้ง่ายในกิจวัตรการหวีผม |
| `how.title` | One press. Brush. Go on with your day. | กดหนึ่งครั้ง หวีผม แล้วไปต่อ |
| `how.press.title` | 01 — Press | 01 — กด |
| `how.press.body` | Press once to dispense the powder stored inside FreshHer. | กดหนึ่งครั้งเพื่อจ่ายแป้งที่อยู่ภายใน FreshHer |
| `how.brush.title` | 02 — Brush | 02 — หวี |
| `how.brush.body` | Brush the area you want to refresh. | หวีบริเวณที่ต้องการรีเฟรช |
| `how.go.title` | 03 — Go on with your day | 03 — พร้อมไปต่อ |
| `how.go.body` | A little refresh before your next everyday moment. | เติมความเฟรชเล็ก ๆ ก่อนช่วงเวลาถัดไปของวัน |
| `why.title` | A little less routine. A little more time for you. | ขั้นตอนน้อยลง มีเวลาให้ตัวเองมากขึ้น |
| `why.familiar.title` | A familiar action | ใช้ในแบบที่คุ้นเคย |
| `why.familiar.body` | Built around brushing, a routine you already know. | ออกแบบจากการหวีผม กิจวัตรที่คุณคุ้นเคยอยู่แล้ว |
| `why.together.title` | Together in one brush | รวมไว้ในหวีเดียว |
| `why.together.body` | Powder and a brush, brought together for daytime refreshes. | รวมแป้งและหวีเข้าด้วยกัน สำหรับรีเฟรชผมระหว่างวัน |
| `why.day.title` | Designed around your day | ออกแบบให้เข้ากับวันของคุณ |
| `why.day.body` | For the moments when you are away from home and want a quick refresh. | สำหรับช่วงเวลาที่อยู่นอกบ้านและอยากรีเฟรชผมแบบง่าย ๆ |
| `moments.title` | Made for life between moments. | สำหรับทุกช่วงเวลาระหว่างวัน |
| `moments.commute` | After commuting | หลังเดินทาง |
| `moments.classes` | Between classes | ระหว่างคาบเรียน |
| `moments.presentation` | Before a presentation | ก่อนพรีเซนต์งาน |
| `moments.friends` | Before meeting friends | ก่อนเจอเพื่อน |
| `story.title` | Why we are creating FreshHer | ทำไมเราถึงเริ่มสร้าง FreshHer |
| `story.body` | We started with a simple question: what if refreshing hair during the day could feel as familiar as brushing it? FreshHer is our way of exploring that idea, one step at a time. | เราเริ่มจากคำถามง่าย ๆ ว่าถ้าการรีเฟรชผมระหว่างวันทำได้ง่ายเหมือนการหวีผมล่ะ FreshHer คือการค่อย ๆ เปลี่ยนไอเดียนี้ให้เป็นจริง |
| `soon.title` | FreshHer is in the making. | FreshHer กำลังอยู่ระหว่างการพัฒนา |
| `soon.body` | We are developing FreshHer. Join our waitlist to follow the journey and receive launch updates. | เรากำลังพัฒนา FreshHer ลงชื่อเพื่อติดตามเรื่องราวและรับข่าวการเปิดตัว |
| `soon.external` | Opens our signup form in a new tab. | เปิดแบบฟอร์มลงชื่อในแท็บใหม่ |
| `soon.unavailable` | The signup form link will be added before launch. | เราจะเพิ่มลิงก์แบบฟอร์มลงชื่อก่อนเปิดตัวเว็บไซต์ |
| `footer.about` | About | เกี่ยวกับเรา |
| `footer.product` | Product | ผลิตภัณฑ์ |
| `footer.contact` | Contact | ติดต่อเรา |
| `footer.instagram` | Instagram | Instagram |
| `footer.tiktok` | TikTok | TikTok |
| `footer.status` | Prototype in development. | ต้นแบบอยู่ระหว่างการพัฒนา |
| `footer.unavailable` | Link coming soon | จะเพิ่มลิงก์เร็ว ๆ นี้ |
| `a11y.skip` | Skip to content | ข้ามไปยังเนื้อหา |
| `a11y.menuOpen` | Open navigation | เปิดเมนู |
| `a11y.menuClose` | Close navigation | ปิดเมนู |
| `a11y.languageGroup` | Website language | ภาษาของเว็บไซต์ |
| `a11y.english` | Read in English | อ่านเป็นภาษาอังกฤษ |
| `a11y.thai` | Read in Thai | อ่านเป็นภาษาไทย |
| `placeholder.product` | Product image placeholder | พื้นที่สำหรับภาพผลิตภัณฑ์ |
| `placeholder.step` | Usage illustration placeholder | พื้นที่สำหรับภาพวิธีใช้ |
| `placeholder.lifestyle` | Lifestyle image placeholder | พื้นที่สำหรับภาพไลฟ์สไตล์ |
| `placeholder.story` | Brand story image placeholder | พื้นที่สำหรับภาพเรื่องราวแบรนด์ |

Use the wordmark `FreshHer` and copyright `© 2026 FreshHer` in both locales. Do not add testimonials, certifications, guaranteed results, residue/leakage claims, “first in Thailand,” a price, or an invented launch date. The story copy needs founder factual review before public release.

## Placeholder and replacement contract

Ten slots: `hero-product`, `meet-product`, `step-press`, `step-brush`, `step-go`, `moment-commute`, `moment-classes`, `moment-presentation`, `moment-friends`, and `story-team`.

Use HTML figures with visible localized placeholder labels and slot captions, plus `data-asset-slot`. Do not create fake photos or insert speculative product silhouettes. Product slots reserve `4 / 5` aspect ratio; step slots `1 / 1`; lifestyle and story slots `4 / 3`. Figures must have `min-width: 0` and stay within the viewport.

When approved images arrive, replace the relevant placeholder with `<picture>` / `<img>` while preserving its slot and dimensions; supply localized alt text reviewed against the actual image. Keep diagrams understandable without images. Use explicit dimensions, modern compressed image variants, and lazy loading below the hero. Final logo replaces the text wordmark only after an approved asset is supplied.

## External-link configuration and release inputs

`site-config.js` exports `siteConfig` with `waitlistUrl`, `contactEmail`, `instagramUrl`, and `tiktokUrl`, each initially `null`. Null means no destination exists; it must never become `#`, a guessed account, or a made-up address. Accept HTTPS external URLs and a valid email for mailto. Actual signup provider is not presumed to be Google Forms.

Development previews show a disabled waitlist affordance and localized explanation when `waitlistUrl` is missing. Missing footer links have localized “link coming soon” text. A production link check refuses release if any of the four required destinations is absent or invalid. Do not collect information or display a success message locally.

Before publication, the owner supplies: real signup URL, contact email, Instagram URL, TikTok URL, approved founder story, final brand assets/copy, approved product/lifestyle images, and chosen host/domain. The plan can proceed without guessing these values. Hosting selection and purchasing a domain are outside this plan; the output is portable static files with deployment instructions. Public release requires these inputs and a separate publication instruction.

## Accessibility, metadata, and verification

Use semantic header/nav/main/section/footer, one H1, ordered heading levels, a skip link, keyboard-accessible controls, visible focus, and meaningful link labels. Thai and English must both fit at 320 CSS pixels and at 200% zoom without horizontal page overflow. Never disable zoom.

Update `<html lang>`, document title, and description on locale changes. Initial HTML metadata is English. One URL with a client-side switch is not a pair of separately indexed locale pages; do not fabricate alternate-language or canonical URLs. Canonical metadata and share images can be added once the actual public domain and approved image exist.

Do not add tracking cookies, local email storage, or analytics. The only persistence is language preference. The external form owns its own collection/notice; the site discloses the destination.

Verification includes built-in Node tests for dictionary coverage, language selection, and URL validation; real-browser checks for navigation, translation, persistence, missing destinations, keyboard use, reduced motion, and narrow layouts. Run desktop and mobile checks in both languages. Verify language switching with blocked local storage and a page reload. Capture screenshots and document findings. A manual iOS Safari / Android browser smoke check is part of release review, rather than a claim that automated desktop emulation proves native-device behavior.

## Completion boundary

The implementation is preview-ready when all eight sections, bilingual interactions, placeholders, navigation, and honest unavailable-link states work, and verification passes. It is release-ready only after configured destinations and owner-supplied assets/copy are verified. No signup backend, store, payment, product mechanics animation, or framework is part of this version.
