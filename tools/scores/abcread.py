"""
A small ABC notation reader, standard library only, for folk tune collections
(the Nottingham Music Database, O'Neill's). It reads what those collections
use: headers (X T M L K P), notes with accidentals, octaves and lengths,
rests, ties, broken rhythm (> <), tuplets, chords in brackets (the top note is
kept), chord symbols in quotes, bar lines and endings. Grace notes,
decorations and annotations are skipped. Repeats are read as written (once).

A tune comes back in twelfths of a quarter note, the model's grid
(spec.TICKS), with a pickup shifted so the first full bar starts on a bar line.
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field

TICKS = 12
LETTER_PC = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
MODE_SHIFT = {"": 0, "maj": 0, "ion": 0, "m": 3, "min": 3, "aeo": 3, "dor": 10, "phr": 8, "lyd": 7, "mix": 5, "loc": 1}
MINORISH = {"m", "min", "aeo", "dor", "phr", "loc"}
QUALITY = [  # chord-symbol suffixes, longest first: intervals above the root
    ("maj7", (0, 4, 7, 11)), ("M7", (0, 4, 7, 11)), ("min7", (0, 3, 7, 10)), ("m7b5", (0, 3, 6, 10)), ("m7", (0, 3, 7, 10)),
    ("dim7", (0, 3, 6, 9)), ("dim", (0, 3, 6)), ("aug", (0, 4, 8)), ("sus4", (0, 5, 7)), ("sus2", (0, 2, 7)), ("sus", (0, 5, 7)),
    ("min", (0, 3, 7)), ("m6", (0, 3, 7, 9)), ("m9", (0, 3, 7, 10, 2)), ("m", (0, 3, 7)), ("-", (0, 3, 7)), ("o", (0, 3, 6)),
    ("+", (0, 4, 8)), ("13", (0, 4, 7, 10, 9)), ("11", (0, 4, 7, 10, 5)), ("9", (0, 4, 7, 10, 2)), ("7", (0, 4, 7, 10)),
    ("6", (0, 4, 7, 9)), ("", (0, 4, 7)),
]


@dataclass
class Tune:
    x: str
    title: str
    num: int
    den: int
    minor: bool
    # 6/8, 9/8 and 12/8, read with the dotted quarter as the beat (so num is 2, 3 or 4 beats)
    compound: bool = False
    notes: list[tuple[int, int, int]] = field(default_factory=list)  # (onset, end, pitch)
    chords: list[tuple[int, int, int]] = field(default_factory=list)  # (onset, root, mask)


def chord_symbol(text: str) -> tuple[int, int] | None:
    """(root, mask) for a chord symbol like "G", "D7", "Em", "F#m7", "A/C#"; None for anything else."""
    m = re.match(r"^\s*([A-G])([#b]?)(.*)$", text)
    if not m:
        return None
    root = (LETTER_PC[m.group(1)] + {"#": 1, "b": -1, "": 0}[m.group(2)]) % 12
    rest = m.group(3).split("/")[0].strip()
    for suf, ivs in QUALITY:
        if rest == suf or (suf and rest.startswith(suf) and suf not in ("m", "")):
            return root, sum(1 << ((root + i) % 12) for i in ivs)
    return root, sum(1 << ((root + i) % 12) for i in (0, 4, 7))


def key_signature(k: str) -> tuple[dict[str, int], bool]:
    """Each letter's accidental under a K: field, and whether the key is minor-like."""
    m = re.match(r"^\s*([A-G])([#b]?)\s*([A-Za-z]*)", k)
    if not m:
        return {}, False  # K:none, K:HP and the like: no accidentals
    tonic = (LETTER_PC[m.group(1)] + {"#": 1, "b": -1, "": 0}[m.group(2)]) % 12
    word = m.group(3).lower()
    mode = "" if not word else "m" if word == "m" or word.startswith("min") else word[:3]
    shift = MODE_SHIFT.get(mode, 0)
    major = (tonic + shift) % 12
    scale = {(major + i) % 12 for i in (0, 2, 4, 5, 7, 9, 11)}
    acc = {}
    for letter, pc in LETTER_PC.items():
        for a in (0, 1, -1):
            if (pc + a) % 12 in scale:
                acc[letter] = a
                break
    return acc, mode in MINORISH


