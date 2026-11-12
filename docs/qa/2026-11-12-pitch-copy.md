# Final pitch copy alignment — 12 November 2026

The owner requested revised website text consistent with `(SHE)EO_MUNMUN Final Pitching.pdf` and selected the pitch slogan as the main headline: **From oily hair to confidence / เปลี่ยนผมมัน เป็นมั่นใจ**.

Work is based on `origin/main` at `4dd1e5d`, including the selected homepage photos and revised N’Munjai outfits. The original 3D feature branch remains intact. The copy revision is on `codex/pitch-aligned-copy`.

## Source and editorial decisions

The 104-page deck was read locally at `D:\Mimi\3rd year\(SHE)EO\(SHE)EO_MUNMUN Final Pitching.pdf`. Relevant slides were also rendered for visual verification; the PDF was not added to the repository or uploaded.

| Website area | Pitch basis | Result |
| --- | --- | --- |
| Main headline and introduction | 11, 42 | Confidence slogan; oil-control powder and styling together in a refillable brush |
| Everyday problem | 2–10 | Heat, humidity, separate items and multiple application steps |
| Meet MUNMUN and benefits | 11, 15–17 | Oil control + styling, one brush to carry, refill the chamber and keep the brush |
| How It Works | 12–14, 45 | Press. Comb. Fresh.; release powder, spread while brushing, carry on with confidence |
| 3D section | 45–46 | Explain the powder chamber, dispensing mechanism and brush as prototype components |
| Everyday moments | 18–19 | Office and university routines; commuting, meetings, classes and social plans |
| Our Story and waitlist | 71–72, 45 | Convenience, confidence and more time for life; continued product development |
| N’Munjai introduction | 32–34, 74 | Her name means confidence; try different looks while remaining yourself |

Updated 42 existing copy keys per language, corresponding English static HTML, page metadata and the mascot customization button. The Thai hero uses `text-wrap: pretty` to keep “เปลี่ยนผมมัน” together in the checked layouts. Existing photos, model assets, navigation and interactive behavior are retained.

The site continues to say the prototype is in development. Investor projections, future retail plans and provisional dates/prices were not converted into current shopping offers. The Press instruction no longer promises a fixed single-press dose, consistent with the deck’s remaining dose-consistency validation work.

## Verification

- Baseline: 94/94 Node tests passed before editing.
- Final Node suite: 94/94 passed.
- Content validation: all 208 English/Thai keys resolve across three pages.
- Shared header/footer and Home social HTML synchronization checks passed.
- Copy/layout QA: 24/24 Edge profiles passed across Home and N’Munjai at 320, 390, 768 and 1440 CSS pixels, in English/Thai and English without JavaScript. Rendered copy and metadata match the translations; no clipped text, horizontal overflow or uncaught page errors. Desktop/mobile screenshots were visually inspected.
- 3D browser regression: 18/18 passed, including scroll reversal, rotation, restoration, touch gestures, language changes and failures/retry.
- Whole-site browser QA: 225/226 passed. `iPad Mini no unexpected errors or missing assets` failed because the external TikTok player returned HTTP 429. No host-page error or missing local asset caused that failure. Repeated live embed requests were avoided after the rate limit.
- Release check: one existing blocker remains, the draft N’Munjai supporting body. No copy-related release issue.

Browser logs, the 24-profile report, screenshots and local source renderings are ignored under `output/playwright/pitch-copy/`. The historical section-comparison test now allows revised translated wording while continuing to guard translation hooks, section order, image slots, actions and deep links. Existing wording assertions were updated to the owner’s selected headline and revised instructions; no new application logic was added.
