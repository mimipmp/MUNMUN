# N’Munjai customization and downloads — 26 October 2026

Owner approved implementation of the 26 October design/plan. Native implementation on `codex/nmunjai-customization`, forked from `codex/brand-assets-home-flow` at `16045fd`.

## Delivered behavior

- Confidence-focused English/Thai introduction and complete default: black bob, pink gingham with doll sleeves and lace hem, pink shoes, no accessory.
- Explicit customization button; isolated Hair/Outfit/Accessories thumbnails; style then color; native radio/keyboard controls; independent choices; Reset and language preservation.
- All 15 original hair files copied unchanged, 9 temporary garment and 6 accessory variants, layerless None: 945 valid looks. Existing generated base fits without editing it. Source hashes are in `docs/assets/nmunjai-hair-sha256.json`.
- Local PNG/JPG downloads of the committed character at 1588×1552. PNG alpha is preserved; JPG uses #fff5d0 at quality 0.92. Controls, text, background decorations, and logo are excluded. Export and loading failures preserve choices; pending requests and duplicate export activation are guarded.

## Automated evidence

Node `v24.22.1`; no new dependencies installed. Full suite: **57/57 passed** using `node --test --test-isolation=none` with local loopback permission. The restricted sandbox alone denies the HTTP integration test with `connect EACCES`; the permitted run passes. Content validation covers **3 pages / 157 EN/TH keys**; shared markup synchronization passes. Release check retains **11 pre-existing issues**: ten homepage image placeholders and temporary mascot artwork, with no missing wardrobe/default/thumbnail files or translation issues.

Edge browser runner uses the existing external development-only Playwright library:

```powershell
$env:MUNJAI_PLAYWRIGHT_MODULE = 'C:\Users\prima\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules\playwright'
node scripts/check-nmunjai-browser.mjs
```

**17 browser groups passed:**

1. Default introduction precedes explicit customization; focus enters the editor.
2. Options contain isolated elements; style controls precede colors.
3. Every supplied hair variant loads without changing the garment.
4. Style retains color; categories remain independent; None removes accessory/color controls.
5. English/Thai and native keyboard changes retain outfit and focused input.
6. Reselecting the committed color cancels a held obsolete image request.
7. Reset cancels pending changes and restores the approved default.
8. Initial/subsequent load failures preserve default/committed art and restore controls.
9. First-screen default and editable-default PNG are pixel-identical.
10. Actual PNG/JPG download events have exact filenames, MIME signatures, dimensions, and backgrounds; pixels match an independently composed reference from preview placements (lossless PNG, bounded JPG error).
11. Forced null canvas encoding produces no download and remains retryable.
12. Held encoding locks Reset, prevents duplicate downloads, preserves the snapshot, and returns focus on Back.
13. All 30 artwork variants and four hair/accessory overlap cases load into a contact sheet.
14. Both languages and export pane fit 320/390/768/1024/1440px; effective 200% layout and reduced motion work.
15. No-JavaScript default and denied-localStorage language/editor fallback work.
16. Mobile Home/mascot links and Back/Forward retain direct-route behavior.
17. Normal interactions produce no uncaught page errors or missing HTTP assets.

The domain tests enumerate all **945** valid looks and ordered layer descriptors; the browser renders all 15 supplied hair variants and the contact sheet’s garment/accessory variants. This is not a claim that every one of 945 compositions received individual visual review.

## Visual evidence and artwork contract

Ignored artifacts: `output/playwright/nmunjai/2026-10-26/`. Includes `intro-desktop.png`, `editor-desktop.png`, `all-artwork.png`, bilingual `390-*.png` and `1440-*.png`, `no-javascript.png`, and actual `my-nmunjai.png` / `.jpg` samples.

Inspected the default, full artwork contact sheet, and Thai mobile layout. Hair fits the face across all styles; garments cover the underdress; selected elements are legible without the body in thumbnails; bow/headband remain above hair. Source padding is preserved and cropped only in the thumbnail viewport. A browser regression caught decorative SVG bounds intercepting category clicks: clipping the SVG viewport and making it pointer-transparent fixed the actual failing click path.

Full-stage placement is (0,0,794,776). Hair rectangles are bob (-162,-160,1100,1100), braids (-235,-260,1210,1210), double buns (-238,-288,1260,1260). The catalog records exact thumbnail viewBox crops and variants. Canvas export multiplies each coordinate by two; its default output recreates `assets/images/nmunjai/default-look.png`.

## Practical limits

Native Safari/iOS and Chrome/Android saving dialogs were **not tested**: those devices are unavailable here. Edge responsive emulation verifies layout, not native mobile download behavior. Character garments/accessories remain temporary artwork; publication/final-art approval is separate. No merge, remote push, or publication was performed.

Implementation decisions: used a dedicated feature branch in the supplied checkout rather than creating another worktree; used PowerShell/direct Node commands because the skill’s Bash helpers are unavailable; migrated the HTTP test’s old ASCII apostrophe to the approved title. These do not change the approved product behavior.

## Independent final review

Fresh reviewer inspected `16045fd..39c27a03`, the implementation/spec/plan, artwork sheet, Thai mobile screenshot, and test evidence. Verdict: **Ready**, with no Critical, Important, or Minor findings and no behaviors declined as outside scope. Reviewer independently reran all 12 feature tests and directly compared all 15 deployed hair PNGs against their supplied originals; every hash matched. The final committed implementation was also verified with 57/57 Node tests, 17/17 Edge browser groups, content checks, and shared markup checks. Native mobile limits and existing release warnings remain as described above.
