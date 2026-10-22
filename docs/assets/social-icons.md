# Channel icons

Instagram and TikTok are recognizable SVG marks vendored from Simple Icons, revision `c71c69e3a27e4436936b831c72643e6513b9f49b`, retrieved on 22 October 2026:

- [Instagram source](https://raw.githubusercontent.com/simple-icons/simple-icons/c71c69e3a27e4436936b831c72643e6513b9f49b/icons/instagram.svg) → `assets/icons/instagram.svg`.
- [TikTok source](https://raw.githubusercontent.com/simple-icons/simple-icons/c71c69e3a27e4436936b831c72643e6513b9f49b/icons/tiktok.svg) → `assets/icons/tiktok.svg`.
- [Upstream license](https://raw.githubusercontent.com/simple-icons/simple-icons/c71c69e3a27e4436936b831c72643e6513b9f49b/LICENSE.md) copied to `assets/icons/SIMPLE-ICONS-LICENSE.txt`.

Path geometry is unchanged; a root fill of `#294337` matches the website's readable ink color. The envelope in `assets/icons/email.svg` is a local code-authored UI symbol. No runtime icon package, font, or CDN is used. These platform marks identify destination channels; they do not replace the MUNMUN product logo.

Icons are decorative inside actions named with visible platform text. Preserve 24px intrinsic display dimensions and at least 44px target areas. The footer keeps visible platform captions so an icon-load failure does not leave an unexplained blank control. `getContactChannels()` is the shared icon/destination descriptor source for Contact Us and the social footer.
