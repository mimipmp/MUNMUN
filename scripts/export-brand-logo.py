"""Export the supplied PDF-compatible Illustrator badge; development use only.

Requires pypdfium2 and Pillow (available in the bundled Codex Python runtime).
The original artwork, including its opaque cream circle, is preserved.
"""

import argparse
import hashlib
import json
from pathlib import Path

import pypdfium2 as pdfium
from PIL import Image, ImageOps


def convert_brand_logo(source: Path, output_dir: Path) -> dict[str, tuple[int, int]]:
    with pdfium.PdfDocument(source) as document:
        if len(document) != 1:
            raise ValueError("Expected one Illustrator artboard/page.")
        page = document[0]
        bitmap = page.render(scale=4, fill_color=(0, 0, 0, 0))
        artwork = bitmap.to_pil().convert("RGBA").copy()
        bitmap.close()
        page.close()
    bounds = artwork.getchannel("A").getbbox()
    if not bounds:
        raise ValueError("The supplied artboard has no visible artwork.")
    cropped = artwork.crop(bounds)
    fitted = ImageOps.contain(cropped, (984, 984), Image.Resampling.LANCZOS)
    master = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    master.alpha_composite(fitted, ((1024 - fitted.width) // 2, (1024 - fitted.height) // 2))
    exports = {"munmun-logo.png": 1024, "favicon-16.png": 16, "favicon-32.png": 32, "apple-touch-icon.png": 180}
    output_dir.mkdir(parents=True, exist_ok=True)
    for name, size in exports.items():
        master.resize((size, size), Image.Resampling.LANCZOS).save(output_dir / name, optimize=True)
    return {name: (size, size) for name, size in exports.items()}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", required=True, type=Path)
    parser.add_argument("--output-dir", type=Path, default=Path("assets/images/brand"))
    args = parser.parse_args()
    sizes = convert_brand_logo(args.source, args.output_dir)
    print(json.dumps({
        "source": str(args.source), "sourceSha256": hashlib.sha256(args.source.read_bytes()).hexdigest(),
        "outputs": {name: {"size": size, "sha256": hashlib.sha256((args.output_dir / name).read_bytes()).hexdigest()} for name, size in sizes.items()},
    }, indent=2))
