# Selected homepage photographs — 3 November 2026

The owner selected commuting A, classes A, presentation A, friends B, Fresh A, Comb A, and story B from the 2 November visual shortlist. They reserved both product views and Press for actual MUNMUN photos. Implementation is on local branch `codex/homepage-selected-photos`, based on the completed outfit branch at `f274f20`.

Seven existing Pexels photographs are served locally as optimized WebPs. Only orientation normalization, proportional resizing, compression, and CSS framing were used. No images were generated or generatively edited. The seven files total 676,650 bytes. The source manifest and bundled photo credits retain all original links and photographer names.

All placeholder contents were removed from the seven replaced figures, preserving slot IDs and section order. Intrinsic dimensions, lazy loading, async decoding, and English/Thai alt hooks are set. The routine photographs use cover framing inside the original square cards; lifestyle/story images retain 4:3 frames and the existing alternating curved corners. A short bilingual note identifies the ordinary brushing photograph as illustrative. The story photograph depicts hands together without suggesting the pictured people are MUNMUN founders or customers.

## Verification

- Full Node suite: **94/94 passed**. The updated release expectation failed before replacement, then passed with exactly the three reserved slots left. The historical section comparison still checks surrounding copy/order while allowing approved figure content changes.
- Content validation: **3 pages / 205 English and Thai keys**, all hooks resolve.
- Release checker: **4 existing pending items**, comprising the three deliberately reserved photos and mascot supporting-art approval. No missing images or markup-sync issues.
- `scripts/check-homepage-photos-browser.mjs`: all seven exact photo IDs/paths, decoded dimensions, translated alt text, cropped rendering, absence of placeholder children, and no horizontal overflow pass at 320/390/768/1024/1440px in English and Thai. All seven photos also load without JavaScript. No page exceptions or local HTTP errors occurred. Social providers are fixtures for these photo-specific checks.
- Visual review includes the desktop routine, four everyday moments, brand story, and Thai mobile layout. Section-only screenshots hide floating header/skip-link chrome solely during capture; no product behavior is changed by that screenshot setting.

Reproduce using bundled Node and the existing development-only Playwright module:

```powershell
$photoNode = 'C:\Users\prima\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe'
$env:MUNMUN_PLAYWRIGHT_MODULE = 'C:\Users\prima\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules\playwright'
& $photoNode --test --test-isolation=none
& $photoNode scripts/check-homepage-photos-browser.mjs
& $photoNode scripts/check-content.mjs
& $photoNode scripts/check-release.mjs
```

Artifacts are ignored under `output/playwright/homepage-photos/2026-11-03/`. Native-device rendering is not certified by Edge responsive emulation. The original website files and deployment paths remain static and need no new runtime dependencies. No GitHub push or publication was performed.

## Independent review

A fresh read-only reviewer checked the exact seven selections, manifest/hashes/credits, scoped CSS, bilingual descriptions, and desktop/Thai-mobile crops. No Critical, Important, or Minor findings remained. Their restricted test run was denied localhost on two HTTP integration tests; the final permitted full-suite run passed all 94 tests. Final commercial publication, native-device certification, the three reserved product photographs, and mascot-art approval remain outside this photo integration.