def _length(s: str, i: int) -> tuple[float, int]:
    m = re.match(r"(\d*)((?:/\d*)*)", s[i:])
    num = int(m.group(1)) if m.group(1) else 1
    den = 1.0
    for part in re.findall(r"/(\d*)", m.group(2)):
        den *= int(part) if part else 2
    return num / den, i + m.end()


def parse(text: str) -> list[Tune]:
    tunes: list[Tune] = []
    for block in re.split(r"\n(?=X:)", "\n" + text.replace("\r", "")):
        block = block.strip()
        if not block.startswith("X:"):
            continue
        t = _tune(block)
        if t and t.notes:
            tunes.append(t)
    return tunes


def _tune(block: str) -> Tune | None:
    head: dict[str, str] = {}
    body: list[str] = []
    in_body = False
    for line in block.split("\n"):
        line = line.split("%")[0].rstrip()
        if not line:
            continue
        hm = re.match(r"^([A-Za-z]):(.*)$", line)
        if hm and (not in_body or hm.group(1) in "MLKPTQ"):
            key, val = hm.group(1), hm.group(2).strip()
            if key == "w" or key == "W":
                continue
            if in_body and key in "MLK":
                body.append(f"[{key}:{val}]")
                continue
            head.setdefault(key, val)
            if key == "K":
                in_body = True
            continue
        if in_body:
            body.append(line)
    if "K" not in head:
        return None
    meter = head.get("M", "4/4").strip()
    meter = {"C": "4/4", "C|": "2/2"}.get(meter, meter)
    mm = re.match(r"^(\d+)/(\d+)", meter)
    if not mm:
        return None
    num, den = int(mm.group(1)), int(mm.group(2))
    lm = re.match(r"^(\d+)/(\d+)", head.get("L", ""))
    unit = (48 * int(lm.group(1)) / int(lm.group(2))) if lm else (48 / 16 if num / den < 0.75 else 48 / 8)
    # Compound time: the dotted quarter is the beat, so time is scaled by 2/3 and a
    # beat is TICKS long like any other, its eighths falling on the triplet thirds.
    compound = den == 8 and num in (6, 9, 12)
    if compound:
        num, den, unit = num // 3, 4, unit * 2 / 3
    if (num, den) == (2, 2):
        num, den = 4, 4
    if den != 4 or num not in (2, 3, 4):
        return None  # other meters (5/4, 7/8, 3/2...) aren't read yet
    sig, minor = key_signature(head["K"])
    tune = Tune(head.get("X", ""), head.get("T", ""), num, den, minor, compound)
    scale = 2 / 3 if compound else 1.0
    bar_len = num * TICKS
    s = " ".join(body)
    t = 0.0
    bar_acc: dict[tuple[str, int], int] = {}
    tuplet: list[float] = []  # factor for each of the next notes
    broken_next = 1.0
    tie = False
    first_bar: float | None = None
    last: list[float] | None = None  # [onset, end, pitch] of the note before, as floats
    notes: list[list[float]] = []
    i = 0
    while i < len(s):
        c = s[i]
        if c == '"':
            j = s.find('"', i + 1)
            if j < 0:
                break
            txt = s[i + 1:j]
            if txt and txt[0] not in "^_<>@":
                ch = chord_symbol(txt)
                if ch:
                    tune.chords.append((int(round(t)), ch[0], ch[1]))
            i = j + 1
            continue
        if c in "!+":
            j = s.find(c, i + 1)
            i = (j + 1) if j > 0 else i + 1
            continue
        if c == "{":
            j = s.find("}", i + 1)
            i = (j + 1) if j > 0 else i + 1
            continue
        if c == "(":
            m = re.match(r"\((\d)(?::(\d)?)?(?::(\d)?)?", s[i:])
            if m:
                p = int(m.group(1))
                q = int(m.group(2)) if m.group(2) else {2: 3, 3: 2, 4: 3, 6: 2, 8: 3}.get(p, 2)
                r = int(m.group(3)) if m.group(3) else p
                tuplet = [q / p] * r
                i += m.end()
            else:
                i += 1
            continue
        if c == "[":
            fm = re.match(r"\[([A-Za-z]):([^\]]*)\]", s[i:])
            if fm:
                k, v = fm.group(1), fm.group(2).strip()
                if k == "K":
                    sig, _ = key_signature(v)
                elif k == "L":
                    lm2 = re.match(r"^(\d+)/(\d+)", v)
                    if lm2:
                        unit = 48 * int(lm2.group(1)) / int(lm2.group(2)) * scale
                elif k == "M":
                    break  # a change of meter: the tune is read up to here
                i += fm.end()
                continue
            if i + 1 < len(s) and (s[i + 1].isdigit() or s[i + 1] == "|"):
                i += 1
                while i < len(s) and (s[i].isdigit() or s[i] in ",-"):
                    i += 1
                continue
            # a chord of notes: keep the top one
            j = s.find("]", i + 1)
            if j < 0:
                break
            inner = s[i + 1:j]
            pitches = []
            for nm in re.finditer(r"(\^\^|\^|__|_|=)?([A-Ga-g])([',]*)", inner):
                pitches.append(_pitch(nm.group(1), nm.group(2), nm.group(3), sig, bar_acc))
            ln_in = re.search(r"[A-Ga-g][',]*(\d*(?:/\d*)*)", inner)
            mult_in, _ = _length(ln_in.group(1), 0) if ln_in else (1.0, 0)
            mult, i = _length(s, j + 1)
            if pitches:
                dur = unit * mult * mult_in * (tuplet.pop(0) if tuplet else 1.0) * broken_next
                broken_next = 1.0
                last = _add(notes, last, t, dur, max(pitches), tie)
                tie = False
                t += dur
            continue
        if c in "|:":
            if first_bar is None and c == "|" and t > 0:
                first_bar = t
            bar_acc.clear()
            i += 1
            while i < len(s) and (s[i].isdigit() or s[i] in "|:]"):
                if first_bar is None and s[i] == "|" and t > 0:
                    first_bar = t
                i += 1
            continue
        if c in "zxZX":
            mult, i = _length(s, i + 1)
            dur = (bar_len * mult) if c in "ZX" else unit * mult * (tuplet.pop(0) if tuplet else 1.0) * broken_next
            broken_next = 1.0
            last = None
            t += dur
            continue
        if c in "^_=" or c in "ABCDEFGabcdefg":
            m = re.match(r"(\^\^|\^|__|_|=)?([A-Ga-g])([',]*)", s[i:])
            if not m:
                i += 1
                continue
            p = _pitch(m.group(1), m.group(2), m.group(3), sig, bar_acc)
            mult, i = _length(s, i + m.end())
            dur = unit * mult * (tuplet.pop(0) if tuplet else 1.0) * broken_next
            broken_next = 1.0
            last = _add(notes, last, t, dur, p, tie)
            tie = False
            t += dur
            continue
        if c == "-":
            tie = True
            i += 1
            continue
        if c in "<>":
            n = 1
            while i + n < len(s) and s[i + n] == c:
                n += 1
            short = 0.5 ** n
            if last is not None and notes:
                ln = last[1] - last[0]
                if c == ">":
                    grow = ln * (1 - short)
                    last[1] += grow
                    t += grow
                    broken_next = short
                else:
                    cut = ln * (1 - short)
                    last[1] -= cut
                    t -= cut
                    broken_next = 2 - short
            i += n
            continue
        i += 1
    if not notes:
        return tune
    shift = 0.0
    if first_bar is not None and first_bar % bar_len:
        shift = bar_len - (first_bar % bar_len)
    tune.notes = [(int(round(a + shift)), int(round(b + shift)), int(p)) for a, b, p in notes if b > a]
    tune.chords = [(int(round(on + shift)), r, m) for on, r, m in tune.chords]
    return tune


def _pitch(acc: str | None, letter: str, octs: str, sig: dict[str, int], bar_acc: dict[tuple[str, int], int]) -> int:
    up = letter.upper()
    base = 60 + LETTER_PC[up] + (12 if letter.islower() else 0) + 12 * octs.count("'") - 12 * octs.count(",")
    key = (up, base)
    if acc:
        a = {"^": 1, "^^": 2, "_": -1, "__": -2, "=": 0}[acc]
        bar_acc[key] = a
    else:
        a = bar_acc.get(key, sig.get(up, 0))
    return base + a


def _add(notes: list[list[float]], last, t: float, dur: float, pitch: int, tie: bool):
    if tie and last is not None and last[2] == pitch and abs(last[1] - t) < 1e-6:
        last[1] = t + dur
        return last
    n = [t, t + dur, pitch]
    notes.append(n)
    return n
