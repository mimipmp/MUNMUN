# Supplied MUNMUN Brand Assets

Imported 22 October 2026. The original AI remains untouched outside the deploy payload.

## Product logo

Source: `D:\Mimi\3rd year\(SHE)EO\Website\munmun_logo.ai` (the request's `mumum_logo.ai` spelling refers to this supplied file).

The PDF-compatible, single A4 artboard was rasterized at scale 4 with an alpha background, cropped using alpha bounds, and fitted without distortion into a centered 984×984px area on a 1024×1024 transparent master (20px safety padding). Its opaque cream circle and green/pink lettering are preserved. No cream-color masking, redrawing, or palette recoloring was applied. PNG icons were downsampled from that master.

Development exporter: `scripts/export-brand-logo.py`, using PDFium/Pillow; no website runtime dependency. Root-relative image/icon paths work from all three destinations. The 44px header and 96px footer use the full supplied badge. At 16px the two colored letter rows remain a brand cue; individual letters are inherently small. A future simplified icon would require an owner-supplied/approved mark.

Re-export in PowerShell with the bundled Python runtime:

```powershell
& 'C:\Users\prima\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' scripts/export-brand-logo.py --source 'D:\Mimi\3rd year\(SHE)EO\Website\munmun_logo.ai'
```

Tools: pypdfium2 5.14.0; Pillow 12.3.0.

Source SHA-256: `55e3b52461eaea938ae6a88f47e3750e8bef8dadadbc2382f40cf9ba3098c5e3`

| Export | Pixels | SHA-256 |
| --- | --- | --- |
| `munmun-logo.png` | 1024×1024 | `b17b0a3db78583ebaae8a5552487154b806bbedf49e5c752ebc565a350bc9202` |
| `favicon-16.png` | 16×16 | `39f4f5ac0c4e97ef14895f8b8dd4388a5550e7bd8b7e9ebcfc11a1f894cb1975` |
| `favicon-32.png` | 32×32 | `e4a4ab00461a75777d4b758d35ab5273e9ba706948da9a6bd68f884c0bab2090` |
| `apple-touch-icon.png` | 180×180 | `4eaaf1740f3244488f0680fd29157bcf8317e534566c528aec2728565e8445be` |

## ChulaNarak Thai fonts

Source: `D:\Mimi\3rd year\(SHE)EO\Website\TH Font`. Complete supplied tree copied unchanged into `assets/fonts/chulanarak/`, including all three readmes. No readme redirects were followed. Original TTFs are used directly, without conversion/subsetting. Local faces: Regular 400 normal, Bold 700 normal, Italic 400 italic; font-display swap; CSS face size-adjust 130% to compensate for the smaller design metrics; Tahoma/sans-serif fallback. At nominal 16px, unadjusted sample Thai ink measured 13px versus Tahoma 16px, motivating a display-only adjustment; font bytes remain unchanged. English remains Montserrat.

**Public-hosting permission remains a release prerequisite.** The embedded notice below includes redistribution and commercial-distribution conditions. No permission grant is inferred from download availability or the embedding flag, and no external permission inquiry has been sent. Preserve the supplied archive structure/files and this notice.

| Supplied relative path | SHA-256 |
| --- | --- |
| `ChulaNarak Bold/ChulaNarak Bold.ttf` | `59b96dbaed8fc27c0c21115f4656dd28c388bab6fd340cb9a5371d0f6f334542` |
| `ChulaNarak Bold/readme.html` | `88aa42553c716a868f2cb944f10e903066f31d213a760981e55d3d5bad48a4f1` |
| `ChulaNarak Italic/ChulaNarak Italic.ttf` | `fd378d9b936b66c104e95d27488367b735143f833ed3703767e5d6fb22a8f08f` |
| `ChulaNarak Italic/readme.html` | `88aa42553c716a868f2cb944f10e903066f31d213a760981e55d3d5bad48a4f1` |
| `ChulaNarak Regular/ChulaNarak Regular.ttf` | `204d6e02bc71d4f95af0443f11edfacdbc434c903ffc304d4b44e1c6b4907e41` |
| `ChulaNarak Regular/readme.html` | `88aa42553c716a868f2cb944f10e903066f31d213a760981e55d3d5bad48a4f1` |

### Embedded notice (name table, license text)

```text
LICENSE
 
This font program is the property of Thai Electronic Publishing Club 
(TEPC).
It is distributed as copyrighted freeware. You may use this font 
program
without any charge and may distribute it, as is, to others only if the
complete font archive remains unchanged and all files are distributed
together.
Commercial distribution of this font program is restricted without 
prior
written permission. If you wish to distribute this font program
commercially, contact TEPC (tepclub@tepclub.com) for details on 
obtaining a
license.
You may not rent or lease the font program, nor may you modify, adapt,
translate, reverse engineer, decompile, or disassemble the font program 
in
any way. You may not make derivative fonts from this font program.
THE FONT PROGRAM AND RELATED FILES ARE PROVIDED "AS IS" AND WITHOUT 
WARRANTY
OF ANY KIND. NO GUARANTEES ARE MADE THAT THIS FONT PROGRAM WILL WORK AS
EXPECTED OR WILL BE DEVELOPED FURTHUR IN ANY SPECIFIC WAY. THERE IS NO 
OFFER
OR GUARANTEE OF TECHNICAL SUPPORT.
Copyright 2004 Thai Electronic Publishing Club.
```
