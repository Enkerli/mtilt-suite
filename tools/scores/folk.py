#!/usr/bin/env python3
"""
Folk tunes to training lines: the Nottingham Music Database and O'Neill's
Music of Ireland, in ABC (abcread.py), as melody lines with the chord under
every note, in the same shape as extract.py's lines, marked "corpus": "folk".

    python tools/scores/folk.py build/folk [out=build/scores/folk.jsonl]

Reads every .abc and .txt file under the folder. Chords come from the tune's
own chord symbols where it has them (the Nottingham tunes do); otherwise
from the melody, every half bar (a whole bar in 2/4 and 3/4), as major, minor
or dominant 7th. A tune that appears twice (same title and opening) is kept
once. Jigs and other tunes in 6/8, 9/8 and 12/8 are read with the dotted
quarter as the beat, so their eighths fall on the beat's thirds, as a 12/8
feel does; other meters (5/4, 7/8...) are left out for now.

O'Neill's transcriptions are GPL (credit to the O'Neill's Project's
transcribers); the Nottingham collection states no licence. A model trained
on them stays on this computer: train.py open=1 leaves them out of a model
meant to be shared.
"""
from __future__ import annotations

import json
import re
import sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import abcread  # noqa: E402
from extract import chords  # noqa: E402
from spec import TICKS  # noqa: E402

MIN_NOTES = 24


# Where each collection's tunes may go: O'Neill's transcriptions are GPL, and the
# Nottingham collection states no licence, so neither goes into a model meant
# to be shared under an open licence (train.py open=1 leaves them out).
SOURCES = {"oneills": "GPL-2.0-or-later (O'Neill's Project transcriptions)", "nottingham": "no licence stated"}


def source_of(path: Path) -> str:
    low = str(path).lower()
    return "oneills" if "oneill" in low else "nottingham" if ("nottingham" in low or "nmd" in low) else "folk"


def lines_of(tune: abcread.Tune, src: str, source: str = "folk") -> dict | None:
    notes = tune.notes
    if len(notes) < MIN_NOTES:
        return None
    length = max(e for _, e, _ in notes)
    window = TICKS * (2 if tune.num == 4 else tune.num)
    if tune.chords:
        marks = sorted(tune.chords)
        est = chords(notes, length, window, melody_only=True)

        def chord_at(t: int):
            before = [c for c in marks if c[0] <= t]
            if before:
                return before[-1][1], before[-1][2]
            return est[min(len(est) - 1, t // window)]
    else:
        est = chords(notes, length, window, melody_only=True)
        chord_at = lambda t: est[min(len(est) - 1, t // window)]  # noqa: E731
    events = []
    for k, (s, e, p) in enumerate(notes):
        nxt = notes[k + 1][0] if k + 1 < len(notes) else e
        if nxt <= s:
            continue
        r, m = chord_at(s)
        events.append([s, p, max(1, min(e, nxt) - s), r, m])
    if len(events) < MIN_NOTES:
        return None
    return {"src": src, "composer": "traditional", "corpus": "folk", "source": source, "part": "melody", "mode": int(tune.minor),
            "num": tune.num, "compound": tune.compound, "title": tune.title, "events": events}


def main() -> None:
    args = [a for a in sys.argv[1:] if "=" not in a]
    kv = dict(a.split("=", 1) for a in sys.argv[1:] if "=" in a)
    root = Path(args[0] if args else "build/folk")
    out = Path(kv.get("out", "build/scores/folk.jsonl"))
    out.parent.mkdir(parents=True, exist_ok=True)
    files = sorted(p for p in root.rglob("*") if p.suffix.lower() in (".abc", ".txt") and p.name.lower() != "notes.txt")
    if not files:
        sys.exit(f"no .abc or .txt files under {root}: download the tunes first (README.md).")
    seen, why, n = set(), Counter(), 0
    with open(out, "w") as o:
        for f in files:
            text = f.read_text(encoding="latin-1")
            tunes = abcread.parse(text)
            why["X: fields"] += len(re.findall(r"(?m)^X:", text))
            for t in tunes:
                sig = (re.sub(r"[^a-z]", "", t.title.lower()), tuple(p for _, _, p in t.notes[:16]))
                if sig in seen:
                    why["the same tune again"] += 1
                    continue
                seen.add(sig)
                l = lines_of(t, f"{f.parent.name}/{f.name}:{t.x}", source_of(f))
                if not l:
                    why["too short"] += 1
                    continue
                o.write(json.dumps(l, separators=(",", ":")) + "\n")
                n += 1
                why[f"{t.num * 3}/8" if t.compound else f"{t.num}/4"] += 1
    print(f"wrote {n} folk lines to {out}")
    print("tunes:", dict(why), "(the rest were in other meters, or unreadable)")


if __name__ == "__main__":
    main()
