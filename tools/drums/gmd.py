#!/usr/bin/env python3
"""
The Groove MIDI Dataset (Gillick et al., 2019; CC BY 4.0) as grooves on a
sixteenth grid: for each performance in 4/4, every step's hits on nine kit
pieces, with each hit's loudness and its timing against the step.

    python tools/drums/gmd.py build/gmd/groove [out=build/drums/grooves.jsonl]

`build/gmd/groove` is the unpacked groove-v1.0.0-midionly.zip (README.md).
Each line: {"id", "style", "fill", "split", "bpm", "steps": [[[voice, velocity, offset], ...], ...]}.
"""
from __future__ import annotations

import csv
import json
import sys
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(HERE.parent / "scores"))
import midi  # noqa: E402
from drumspec import STEPS, STYLES, voice_of  # noqa: E402


def groove(path: Path) -> list[list[list[float]]] | None:
    smf = midi.read(path.read_bytes())
    step = smf.tpq / 4
    cells: dict[tuple[int, int], tuple[float, float]] = {}
    for n in smf.notes:
        v = voice_of(n.pitch)
        if v is None:
            continue
        idx = int(round(n.start / step))
        off = (n.start - idx * step) / step
        key = (idx, v)
        if key not in cells or n.vel / 127 > cells[key][0]:
            cells[key] = (n.vel / 127, max(-0.5, min(0.499, off)))
    if not cells:
        return None
    last = max(i for i, _ in cells)
    n_steps = (last // STEPS + 1) * STEPS
    out: list[list[list[float]]] = [[] for _ in range(n_steps)]
    for (i, v), (vel, off) in sorted(cells.items()):
        out[i].append([v, round(vel, 3), round(off, 3)])
    return out


def main() -> None:
    args = [a for a in sys.argv[1:] if "=" not in a]
    kv = dict(a.split("=", 1) for a in sys.argv[1:] if "=" in a)
    root = Path(args[0] if args else "build/gmd/groove")
    out = Path(kv.get("out", "build/drums/grooves.jsonl"))
    out.parent.mkdir(parents=True, exist_ok=True)
    table = root / "info.csv"
    if not table.exists():
        sys.exit(f"{table} isn't there: unpack groove-v1.0.0-midionly.zip first (README.md).")
    why, styles, n = Counter(), Counter(), 0
    with open(out, "w") as o:
        for r in csv.DictReader(open(table)):
            if r["time_signature"] != "4-4":
                why["not in 4/4"] += 1
                continue
            g = groove(root / r["midi_filename"])
            if not g:
                why["no hits"] += 1
                continue
            style = r["style"].split("/")[0]
            o.write(json.dumps({"id": r["id"], "style": style if style in STYLES else "rock", "fill": r["beat_type"] == "fill",
                                "split": r["split"], "bpm": int(float(r["bpm"])), "steps": g}, separators=(",", ":")) + "\n")
            n += 1
            styles[style] += 1
            why["fills" if r["beat_type"] == "fill" else "beats"] += 1
    print(f"wrote {n} grooves to {out}: {dict(why)}")
    print("styles:", ", ".join(f"{s} {c}" for s, c in styles.most_common()))


if __name__ == "__main__":
    main()
