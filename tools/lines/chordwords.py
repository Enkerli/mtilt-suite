"""Chord words: what "spicy", "smooth" or "dark" mean for a progression, learned from a musicker's answers.

The same learner as lines (describe.Word, docs/DESCRIPTORS.md), over named features of a voiced progression. The
progressions come from the suite's own generators (chords.mjs: ProgGenie's chords, some with Consort's colours);
here each gets a seasoning (plain triads, as written, or with tensions added), a voicing (a bass and close upper
voices that move to the nearest notes) and a sound (a soft electric-piano-like tone, synthesized here, so nothing
needs a host).

  season(prog, level, rng)   the chords plain (0), as written (1), or with tensions added (2)
  voice(chords)              bass and upper voices, MIDI notes, each chord nearest to the one before
  features(item)             the named features below
  render(item)               audio, mono float at RATE
  spice_up(prog, word, rng)  variations of one progression (colours aside: tensions and voicings), the word's favourites first
"""
import os, json, wave
import numpy as np

RATE = 24000
SECONDS = 6.4

FEATURES = [
    ("added", "added tones (sevenths, ninths, elevenths, thirteenths)"),
    ("altered", "altered tensions (flat and sharp ninths, sharp elevenths, flat thirteenths)"),
    ("clash", "half-step clashes (as a share of the chord's intervals)"),
    ("cluster", "close seconds between neighbouring voices (as a share)"),
    ("tritones", "tritones (as a share of the chord's intervals)"),
    ("rough", "roughness per pair of notes (beating between partials)"),
    ("outside", "notes outside the key"),
    ("outside_roots", "chords on roots outside the key"),
    ("fifths", "roots moving by fourths and fifths"),
    ("odd_moves", "roots moving by half steps, tritones or thirds"),
    ("motion", "voice movement between chords"),
    ("spread", "spread from bass to top"),
    ("dominant", "dominant seventh chords"),
    ("minor", "minor chords"),
    ("symmetric", "augmented and diminished chords"),
    ("sus", "suspended chords"),
]
KEYS = [k for k, _ in FEATURES]
COUNTED = {"added", "altered", "clash", "tritones", "dominant", "minor", "symmetric", "sus"}

SCALES = dict(major={0, 2, 4, 5, 7, 9, 11}, minor={0, 2, 3, 5, 7, 8, 10, 11})
TENSION_NAMES = {10: "7", 11: "maj7", 1: "♭9", 2: "9", 3: "♯9", 5: "11", 6: "♯11", 8: "♭13", 9: "13"}


def rel(c): return {(p - c["root"]) % 12 for p in c["pcs"]}


def season(prog, level, rng, amount=None):
    """Chords as plain triads (0), as written (1), or with tensions added (2, each chord with chance amount)."""
    out = []
    amount = rng.uniform(0.4, 1.0) if amount is None else amount
    for c in prog["chords"]:
        r = rel(c); root = c["root"]; add = []
        if level == 0:
            third = 4 if 4 in r else 3 if 3 in r else (5 if 5 in r else 2 if 2 in r else 4)
            fifth = 7 if 7 in r else 6 if 6 in r else 8 if 8 in r else 7
            keep = {0, third, fifth}
        else:
            keep = set(r)
            if level == 2 and rng.random() < amount:
                maj, mnr, dom = 4 in r, 3 in r and 4 not in r, 4 in r and 10 in r
                halfdim = 3 in r and 6 in r and 10 in r
                if dom: opts = [[1, 3, 2][int(rng.integers(3))], [8, 9][int(rng.integers(2))]] + ([6] if rng.random() < 0.4 else [])
                elif halfdim: opts = [5, 2][: 1 + int(rng.integers(2))]
                elif maj: opts = [2] + ([6] if rng.random() < 0.5 else []) + ([9] if rng.random() < 0.4 else [])
                elif mnr: opts = [2] + ([5] if rng.random() < 0.6 else [])
                else: opts = [2]
                if (maj or mnr) and 10 not in r and 11 not in r and rng.random() < 0.6: opts.append(11 if maj and not dom else 10)
                add = [o for o in opts if o not in keep]; keep |= set(add)
        tn = [TENSION_NAMES[a] for a in sorted(add, key=lambda a: (a not in (10, 11), a)) if a in TENSION_NAMES]
        sym = c["sym"] if level else c["sym"].split("7")[0].split("maj")[0].split("6")[0].split("9")[0] or c["sym"]
        out.append(dict(root=root, pcs=sorted({(root + i) % 12 for i in keep}), sym=sym + ("(" + ",".join(tn) + ")" if tn else "")))
    return out


def voice(chords):
    """A bass (root, E2 to D#3) and upper voices between E3 and A5: the first chord close above middle C, then
    each tone at the octave nearest the last chord's centre; the root left out above once there are four others."""
    vs = []; centre = 64.0
    for c in chords:
        bass = 40 + (c["root"] - 40) % 12
        up = [p for p in c["pcs"] if p != c["root"]] if len(c["pcs"]) >= 5 else list(c["pcs"])
        notes = []
        for pc in up:
            cands = [pc + 12 * o for o in range(4, 7)]
            notes.append(min(cands, key=lambda n: abs(n - centre)))
        notes = sorted(set(notes)); centre = 0.7 * centre + 0.3 * float(np.mean(notes)) if vs else float(np.mean(notes))
        vs.append([bass] + notes)
    return vs


