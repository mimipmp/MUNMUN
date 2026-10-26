# N’Munjai customization and download design

**Status:** Draft for owner review. Planning only; implementation is not authorized yet.
**Date:** 26 October 2026
**Project:** `C:/Users/prima/Documents/VSCode/MUNMUN`
**Source brief:** `D:/Mimi/3rd year/(SHE)EO/Website/nmunjai_description.png`
**Source hair:** `D:/Mimi/3rd year/(SHE)EO/Website/nmunjai_element/`

## Intent and decisions

Refresh the existing `/nmunjai/` page so visitors meet the character before entering her dressing room. N’Munjai represents confidence and reconnecting with the girl who liked herself before the world taught her otherwise. She is seven or eight, bright, warm, and recognizable across changing looks. Dressing up is playful self-expression, with no scoring or language about fixing flaws.

The owner requests a default character first; a button labeled **“custom your own n’munjai”**; element-only choices; style before color for every element; use of the supplied hair; temporary artwork for other elements; and JPG/PNG download after dressing up. The owner explicitly selected **black bob and gingham dress with puff sleeves and a lace hem** as the default, replacing the previous brown-bob/green-outfit default.

Proposed defaults for review: pink gingham dress; no accessory; three categories (Hair, Outfit, Accessories); fixed face, skin, pose, and existing pink shoes. Separate shoes, body, skin, facial-expression, background, and text customization are outside this first revision. The brief does not specify these extra categories. Temporary art is clearly identified but does not dominate the page.

The supplied image is design/reference material. Its business strategy, Butterbear example, other characters’ reference images, and merchandise roadmap are not instructions to add content or features. Do not reproduce those character references, revenue claims, or merchandise promises on this page.

## Approach

Use the existing static page, CSS, ES modules, bilingual dictionaries, and layered image renderer. Add a style/color catalog and use the same ordered layer descriptors for the on-page preview and a local Canvas export. No backend, account, new runtime package, or publication is needed.

Alternatives considered: pre-rendering all complete looks makes 945 images for this small wardrobe and grows with every new element; a canvas-only editor adds keyboard/accessibility work. Keeping accessible HTML controls and image layers, with canvas only for download, fits this repository.

## Page layout and interaction

1. **Meet N’Munjai:** show a large, complete default character beside the headline, short story, meaning of her name, and the requested customization button. Do not expose the wardrobe until the visitor presses it. The default artwork must match the initial editable composition, rather than showing the old green outfit.
2. **Dressing room:** the button reveals an inline region and moves focus to its heading; it does not navigate away or open a modal. Keep the introduction above it. On desktop (48rem and wider), preview on the left and options on the right. On smaller screens, use a compact preview above the controls, sized to leave the current category reachable. Reuse the current site header/footer and brand tokens.
3. **Choose an element:** show Hair, Outfit, Accessories as ordinary category buttons using `aria-pressed` and one visible labeled panel. Do not simulate tabs without their keyboard behavior. Preserve choices when changing categories.
4. **Style, then color:** show numbered fieldsets “1. Choose a style” and “2. Choose a color” in that order. Style cards show the isolated element only, using a neutral representative color; the selected style’s color swatches sit below. The default style is preselected, so its colors are immediately available. Choosing a new style updates the preview in the current color if supported, otherwise its default color. Keep focus on the selected style. Each color has a text name and selected indicator, not only a colored circle. Selecting “None” for Accessories removes the layer and hides that category’s color group.
5. **Live preview:** every valid choice replaces only its corresponding element; update the full character after all candidate layers have loaded. Pending selections can be superseded or canceled. Loading/failure never leaves an incomplete character or a mismatch between controls and committed preview.
6. **Finish and download:** “Download your N’Munjai” reveals an inline format chooser with PNG and JPG options and a Download button. Both formats remain available; PNG is selected initially. Users may return to editing without losing their choices. No wizard forces completion of all categories, since every category starts with a valid default.
7. **Reset:** “Reset to default” restores black bob, pink gingham dress, and no accessory, cancels pending changes, and stays in the dressing room. Selections live in memory and reset on refresh. Language switching keeps the outfit, category, focus, and editor state.

## Proposed page copy

