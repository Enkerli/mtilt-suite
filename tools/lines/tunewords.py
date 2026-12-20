"""Tuning words: what "richer", "sweeter" or "sour" mean for how a progression is tuned, learned from answers.

The same learner as lines, chords and arrangements (describe.Word, docs/DESCRIPTORS.md). The chords are
chords.mjs's progressions as written, voiced by chordwords.voice; what changes is the tuning:

  equal          12-tone equal temperament
  adaptive       the suite's adaptive just intonation (packages/theory, via tunings.mjs): each chord a slice of
                 one harmonic series, minor sevenths as 7/4, common tones kept
  adaptive-dom   the same, 7/4 only over a major third
  five-limit     the same, no 7/4 (minor sevenths as 9/5)
  fixed-just     five-limit just intonation fixed on the key's tonic (wolf intervals away from home)
  pythagorean    a chain of pure fifths from the tonic
  meantone       quarter-comma meantone from the tonic (pure major thirds)
  19-edo, 22-edo, 31-edo   the nearest step of these equal divisions of the octave
  stretched      equal temperament with octaves widened, as a piano's are
  chorus         equal temperament with every note doubled a few cents apart

Each can also be heard with a light chorus on top. Sounded with chordwords.render (float note numbers).

  item(prog, readings, tuning, rng)   notes and labels for the page, with the tuning's cents applied
  features(it)                        the named features below
"""
import json
import numpy as np
import chordwords as cw

TUNINGS = ["equal", "adaptive", "adaptive-dom", "five-limit", "fixed-just", "pythagorean", "meantone", "19-edo", "22-edo", "31-edo", "stretched", "chorus"]

FEATURES = [
    ("detune", "distance from equal temperament (cents)"),
    ("beating", "beating (against the same chords in equal temperament)"),
    ("pure", "purity of the intervals (closeness to simple ratios)"),
    ("thirds", "major thirds wider than pure (cents)"),
    ("fifths", "fifths away from pure (cents)"),
    ("septimal", "harmonic sevenths (7/4)"),
    ("drift", "drift of the pitch level over the progression (cents)"),
    ("moving", "retuning of the same note from chord to chord"),
    ("chorus", "doubled notes a few cents apart (chorus)"),
    ("stretch", "stretched octaves (cents per octave)"),
    ("added", "added tones in the chords"),
    ("minor", "minor chords"),
]
KEYS = [k for k, _ in FEATURES]
COUNTED = {"septimal", "added", "minor"}

JUST5 = [1, 16 / 15, 9 / 8, 6 / 5, 5 / 4, 4 / 3, 45 / 32, 3 / 2, 8 / 5, 5 / 3, 9 / 5, 15 / 8]
cents = lambda r: 1200 * np.log2(r)
def _factors(n):
    out, p = [], 2
    while n > 1:
        while n % p == 0: out.append(p); n //= p
        p += 1
    return out

SIMPLE = sorted({cents(a / b) for a in range(1, 33) for b in range(1, 33) if 1 <= a / b < 2 and set(_factors(a) + _factors(b)) <= {2, 3, 5, 7} and a * b <= 400})


def offsets(tuning, prog, readings, chord_i, note):
    """Cents from equal temperament for one MIDI note of chord chord_i."""
    pc = note % 12; rel = (pc - prog["tonic"]) % 12
    if tuning == "equal" or tuning == "chorus": return 0.0
    if tuning in ("adaptive", "adaptive-dom", "five-limit"):
        r = readings[{"adaptive": "all", "adaptive-dom": "dominant", "five-limit": "none"}[tuning]][chord_i]
        return float(r.get(str(pc), 0.0))
    if tuning == "fixed-just": return float(cents(JUST5[rel]) - 100 * rel)
    if tuning == "pythagorean":
        k = {0: 0, 7: 1, 2: 2, 9: 3, 4: 4, 11: 5, 6: 6, 5: -1, 10: -2, 3: -3, 8: -4, 1: -5}[rel]
        v = (k * 701.955) % 1200 - 100 * rel
        return float(v - 1200 if v > 600 else v + 1200 if v < -600 else v)
    if tuning == "meantone":
        k = {0: 0, 7: 1, 2: 2, 9: 3, 4: 4, 11: 5, 6: 6, 5: -1, 10: -2, 3: -3, 8: -4, 1: -5}[rel]
        v = (k * 696.578) % 1200 - 100 * rel
        return float(v - 1200 if v > 600 else v + 1200 if v < -600 else v)
    if tuning.endswith("-edo"):
        n = int(tuning.split("-")[0]); step = 1200 / n; c = 100 * (note - 60)
        return float(round(c / step) * step - c)
    if tuning == "stretched": return float((note - 60) / 12 * 6.0)
    return 0.0


