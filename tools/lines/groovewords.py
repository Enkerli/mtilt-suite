"""Bassline words: what "inspiring" (or "driving", "lazy") means for a bassline, learned from a musicker's answers.

The same learner as the other words (describe.Word, docs/DESCRIPTORS.md). A bassline is described by the phrase
features (phrasewords.FEATURES: the lines' eighteen and six about the line model's surprise) and six more about
groove, the things bass players talk about when a line makes them want to play over it: a riff that comes back,
a twist at the end of it, approach notes into the chord changes, roots on the changes, a steady drive, and room left.

  features(net, notes, chords, bpm)   the 30 named features
"""
import numpy as np
import phrasewords as pw

GROOVE = [
    ("riff", "repetition of a riff from bar to bar"),
    ("twist", "change in the last bar (a twist at the end of the riff)"),
    ("approach", "approach notes into the chord changes (a step or half step before)"),
    ("roots", "roots on the chord changes"),
    ("drive", "steadiness of drive (the same number of notes in every bar)"),
    ("room", "room left (silence between notes)"),
]
FEATURES = list(pw.FEATURES) + GROOVE
COUNTED = set(pw.COUNTED) | {"approach", "roots"}


def _bars(notes, spb, nbars):
    """Each bar as (onset in beats within the bar, interval from the bar's first note) pairs."""
    out = [[] for _ in range(nbars)]
    for s, d, p in notes:
        b = int(s / spb // 4)
        if 0 <= b < nbars: out[b].append((round((s / spb) % 4 * 4) / 4, p))
    return [[(t, p - bar[0][1]) for t, p in bar] if bar else [] for bar in out]


def _same(a, b):
    """How alike two bars are: the share of onsets (with the same interval) they share."""
    if not a or not b: return 0.0
    A, B = set(a), set(b); return len(A & B) / len(A | B)


def features(net, notes, chords=(), bpm=100.0):
    x = list(pw.features(net, notes, chords, bpm))
    spb = 60.0 / bpm; total = max(n[0] + n[1] for n in notes) if notes else 0.0
    nbars = max(1, int(round(total / spb / 4)))
    bars = _bars(notes, spb, nbars)
    riff = float(np.mean([_same(bars[0], b) for b in bars[1:]])) if nbars > 1 else 0.0
    twist = float(np.mean([_same(bars[0], b) for b in bars[1:-1]]) - _same(bars[0], bars[-1])) if nbars > 2 else 0.0
    appr, roots = [], []
    for c in chords[1:]:
        t, root = c[0], c[1]
        before = [n for n in notes if n[0] < t - 1e-3]; at = [n for n in notes if abs(n[0] - t) < 0.08]
        if before and at: appr.append(0 < abs(at[0][2] - before[-1][2]) <= 2)
        if at: roots.append(at[0][2] % 12 == root % 12)
    counts = [len(b) for b in bars]
    drive = float(1 - np.std(counts) / (np.mean(counts) + 1e-6)) if counts else 0.0
    sound = sum(min(d, (notes[i + 1][0] - s) if i + 1 < len(notes) else d) for i, (s, d, p) in enumerate(notes))
    room = float(1 - sound / max(total, 1e-6))
    return x + [riff, twist, float(np.mean(appr)) if appr else 0.0, float(np.mean(roots)) if roots else 0.0, drive, room]