def item_from(prog, level, rng, amount=None):
    ch = season(prog, level, rng, amount); vs = voice(ch); d = SECONDS / len(ch)
    notes = [[round(i * d, 3), round(d * 0.95, 3), p] for i, v in enumerate(vs) for p in v]
    return dict(key=prog["key"], tonic=prog["tonic"], mode=prog["mode"], chords=ch, voicings=vs, level=level,
                notes=notes, labels=[[round(i * d, 3), c["sym"]] for i, c in enumerate(ch)])


def roughness(ns):
    """Sethares' roughness over the first four partials of every note in the voicing."""
    f = [(440 * 2 ** ((n - 69) / 12) * h, 0.88 ** (h - 1)) for n in ns for h in range(1, 5)]
    tot = 0.0
    for i in range(len(f)):
        for j in range(i + 1, len(f)):
            (f1, a1), (f2, a2) = f[i], f[j]; lo, df = min(f1, f2), abs(f1 - f2)
            s = 0.24 / (0.0207 * lo + 18.96)
            tot += a1 * a2 * (np.exp(-3.5 * s * df) - np.exp(-5.75 * s * df))
    return tot


def features(it):
    ch, vs = it["chords"], it["voicings"]; scale = {(p + it["tonic"]) % 12 for p in SCALES[it["mode"]]}
    rs = [rel(c) for c in ch]; n = len(ch)
    x = {}
    x["added"] = float(np.mean([max(0, len(c["pcs"]) - 3) for c in ch]))
    def alt(r):
        a = 0
        a += 1 in r; a += 3 in r and 4 in r; a += 6 in r and (4 in r or 7 in r); a += 8 in r and 7 in r
        return a
    x["altered"] = float(np.mean([alt(r) for r in rs]))
    ic = lambda a, b: min((a - b) % 12, (b - a) % 12)
    pairs = lambda c: [(a, b) for i, a in enumerate(c["pcs"]) for b in c["pcs"][i + 1:]]
    x["clash"] = float(np.mean([np.mean([ic(a, b) == 1 for a, b in pairs(c)]) for c in ch]))
    x["tritones"] = float(np.mean([np.mean([ic(a, b) == 6 for a, b in pairs(c)]) for c in ch]))
    x["cluster"] = float(np.mean([np.mean([b - a <= 2 for a, b in zip(v[1:], v[2:])]) if len(v) > 2 else 0.0 for v in vs]))
    x["rough"] = float(np.mean([roughness(v) / (len(v) * (len(v) - 1) / 2) for v in vs]))
    x["outside"] = float(np.mean([p not in scale for c in ch for p in c["pcs"]]))
    x["outside_roots"] = float(np.mean([c["root"] not in scale for c in ch]))
    mv = [(b["root"] - a["root"]) % 12 for a, b in zip(ch, ch[1:])]
    x["fifths"] = float(np.mean([m in (5, 7) for m in mv])) if mv else 0.0
    x["odd_moves"] = float(np.mean([m in (1, 11, 6, 3, 4, 8, 9) for m in mv])) if mv else 0.0
    def moved(a, b):
        a, b = a[1:], b[1:]
        return np.mean([min(abs(p - q) for q in b) for p in a] + [min(abs(p - q) for q in a) for p in b])
    x["motion"] = float(np.mean([moved(a, b) for a, b in zip(vs, vs[1:])])) if len(vs) > 1 else 0.0
    x["spread"] = float(np.mean([v[-1] - v[0] for v in vs]))
    x["dominant"] = float(np.mean([4 in r and 10 in r for r in rs]))
    x["minor"] = float(np.mean([3 in r and 4 not in r for r in rs]))
    x["symmetric"] = float(np.mean([({4, 8} <= r and 7 not in r) or ({3, 6} <= r and 7 not in r) for r in rs]))
    x["sus"] = float(np.mean([(5 in r or 2 in r) and 3 not in r and 4 not in r for r in rs]))
    return [x[k] for k in KEYS]


def render(it, rate=RATE, seconds=None):
    """A soft electric-piano-like tone: six partials each, the higher ones dying sooner, a little detune, and a
    rounder bass."""
    n = int(((seconds or it.get("seconds") or SECONDS) + 1.2) * rate); y = np.zeros(n); rng = np.random.default_rng(len(it["notes"]))
    for s, d, p in it["notes"]:
        f0 = 440 * 2 ** ((p - 69) / 12); a = int(s * rate); m = int((d + 1.0) * rate); t = np.arange(m) / rate
        env = np.minimum(1, t / 0.006) * np.where(t < d, 1.0, np.exp(-(t - d) / 0.12))
        v = np.zeros(m); bass = p < 52
        for h in range(1, 3 if bass else 7):
            v += (0.9 if bass else 1.0) / h ** 1.6 * np.exp(-t * (0.6 + 1.1 * h)) * np.sin(2 * np.pi * f0 * h * (1 + rng.normal(0, 0.0007)) * t)
        y[a:a + m] += (1.2 if bass else 0.55) * env * v[: len(y[a:a + m])]
    return 0.8 * y / max(1e-6, np.abs(y).max())


def write_wav(path, x, rate=RATE):
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())


def load(path):
    return [json.loads(r) for r in open(path) if r.strip()]


def spice_up(prog, word, rng, n=24):
    """Variations of one progression (plain, as written, tensions added at several amounts), the word's highest first."""
    its = [item_from(prog, lv, rng, amt) for lv, amt in [(0, 0), (1, 0)] + [(2, a) for a in rng.uniform(0.3, 1.0, n - 2)]]
    return sorted(its, key=lambda it: -word.score(features(it)))