def item(prog, readings, tuning, rng, chorus=None):
    """A progression as written, voiced, with the tuning's cents (and a light chorus when chorus is on)."""
    base = cw.item_from(prog, 1, rng)
    chorus = (tuning == "chorus") if chorus is None else chorus
    det = float(rng.uniform(4, 9)) if chorus else 0.0
    d = cw.SECONDS / len(base["voicings"]); notes = []; tuned = []
    for i, v in enumerate(base["voicings"]):
        tv = [p + offsets(tuning, prog, readings, i, p) / 100 for p in v]; tuned.append(tv)
        for p in tv:
            notes.append([round(i * d, 3), round(d * 0.95, 3), round(p, 4)])
            if det: notes.append([round(i * d, 3), round(d * 0.95, 3), round(p + det / 100, 4)])
    return dict(base, notes=notes, tuned=tuned, tuning=tuning, chorus_cents=det,
                labels=[[l[0], l[1] + (" ·" if i == 0 else "")] for i, l in enumerate(base["labels"])], name=tuning + (" + chorus" if chorus and tuning != "chorus" else ""))


def features(it):
    ch, vs, tv = it["chords"], it["voicings"], it["tuned"]; x = {}
    dev = [100 * (t - p) for v, w in zip(vs, tv) for p, t in zip(v, w)]
    x["detune"] = float(np.mean(np.abs(dev)))
    rt = np.mean([cw.roughness(w) for w in tv]); re = np.mean([cw.roughness(v) for v in vs])
    x["beating"] = float(np.log((rt + 1e-6) / (re + 1e-6)))
    errs, thirds, fifths, sept = [], [], [], []
    for w in tv:
        for i in range(len(w)):
            for j in range(i + 1, len(w)):
                c = (100 * (w[j] - w[i])) % 1200
                errs.append(min(abs(c - s) for s in SIMPLE + [1200.0]))
                st = round(c / 100) % 12
                if st == 4: thirds.append(c - 386.31)
                if st == 7: fifths.append(abs(c - 701.96))
                if st == 10: sept.append(abs(c - 968.83) < 12)
    x["pure"] = -float(np.mean(errs)) if errs else 0.0
    x["thirds"] = float(np.mean(thirds)) if thirds else 13.7
    x["fifths"] = float(np.mean(fifths)) if fifths else 2.0
    x["septimal"] = float(np.mean(sept)) if sept else 0.0
    off = lambda i, pc: [100 * (t - p) for p, t in zip(vs[i], tv[i]) if p % 12 == pc]
    roots = [np.mean(off(i, c["root"])) if off(i, c["root"]) else 0.0 for i, c in enumerate(ch)]
    x["drift"] = float(abs(roots[-1] - roots[0])) if len(roots) > 1 else 0.0
    by = {}
    for v, w in zip(vs, tv):
        for p, t in zip(v, w): by.setdefault(p % 12, set()).add(round(100 * (t - p), 1))
    x["moving"] = float(np.mean([np.ptp(list(s)) for s in by.values() if len(s) > 1])) if any(len(s) > 1 for s in by.values()) else 0.0
    x["chorus"] = float(it.get("chorus_cents", 0.0))
    lo = [100 * (w[0] - v[0]) for v, w in zip(vs, tv)]; hi = [100 * (w[-1] - v[-1]) for v, w in zip(vs, tv)]
    sp = [(v[-1] - v[0]) / 12 for v in vs]
    x["stretch"] = float(np.mean([(h - l) / s for h, l, s in zip(hi, lo, sp) if s > 0]))
    x["added"] = float(np.mean([max(0, len(c["pcs"]) - 3) for c in ch]))
    x["minor"] = float(np.mean([3 in cw.rel(c) and 4 not in cw.rel(c) for c in ch]))
    return [x[k] for k in KEYS]


def load(path): return [json.loads(r) for r in open(path) if r.strip()]
