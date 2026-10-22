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
