# Home routine verification — 26 October 2026

Implemented the approved Press, Comb, Fresh sequence with matching Thai labels and descriptions. Saved English HTML matches the dictionaries. Exactly three cards and the original `step-press`, `step-brush`, `step-go` asset slots remain. The seven other original Home sections retain their historical-content checks. Usage art remains labeled placeholders.

RED: new routine test failed on the old heading/steps. GREEN: 58/58 full Node tests passed using `node --test --test-isolation=none` with local loopback permission. `check-content.mjs` and `sync-site-chrome.mjs --check` passed. Release check retained exactly the 11 existing placeholder/draft-art issues.

Edge verified 320, 390, 768, 1440, and effective 200% desktop-layout width (720px), each in EN/TH: exact order, deep link, no horizontal overflow, readable labels, and three-card structure. No-JavaScript English fallback passed. Screenshots under ignored `output/playwright/home-routine/{390,1440}-{en,th}.png` were captured for layout review. No dependencies installed, no publication performed.
