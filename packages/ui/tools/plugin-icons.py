#!/usr/bin/env python3
"""
A DPF piece's icon files from its SVG (packages/ui/icons/<name>.svg), as the suite's pieces have them:

  <plugin>/Resources/icon.png                          1024, the rounded tile with clear corners (the Mac app)
  <plugin>/apple/Assets.xcassets/AppIcon.appiconset/   <name>-<px>.png, full-bleed on the paper colour, no
                                                       border (iPadOS rounds them itself), every size the
                                                       catalogue's Contents.json names

Draws with render-icon.py (Pillow). Run it again after choosing another icon:

  python3 packages/ui/tools/plugin-icons.py packages/ui/icons/practise.svg plugins/practise-dpf practise
"""
import json
import os
import re
import sys
import tempfile

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib.util

spec = importlib.util.spec_from_file_location("render_icon", os.path.join(os.path.dirname(os.path.abspath(__file__)), "render-icon.py"))
render_icon = importlib.util.module_from_spec(spec)
spec.loader.exec_module(render_icon)

PAPER = (0xF5, 0xF2, 0xEB)


def main(svg, plugin, name):
    text = open(svg, encoding="utf-8").read()
    with tempfile.TemporaryDirectory() as tmp:
        rounded = os.path.join(tmp, "rounded.png")
        render_icon.render(svg, rounded, 1024)
        os.makedirs(os.path.join(plugin, "Resources"), exist_ok=True)
        Image.open(rounded).save(os.path.join(plugin, "Resources", "icon.png"))
        # Full-bleed: the tile's two rects (the paper and its border) become one square of paper.
        tiles = re.findall(r'\s*<rect x="16" y="16" width="992" height="992" rx="208"[^>]*/>', text)
        # The suite's paper tile is two rects (the paper and its border); a dark tile (Swoop's) is one rect, filled
        # with its own colour, which the full-bleed square takes.
        if len(tiles) not in (1, 2):
            raise SystemExit(f"{svg}: not a suite tile (one or two rounded rects), cannot make it full-bleed")
        fill = "#f5f2eb"
        if len(tiles) == 1:
            m = re.search(r'fill="(#[0-9a-fA-F]{6})"', tiles[0])
            fill = m.group(1) if m else fill
        square = text
        for t in tiles:
            square = square.replace(t, "", 1)
        square = square.replace("1024\">", f'1024">\n  <rect x="0" y="0" width="1024" height="1024" fill="{fill}"/>', 1)
        flat_svg = os.path.join(tmp, "square.svg")
        open(flat_svg, "w", encoding="utf-8").write(square)
        flat = os.path.join(tmp, "square.png")
        render_icon.render(flat_svg, flat, 1024)
        big = Image.new("RGB", (1024, 1024), tuple(int(fill[i:i + 2], 16) for i in (1, 3, 5)))
        im = Image.open(flat).convert("RGBA")
        big.paste(im, (0, 0), im)
        cat = os.path.join(plugin, "apple", "Assets.xcassets", "AppIcon.appiconset")
        contents = json.load(open(os.path.join(cat, "Contents.json"), encoding="utf-8"))
        for old in os.listdir(cat):
            if old.endswith(".png"):
                os.remove(os.path.join(cat, old))
        for img in contents["images"]:
            size = float(img["size"].split("x")[0]) * float(img.get("scale", "1x").rstrip("x"))
            px = int(round(size))
            img["filename"] = f"{name}-{px}.png"
            out = os.path.join(cat, img["filename"])
            if not os.path.exists(out):
                big.resize((px, px), Image.LANCZOS).save(out)
        json.dump(contents, open(os.path.join(cat, "Contents.json"), "w", encoding="utf-8"), indent=2)
        open(os.path.join(cat, "Contents.json"), "a", encoding="utf-8").write("\n")
    print(f"wrote {plugin}/Resources/icon.png and the iPad's icons in {cat}")


if __name__ == "__main__":
    if len(sys.argv) != 4:
        raise SystemExit(__doc__)
    main(*sys.argv[1:])