These are exact proposed strings for this revision, subject to owner review. Retain the existing navigation name `N'Munjai`; use `munjai.*` translation keys. The English customization CTA preserves the owner’s requested lowercase wording and curly apostrophe.

| Purpose / key | English | Thai |
|---|---|---|
| `munjai.meta.title` | Meet N’Munjai — MUNMUN | รู้จักน้องมั่นใจ — MUNMUN |
| `munjai.meta.description` | Meet N’Munjai, a little reminder to like yourself. Create her look and download your own character. | รู้จักน้องมั่นใจ เพื่อนตัวน้อยที่ชวนให้กลับมารักตัวเอง แต่งตัวให้น้องในแบบคุณแล้วดาวน์โหลดเก็บไว้ |
| `munjai.eyebrow` | A little reminder to like yourself | เพื่อนตัวน้อยที่ชวนให้กลับมารักตัวเอง |
| `munjai.title` | Meet N’Munjai | รู้จักน้องมั่นใจ |
| `munjai.intro` | A bright little girl with a warm smile, here to bring back the girl who liked herself before the world taught her otherwise. | เด็กหญิงตัวน้อยผู้สดใสพร้อมรอยยิ้มอบอุ่น ที่ชวนให้เรากลับไปหาเด็กหญิงคนนั้น คนที่เคยรักตัวเองก่อนที่โลกจะสอนให้คิดต่างออกไป |
| `munjai.nameMeaning` | Her name means confidence. A little of that lives in you, too. | ชื่อของน้องคือ “มั่นใจ” และความมั่นใจเล็ก ๆ นั้นก็อยู่ในตัวคุณเหมือนกัน |
| `munjai.story` | She loves trying new looks and is always herself. Start with her gingham dress, then see where your imagination takes her. | น้องชอบลองลุคใหม่ ๆ และยังเป็นตัวเองเสมอ เริ่มจากเดรสลายตารางของน้อง แล้วลองแต่งต่อในแบบที่คุณชอบ |
| `munjai.customize` | custom your own n’munjai | แต่งน้องมั่นใจในแบบของคุณ |
| `munjai.wardrobe` | A little dress-up, a little you | แต่งให้น้อง เติมความเป็นคุณ |
| `munjai.instructions` | Pick a style, then a color. Every look is another way to be yourself. | เลือกแบบก่อน แล้วค่อยเลือกสี ทุกลุคคืออีกวิธีที่ได้เป็นตัวเอง |
| `munjai.hair` / `.shirt` / `.accessory` | Hair / Outfit / Accessories | ผม / ชุด / เครื่องประดับ |
| `munjai.chooseStyle` / `.chooseColor` | 1. Choose a style / 2. Choose a color | 1. เลือกแบบ / 2. เลือกสี |
| `munjai.reset` | Reset to default | กลับสู่ลุคเริ่มต้น |
| `munjai.resetHint` | Your look stays here until you refresh this page. | ลุคของคุณจะอยู่จนกว่าจะรีเฟรชหน้านี้ |
| `munjai.download.open` | Download your N’Munjai | ดาวน์โหลดน้องมั่นใจของคุณ |
| `munjai.download.heading` | Keep a little confidence | เก็บความมั่นใจเล็ก ๆ ไว้กับคุณ |
| `munjai.download.png` | PNG · transparent background | PNG · พื้นหลังโปร่งใส |
| `munjai.download.jpg` | JPG · cream background | JPG · พื้นหลังสีครีม |
| `munjai.download.save` / `.back` | Download / Back to styling | ดาวน์โหลด / กลับไปแต่งตัว |
| `munjai.draft` | Some outfits and accessories are temporary artwork while N’Munjai’s wardrobe grows. | ชุดและเครื่องประดับบางชิ้นเป็นภาพชั่วคราว ระหว่างที่ตู้เสื้อผ้าของน้องมั่นใจกำลังเติบโต |
| `munjai.noScript` | Meet N’Munjai in her first little look. Enable JavaScript to dress her up and download your character. | รู้จักน้องมั่นใจในลุคเริ่มต้น เปิด JavaScript เพื่อแต่งตัวและดาวน์โหลดน้องในแบบของคุณ |

