#!/usr/bin/env python3
"""
A small stand-in for PDMX, for testing the pipeline without the download:
a PDMX.csv and simple two-part pieces (a melody over a bass, on I-IV-V-I and
ii-V-I progressions), some by listed composers and some not.

    python tools/scores/fixture.py build/scores-test/pdmx [n=60]

The pieces are made by rule, so a model trained on them proves the plumbing,
never the music.
"""
from __future__ import annotations

import csv
import random
import struct
import sys
from pathlib import Path

PROGS = [[0, 5, 7, 0], [2, 7, 0, 0], [0, 9, 5, 7]]
WHO = ["Ludwig van Beethoven", "Traditional", "J.S. Bach", "Scott Joplin", "John Williams", "Jean Sibelius", "Wolfgang Amadeus Mozart"]


def vlq(n: int) -> bytes:
    out = [n & 0x7F]
    n >>= 7
    while n:
        out.append((n & 0x7F) | 0x80)
        n >>= 7
    return bytes(reversed(out))


def track(events: list[tuple[int, bytes]]) -> bytes:
    events.sort(key=lambda e: e[0])
    body, last = b"", 0
    for t, msg in events:
        body += vlq(t - last) + msg
        last = t
    body += b"\x00\xff\x2f\x00"
    return b"MTrk" + struct.pack(">I", len(body)) + body


def piece(r: random.Random, num: int) -> bytes:
    tpq, bars = 96, 8
    prog = r.choice(PROGS)
    key = r.randrange(12)
    mel, bass = [], []
    p = 72 + key % 6
    for b in range(bars):
        root = (key + prog[b % 4]) % 12
        tones = [root, (root + 4) % 12, (root + 7) % 12]
        for k in range(num):
            bp = 36 + (root + [0, 7, 4, 7][k]) % 12
            bass.append(((b * num + k) * tpq, (b * num + k + 1) * tpq - 10, bp))
        t = b * num * tpq
        while t < (b + 1) * num * tpq:
            d = r.choice([tpq // 2, tpq // 2, tpq, tpq])
            cands = [q for q in range(p - 5, p + 6) if q % 12 in tones and q != p] or [p + 2]
            p = r.choice(cands)
            mel.append((t, t + d - 5, p))
            t += d
    meta = [(0, b"\xff\x58\x04" + bytes([num, 2, 24, 8]))]
    t1 = meta + [(s, bytes([0x90, q, 90])) for s, _, q in mel] + [(e, bytes([0x80, q, 0])) for _, e, q in mel]
    t2 = [(s, bytes([0x91, q, 80])) for s, _, q in bass] + [(e, bytes([0x81, q, 0])) for _, e, q in bass]
    return b"MThd" + struct.pack(">IHHH", 6, 1, 2, tpq) + track(t1) + track(t2)


def main() -> None:
    root = Path(sys.argv[1] if len(sys.argv) > 1 else "build/scores-test/pdmx")
    n = int(dict(a.split("=") for a in sys.argv[2:] if "=" in a).get("n", 60))
    r = random.Random(1)
    (root / "mid" / "0").mkdir(parents=True, exist_ok=True)
    with open(root / "PDMX.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["path", "mid", "title", "composer_name", "artist_name", "license_conflict", "subset:rated_deduplicated"])
        for i in range(n):
            name = f"./mid/0/piece{i}.mid"
            (root / name).write_bytes(piece(r, r.choice([3, 4, 4])))
            w.writerow([f"./data/{i}.json", name, f"Piece {i}", WHO[i % len(WHO)], "", "False", "True"])
    print(f"wrote {n} pieces to {root}")


if __name__ == "__main__":
    main()
