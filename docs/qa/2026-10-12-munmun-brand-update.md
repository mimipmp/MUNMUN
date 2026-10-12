# MUNMUN brand update — 12 October 2026

Owner request: rename FreshHer to MUNMUN; cream `#fff5d0`, mint `#92b7a1`, pink `#f490b1`; English Montserrat and Thai Itim; connect supplied signup and Instagram destinations. This supersedes the initial branding in the 5 October design brief and QA records.

## Changes

- English fallback HTML, both dictionaries, metadata, wordmarks, captions, copyright, and console/server labels use MUNMUN.
- Cream page surfaces, mint primary buttons/product surround/footer, and pink accents use the supplied colors. Dark green `#294337` gives normal-text contrast of approximately 9.85:1 on cream, 4.87:1 on mint, and 4.85:1 on pink.
- Local Montserrat variable and Itim regular TTFs with their OFL licenses are included in `assets/fonts/`. English/Thai selection chooses the corresponding font; Latin wordmarks and language controls retain Montserrat. Font MIME support added to the preview server.
- Both signup anchors point to `https://forms.gle/b1r7oMwq2Vp2qRbp6`; Instagram retains the exact owner URL `https://www.instagram.com/munmun.girls?obrf=eXlpcmgzZGFlMTdu`. These open in a new tab with `noopener noreferrer`; bilingual signup disclosure updates correctly.
- Existing storage/event/fragment identifiers remain compatible. Contact and TikTok remain explicitly unavailable; ten image placeholders remain labeled.

## Verification

- Existing missing-destination tests first failed with the old configuration, then passed after connecting the two supplied destinations.
- `node --test --test-isolation=none`: 20 tests pass.
- `node scripts/check-content.mjs`: all 75 English/Thai keys and markup hooks resolve.
- `node scripts/check-release.mjs`: expected exit 1 with 12 issues: contactEmail, tiktokUrl, ten placeholder slots.
- Real in-app browser: English/Thai at 320/390/768/1440px without horizontal page overflow. Computed body font changes Montserrat → Itim; Thai mobile typography and English desktop were visually inspected. No old brand remains in visible page text. No captured application warnings/errors.
- Exact hrefs, new-tab protections, and localized disclosures inspected; no external form submitted. Actual account/form access was not tested independently.
- Font files and local HTML returned HTTP 200. Sandbox socket restrictions initially prevented preview access; restarting the localhost-only server outside that socket restriction restored browser access. No firewall or system security setting was changed.
- Independent read-only review confirmed valid font containers/declarations, correct supplied links, contrast, tests, and no important regressions.

Screenshots: `output/playwright/munmun-english-desktop.jpg`, `munmun-en-mobile.jpg`, and `munmun-th-mobile.jpg`. Earlier FreshHer screenshots/QA remain historical evidence, not the current branding.

Native-device/200% zoom/OS motion/screen-reader checks from the original release checklist remain pending. Final logo/images, contact/TikTok, copy approval, and hosting/publication remain owner inputs. No website was published in this update.

## Footer follow-up — contact and TikTok complete

Owner supplied contact wearesheeo@gmail.com and TikTok https://www.tiktok.com/@sheeo55?_r=1&_t=ZS-9AUPJU3EV9U. All four destinations are now configured. Removed every footer Link coming soon label from the HTML; actual footer anchors also work in the English fallback before JavaScript loads.

Verification:20tests pass;75-key content check passes; release checker now reports only10 image slots. Real browser inspected mailto contact, exact TikTok query string, active Instagram, no aria-disabled on these links, and zero footer.unavailable markup. No email was sent or social account changed. README current status updated.
