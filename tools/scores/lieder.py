#!/usr/bin/env python3
"""
From OpenScore Lieder to training lines: the sung line of each song as a
melody, the piano's lowest line as a bass, and the chord under every note,
read from the songs' MusicXML.

    python tools/scores/lieder.py build/lieder [out=build/scores/lieder.jsonl]

`build/lieder` is a clone of https://github.com/OpenScore/Lieder (README.md
says how). The corpus is CC0: about 1,350 songs by about 140 composers of the
long nineteenth century, many of them women. Songs are kept when their
composer died in 1950 or earlier (data/composers.yaml gives the dates), the
same rule as for PDMX.

Lines carry "source": "lieder", so train.py open=1 may train on them: CC0
needs no credit, though the model names the corpus anyway (Gotham and Jonas,
The OpenScore Lieder Corpus, 2021).

How the parts are found:
  melody  the part named Voice (or the first part with lyrics), its first voice
  bass    the piano's lowest note at each onset (extract.py's line()), when it
          sits low enough
  chords  every half bar (a whole bar in 2/4 and 3/4), as extract.py does,
          from all the notes, voice and piano
  mode    major or minor from the whole song, as extract.py does
Time is in twelfths of a quarter; compound meters (6/8, 9/8, 12/8) take the
dotted quarter as the beat, as for PDMX and the folk tunes.
"""
from __future__ import annotations

import json
import re
import sys
import xml.etree.ElementTree as ET
import zipfile
from collections import Counter
from dataclasses import dataclass
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from composers import CUTOFF  # noqa: E402
from extract import METERS, MIN_NOTES, chords, events, line, mode_of  # noqa: E402
from spec import TICKS  # noqa: E402

STEP = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
VOICE_NAMES = re.compile(r"voice|voix|singstimme|stimme|gesang|soprano|mezzo|alto|tenor|baritone|bass voice|canto|voce", re.I)


@dataclass
class N:
    """What mode_of() reads from a note."""
    start: int
    end: int
    pitch: int


def died_by_path(root: Path) -> dict[str, int]:
    """Composer folder name to year of death, from data/composers.yaml (read line by line, no YAML library)."""
    out, path = {}, None
    f = root / "data" / "composers.yaml"
    if not f.exists():
        return out
    for row in f.read_text(encoding="utf-8").splitlines():
        m = re.match(r"\s+path:\s*(.+)$", row)
        if m:
            path = m.group(1).strip()
            continue
        m = re.match(r"\s+died:\s*(\d{3,4})", row)
        if m and path:
            out[path] = int(m.group(1))
    return out


def read_parts(xml: bytes):
    """Each part's notes as (onset, end, pitch, staff, voice) in divisions-scaled twelfths, and the first meter."""
    root = ET.fromstring(xml)
    names = {}
    for sp in root.iter("score-part"):
        nm = (sp.findtext("part-name") or "") + " " + (sp.findtext("score-instrument/instrument-name") or "")
        names[sp.get("id")] = nm.strip()
    meter, parts, lyrics = None, {}, {}
    change = None  # the first point where the meter changes (twelfths)
    for part in root.iter("part"):
        pid = part.get("id")
        div, pos, notes, has_lyric = 1, 0.0, [], False
        last_start = 0.0
        open_ties: dict[tuple[int, int, int], int] = {}
        for meas in part.iter("measure"):
            for el in meas:
                tag = el.tag
                if tag == "attributes":
                    d = el.findtext("divisions")
                    if d:
                        div = int(d)
                    t = el.find("time")
                    if t is not None and t.findtext("beats") and t.findtext("beat-type"):
                        try:
                            m = (int(t.findtext("beats")), int(t.findtext("beat-type")))
                        except ValueError:
                            m = None
                        if m:
                            if meter is None:
                                meter = m
                            elif m != meter and change is None:
                                change = pos / div * TICKS
                elif tag == "backup":
                    pos -= int(el.findtext("duration") or 0)
                elif tag == "forward":
                    pos += int(el.findtext("duration") or 0)
                elif tag == "note":
                    if el.find("grace") is not None or el.find("cue") is not None:
                        continue
                    dur = int(el.findtext("duration") or 0)
                    chord = el.find("chord") is not None
                    start = last_start if chord else pos
                    if not chord:
                        pos += dur
                    last_start = start
                    if el.find("lyric") is not None:
                        has_lyric = True
                    p = el.find("pitch")
                    if p is None or dur <= 0:
                        continue
                    pitch = 12 * (int(p.findtext("octave")) + 1) + STEP[p.findtext("step")] + int(float(p.findtext("alter") or 0))
                    staff = int(el.findtext("staff") or 1)
                    voice = int(el.findtext("voice") or 1)
                    s, e = start / div * TICKS, (start + dur) / div * TICKS
                    ties = {t.get("type") for t in el.findall("tie")}
                    key = (pitch, staff, voice)
                    if "stop" in ties and key in open_ties:
                        k = open_ties[key]
                        notes[k] = (notes[k][0], e, pitch, staff, voice)
                        if "start" not in ties:
                            del open_ties[key]
                        continue
                    notes.append((s, e, pitch, staff, voice))
                    if "start" in ties:
                        open_ties[key] = len(notes) - 1
        parts[pid] = notes
        lyrics[pid] = has_lyric
    return names, parts, lyrics, meter, change


