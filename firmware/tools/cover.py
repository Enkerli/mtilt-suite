# SPDX-License-Identifier: CC0-1.0
# Cover for a Cardenza firmware: a screenshot at 4x, framed, the name and a line under it in the firmware's 5x7 font.
# python3 cover.py font5x7.h shot.png out.png "Name" "subtitle" R,G,B  (background from the shot's corner)
import re, sys
from PIL import Image, ImageDraw
font_h, shot, out, name, sub, accent = sys.argv[1:7]
accent = tuple(int(c) for c in accent.split(','))
glyphs = {}
for m in re.finditer(r"\{'(\\.|.)', \{([^}]*)\}\}", open(font_h).read()):
    ch = m.group(1).encode().decode('unicode_escape')
    glyphs[ch] = re.findall(r'"([.#]{5})"', m.group(2))
img = Image.open(shot).convert('RGB')
bg = img.getpixel((1, 1))
W, H = 1280, 720
cover = Image.new('RGB', (W, H), bg)
big = img.resize((img.width * 4, img.height * 4), Image.NEAREST)
x0, y0 = (W - big.width) // 2, 40
d = ImageDraw.Draw(cover)
d.rectangle([x0 - 6, y0 - 6, x0 + big.width + 5, y0 + big.height + 5], outline=(60, 52, 64), width=6)
cover.paste(big, (x0, y0))
def text(x, y, s, colour, scale):
    for c in s:
        g = glyphs.get(c, glyphs.get(c.upper(), glyphs[' ']))
        for r, row in enumerate(g):
            for k, px in enumerate(row):
                if px == '#': d.rectangle([x + k * scale, y + r * scale, x + (k + 1) * scale - 1, y + (r + 1) * scale - 1], fill=colour)
        x += 6 * scale
    return x
right = text(80, 612, name, accent, 9)
text(right + 40, 636, sub, (236, 230, 234), 4)
cover.save(out)