Status keys use these EN / TH strings: `munjai.loading`: “Getting her look ready…” / “กำลังเตรียมลุคให้น้อง…”; `.ready`: “Ready to make a look of your own.” / “พร้อมสร้างลุคในแบบของคุณแล้ว”; `.changed`: “{category}: {style}, {color}.” / “{category}: {style} สี{color}”; `.changedNone`: “Accessories removed.” / “ถอดเครื่องประดับแล้ว”; `.resetStatus`: “Back to her first little look.” / “กลับสู่ลุคเริ่มต้นของน้องแล้ว”; `.failed`: “That element could not load. Your previous look is still here. Please try again.” / “โหลดชิ้นนี้ไม่สำเร็จ ลุคเดิมของคุณยังอยู่ ลองอีกครั้งได้เลย”; `.initialFailed`: “The dressing room could not load. You can still meet N’Munjai above. Refresh to try again.” / “โหลดห้องแต่งตัวไม่สำเร็จ ยังดูน้องมั่นใจด้านบนได้ รีเฟรชเพื่อลองอีกครั้ง”; `.download.busy`: “Preparing your image…” / “กำลังเตรียมภาพของคุณ…”; `.download.started`: “Your image is ready. Check your downloads.” / “ภาพพร้อมแล้ว ดูได้ในรายการดาวน์โหลด”; `.download.failed`: “Your image could not be prepared. Please try again.” / “เตรียมภาพไม่สำเร็จ ลองอีกครั้งได้เลย”. Do not claim the file was saved to the user’s device.

`munjai.outfitDescription` uses “N’Munjai with {hair}, wearing {shirt}, with {accessory}.” / “น้องมั่นใจ ผม{hair} สวม{shirt} และ{accessory}”; interpolate full translated style/color descriptions and the special no-accessory phrase. Default alt text (`munjai.defaultAlt`) describes the black bob, pink gingham dress, and pink shoes in both languages. Preserve unrelated translations.

## Wardrobe inventory

| Category | Style IDs and EN / TH labels | Color IDs and EN / TH labels |
|---|---|---|
| Hair | `bob`: Bob / ผมบ๊อบ; `braids`: Braids / ผมเปีย; `double-buns`: Double buns / ผมมวยคู่ | `black`: Black / ดำ; `brown`: Brown / น้ำตาล; `lightbrown`: Light brown / น้ำตาลอ่อน; `blond`: Blonde / บลอนด์; `red`: Red / แดง |
| Outfit (`shirt`, retain internal category name) | `gingham-dress`: Gingham dress / เดรสลายตาราง; `collared-dress`: Collared dress / เดรสคอปก; `pinafore`: Pinafore / เอี๊ยมกระโปรง | `pink`: Pink / ชมพู; `mint`: Mint / มิ้นต์; `cream`: Cream / ครีม |
| Accessories | `none`: None / ไม่ใส่เครื่องประดับ; `bow`: Bow / โบ; `headband`: Headband / ที่คาดผม | Same `pink`, `mint`, `cream`; `none` has no color or artwork |

Use keys `munjai.style.<id>` and `munjai.color.<id>` for every entry. Default outfit is `{hair:{style:'bob',color:'black'},shirt:{style:'gingham-dress',color:'pink'},accessory:{style:'none',color:null}}`. All three outfits are complete garments covering the base underdress; the default has visible gingham, puff sleeves, and lace hem. Accessories and garments are temporary, flat illustrations that sit comfortably beside the supplied hair. Do not generate replacement hair or recolor it using CSS filters.

There are 15 hair variants × 9 garment variants × 7 accessory states = **945 valid looks**. Preserve all 15 source hair files unchanged. Source-to-deployment mapping:

- `Black_munjai.png`, `Brown_munjai.png`, `Lightbrown_munjai.png`, `Blond_munjai.png`, `Red_munjai.png` → `assets/images/nmunjai/hair/bob-<color>.png`.
- `Braids_<color>.png` → `assets/images/nmunjai/hair/braids-<color>.png`.
- `Muay_<color>.png` → `assets/images/nmunjai/hair/double-buns-<color>.png`.

Inspected all file headers: all are 2048×2048 ARGB PNGs with transparent corner pixels; viewed one representative of each style. Their transparent padding is substantial. A style-only thumbnail needs its own view crop; simply shrinking the full transparent source will make the hair look tiny.

## Artwork and rendering contract