def process(path: Path, composer: str, src: str) -> list[dict]:
    with zipfile.ZipFile(path) as z:
        name = next((n for n in z.namelist() if n.endswith(".xml") and not n.startswith("META-INF")), None)
        if not name:
            return []
        names, parts, lyrics, meter, change = read_parts(z.read(name))
    num, den = meter or (4, 4)
    compound = den == 8 and num in (6, 9, 12)
    scale = 2 / 3 if compound else 1.0
    if compound:
        num, den = num // 3, 4
    if (num, den) == (2, 2):
        num, den = 4, 4
    if num not in METERS or den != 4:
        return []
    ids = list(parts)
    voice_id = next((i for i in ids if VOICE_NAMES.search(names.get(i, "")) and parts[i]), None) \
        or next((i for i in ids if lyrics.get(i) and parts[i]), None)
    if voice_id is None:
        return []

    def conv(ns, keep=lambda x: True):
        out = []
        for s, e, p, st, v in ns:
            if change is not None and s >= change:
                continue
            if not keep((st, v)):
                continue
            a, b = int(round(s * scale)), int(round(e * scale))
            out.append((a, max(a + 1, b), p))
        return sorted(out)

    voice = conv(parts[voice_id], lambda sv: sv[1] == min(v for _, _, _, _, v in parts[voice_id]))
    accomp = [conv(parts[i]) for i in ids if i != voice_id]
    allnotes = voice + [x for a in accomp for x in a]
    if len(voice) < MIN_NOTES or not allnotes:
        return []
    length = max(e for _, e, _ in allnotes)
    window = TICKS * (2 if num == 4 else num)
    ch = chords(allnotes, length, window)
    chord_at = lambda t: ch[min(len(ch) - 1, t // window)]  # noqa: E731
    mode = mode_of([N(s, e, p) for s, e, p in allnotes])
    out = []
    mel = line(voice, top=True)
    if len(mel) >= MIN_NOTES:
        out.append({"src": src, "composer": composer, "source": "lieder", "corpus": "scores", "part": "melody",
                    "mode": mode, "num": num, "compound": compound, "events": events(mel, chord_at)})
    piano = max(accomp, key=len, default=[])
    if len(piano) >= MIN_NOTES:
        bass = line(piano, top=False)
        if len(bass) >= MIN_NOTES and sum(p for _, _, p in bass) / len(bass) < 55:
            out.append({"src": src, "composer": composer, "source": "lieder", "corpus": "scores", "part": "bass",
                        "mode": mode, "num": num, "compound": compound, "events": events(bass, chord_at)})
    return out


def main() -> None:
    args = [a for a in sys.argv[1:] if "=" not in a]
    kv = dict(a.split("=", 1) for a in sys.argv[1:] if "=" in a)
    root = Path(args[0] if args else "build/lieder")
    out = Path(kv.get("out", "build/scores/lieder.jsonl"))
    files = sorted((root / "scores").rglob("*.mxl"))
    if not files:
        sys.exit(f"no .mxl files under {root}/scores: clone OpenScore Lieder there first (README.md).")
    died = died_by_path(root)
    out.parent.mkdir(parents=True, exist_ok=True)
    why, by, n = Counter(), Counter(), 0
    with open(out, "w") as o:
        for f in files:
            folder = f.relative_to(root / "scores").parts[0]
            d = died.get(folder)
            if d is not None and d > CUTOFF:
                why["composer died after 1950"] += 1
                continue
            # "schumann, clara" and "schumann, robert" stay two composers.
            composer = folder.replace("_", " ").strip().lower()
            try:
                lines = process(f, composer, "lieder:" + str(f.relative_to(root / "scores").parent))
            except (zipfile.BadZipFile, ET.ParseError, KeyError, ValueError) as e:
                why[f"unreadable ({type(e).__name__})"] += 1
                continue
            if not lines:
                why["other meter, or too short"] += 1
                continue
            why["kept"] += 1
            for l in lines:
                o.write(json.dumps(l, separators=(",", ":")) + "\n")
                n += 1
                by[l["part"]] += 1
    print(f"wrote {n} lines from OpenScore Lieder to {out}: {dict(by)}")
    print(f"songs: {dict(why)}")


if __name__ == "__main__":
    main()
