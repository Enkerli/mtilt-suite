# SPDX-License-Identifier: CC0-1.0
# The takes built into the firmware (its "internal storage"): the suite's sample takes (docs/excerpts/samples/Takes),
# packed into one file the firmware embeds (main/builtin_takes.bin). Run it again when the samples change:
#   python3 tools/pack_takes.py ../../docs/excerpts/samples/Takes main/builtin_takes.bin
# Files over 150 KB stay out (the firmware has to fit beside others): Twirl's sample keeps its MIDI, not Cushion's sound.
# The format: "TAKES1\n", then for each file its path under Takes ("Twirl/<folder>/take.mid") and a NUL, its size
# (4 bytes, little-endian), its bytes; the files in path order.
import os, struct, sys

src, out = sys.argv[1], sys.argv[2]
limit = int(sys.argv[3]) if len(sys.argv) > 3 else 150_000
paths = []
for top, dirs, files in os.walk(src):
    dirs.sort()
    for f in sorted(files):
        if f.startswith('.'):
            continue
        p = os.path.join(top, f)
        if os.path.getsize(p) > limit:
            print('left out (too large):', os.path.relpath(p, src))
            continue
        paths.append(os.path.relpath(p, src).replace(os.sep, '/'))
paths.sort(key=lambda p: p.encode())
with open(out, 'wb') as o:
    o.write(b'TAKES1\n')
    for rel in paths:
        data = open(os.path.join(src, rel), 'rb').read()
        o.write(rel.encode() + b'\0' + struct.pack('<I', len(data)) + data)
print(f'{len(paths)} files, {os.path.getsize(out)} bytes in {out}')
