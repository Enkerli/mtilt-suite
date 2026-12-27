#!/usr/bin/env python3
"""Makes docs/assets/screenshots/cardenza.png, the landing card's picture: two Cardenza
screens (Menagerie and Serpe, from docs/cardenza/) scaled up as pixel art on the site's paper.

    python3 tools/cardenza-landing-shot.py docs/cardenza docs/assets/screenshots/cardenza.png
"""
import sys
from PIL import Image, ImageDraw, ImageFilter
root = sys.argv[1]
W, H = 2560, 1600
bg = Image.new("RGB", (W, H), (236, 229, 216))
def screen(path, scale=6):
    im = Image.open(path).convert("RGB")
    return im.resize((im.width * scale, im.height * scale), Image.NEAREST)
def place(img, x, y):
    pad = 28
    frame = Image.new("RGB", (img.width + 2 * pad, img.height + 2 * pad), (24, 26, 30))
    frame.paste(img, (pad, pad))
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(sh)
    d.rounded_rectangle((x + 18, y + 30, x + frame.width + 18, y + frame.height + 30), 40, fill=(40, 30, 20, 90))
    sh = sh.filter(ImageFilter.GaussianBlur(30))
    bg.paste(sh, (0, 0), sh)
    mask = Image.new("L", frame.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, frame.width - 1, frame.height - 1), 36, fill=255)
    bg.paste(frame, (x, y), mask)
a = screen(f"{root}/menagerie/screens/1-subtractive.png")
b = screen(f"{root}/serpe/screens/1-lanes.png")
place(a, 150, 150)
place(b, W - b.width - 56 - 150, H - b.height - 56 - 150)
bg.save(sys.argv[2], optimize=True)