Retain the existing **794×776 logical stage** and existing generated `base.png` provisionally. Fit the supplied hair onto that base using explicit layer placement rectangles `{x,y,width,height}` in stage coordinates. Determine those rectangles by visual fitting during the artwork task and record them; use one placement per style shared across its five colors. Keep the full source PNG bytes and alpha intact. If the base cannot fit all three styles, use the imagegen skill/tool to edit a derived base, preserving the supplied face/identity, then recheck every style. The default’s identity must match the new brief.

Render order: optional `hair-back` → `body` → `shirt` → `hair-front` → optional `accessory`. The supplied hair is a single cutout per variant; do not require nonexistent back-layer files. Use a front layer initially and add a registered back layer only if actual occlusion needs it. Full-stage garments and accessories use placement `{x:0,y:0,width:794,height:776}`. All SVG art must be self-contained, with no external fonts, styles, or linked images.

`thumbnailSrc` points to a dedicated element-only SVG or unchanged hair PNG; `thumbnailViewBox:{x,y,width,height}` crops transparent margins for the choice card, independently of stage placement. A thumbnail must never include the body, another element, or a complete outfit. Maintain transparent holes and skin visibility in the composed character, with no hair/base gaps, uncovered underdress, displaced sleeves, or facial obstruction. Do not independently stretch a character part to an arbitrary tile aspect ratio.

Create `assets/images/nmunjai/default-look.png` from the same default layer composition for the first screen and no-JavaScript fallback. Keep `nongmunjai.png` and `draft-reference.png` unchanged as historical source references, but stop using the green outfit as the page’s default. Keep catalog `artworkStatus:'draft'` until the owner approves final artwork.

## Export behavior

- Export the current committed character using the exact same ordered layers and placement rectangles as the preview. Exclude controls, shadows/orbits, introduction, text, logo, and draft note.
- Both formats are **1588×1552 pixels** (2× the logical stage). PNG has a transparent background; JPG uses **`#fff5d0`** and quality **0.92**.
- Files are **`my-nmunjai.png`** and **`my-nmunjai.jpg`** with MIME types `image/png` and `image/jpeg`. Decode every image before drawing; render self-contained local assets only.
- Disable finishing/download while a selection is pending or initial art is unavailable. During export, freeze outfit/category/reset controls and prevent duplicate downloads; restore them on success or error. Capture an immutable outfit snapshot when Download is pressed.
- Treat image decode failure, canvas/context unavailability, a null encoding result, unsupported MIME output, or a thrown exception as failure. Keep the outfit, announce a translated error, and enable retry. Create the object URL only for a valid Blob; clean it up after download dispatch with a deferred cleanup that lets the browser consume the URL.
- Download is local; do not upload the image or create a public link. Native mobile browser download behavior requires manual confirmation on available devices; record any device that was not tested.

## Accessibility, resilience, and scope

Use native radio inputs for style, color, and format; labeled fieldsets; visible keyboard focus; at least 44×44 CSS-pixel targets; named swatches; a single accessible preview image; and a polite status region outside hidden controls. Moving between category/style/color must not recreate the focused input. Focus the editor/format heading only on explicit open actions and return to the corresponding trigger when backing out of the format chooser.

Keep EN/TH support through `freshher:languagechange` and `freshher.language`, current Montserrat and ChulaNarak fonts, and brand tokens `#fff5d0`, `#92b7a1`, `#f490b1`, `#294337`. No-JavaScript visitors see the complete default illustration and introduction; customization/download controls are revealed only when initialization succeeds. Preserve direct routes, shared generated header/footer regions, Home and Contact behavior, and reduced-motion support.

Acceptance requires all 15 supplied hair variants reachable, all 945 catalog combinations valid, style/color independence, matching default and Reset, isolated option art, correct downloaded pixels and MIME types, recoverable errors, latest-selection-wins behavior, and responsive bilingual/keyboard use. Automated checks establish behavior and files; visual inspection establishes artwork fit.

## Review boundary

This document and the companion plan are proposals prepared in response to the owner’s planning-only request. Only the black-bob/gingham default has received an additional explicit answer. The three-category inventory, pink default, copy, output dimensions/backgrounds, and layout remain reviewable choices. Do not implement, create assets, install dependencies, publish, or change product files until the owner reviews the proposal and authorizes execution.
