"""
The score line model's events and features: one place for both the trainer
(train.py) and the extractor (extract.py). GloriArp's player
(packages/learner/src/scoremodel.ts) reads the same lists from the model file
and builds the same vectors, and a test checks the two agree.

A line is a list of notes. Each note is one event:

    onset   in twelfths of a quarter from the start (12 = one beat in 4/4)
    pitch   MIDI note
    dur     in twelfths, no longer than the time to the next note
    root, mask   the chord sounding at the onset: root pitch class, and a
            12-bit set of pitch classes (bit 0 = C)

The model predicts each note from the ones before it, in three steps:

    1. when it comes (the time since the last note, IOI)
    2. then, knowing where that lands in the bar and which chord sounds there,
       which interval it moves by (-12 to +12 semitones)
    3. how much of the gap it fills (its gate)

Everything about harmony is relative: the chord is given as seen from the last
note ("a chord tone 4 semitones up"), so the model learns moves toward chord
tones, not keys, and plays over any chords GloriArp is given.
"""
from __future__ import annotations

IOI = [1, 2, 3, 4, 6, 8, 9, 12, 16, 18, 24, 32, 36, 48]
INTERVALS = list(range(-12, 13))
GATES = [0.25, 0.5, 0.75, 1.0]
PARTS = ["melody", "bass"]
MODES = ["major", "minor"]
# Where a line came from: PDMX's scores, or the folk tune collections (folk.py).
CORPORA = ["scores", "folk"]
BUCKETS = 3
# Where each part's register is measured from.
CENTER = {"melody": 72, "bass": 43}
TICKS = 12

N_IOI, N_IV, N_GATE = len(IOI), len(INTERVALS), len(GATES)
COND = len(PARTS) + len(MODES) + BUCKETS + BUCKETS + len(CORPORA)
# ioi, interval, gate, position in beat, beat in bar, meter (duple, triple), pc above root, chord tone, chord seen from root, register, first note, context
N_IN = N_IOI + N_IV + N_GATE + TICKS + 4 + 2 + 12 + 1 + 12 + 1 + 1 + COND
# the interval head's extra inputs: ioi, position in beat, beat in bar, chord seen from the last note, root seen from the last note
N_IV_CTX = N_IOI + TICKS + 4 + 12 + 12


def ioi_class(gap: int) -> int:
    """The nearest IOI class (by ratio), for a gap in twelfths."""
    gap = max(1, gap)
    best, bd = 0, 1e9
    for k, v in enumerate(IOI):
        d = abs((gap / v) - 1) if gap < v else abs((v / gap) - 1)
        if d < bd:
            best, bd = k, d
    return best


def iv_class(iv: int) -> int:
    if iv > 12:
        iv = ((iv - 1) % 12) + 1
    elif iv < -12:
        iv = -(((-iv - 1) % 12) + 1)
    return iv + 12


def gate_class(dur: int, gap: int) -> int:
    r = min(1.0, dur / max(1, gap))
    return min(range(N_GATE), key=lambda k: abs(GATES[k] - r))


def rot(mask: int, by: int) -> list[int]:
    """The set's bits as seen from pitch class `by`: bit k says whether by + k is in it."""
    return [(mask >> ((by + k) % 12)) & 1 for k in range(12)]


def one(n: int, k: int) -> list[float]:
    v = [0.0] * n
    v[max(0, min(n - 1, k))] = 1.0
    return v


def cond_vec(part: int, mode: int, density: int, span: int, folk: float = 0.0) -> list[float]:
    """The line's settings. `folk` is how much it is a folk tune (0 scores, 1 folk): one or the
    other in training; at play time anything between, a blend the model never saw as such."""
    return (one(len(PARTS), part) + one(len(MODES), mode) + one(BUCKETS, density) + one(BUCKETS, span)
            + [1.0 - folk, folk])


# Where a note may start within a beat when the model plays: on the beat, on
# the sixteenths or on the triplet eighths, and within one beat only one of
# the two, so a line never drifts off the beat.
DUPLE_POS = (3, 6, 9)
TRIPLE_POS = (4, 8)


def onset_allowed(cur: int, nxt: int) -> bool:
    """Whether a note at `nxt` may follow one at `cur` (both in twelfths from the start)."""
    p2 = nxt % TICKS
    if p2 not in (0,) + DUPLE_POS + TRIPLE_POS:
        return False
    if nxt // TICKS != cur // TICKS or p2 == 0:
        return True
    p1 = cur % TICKS
    if p1 in DUPLE_POS:
        return p2 in DUPLE_POS
    if p1 in TRIPLE_POS:
        return p2 in TRIPLE_POS
    return True


def beat_of(onset: int, num: int) -> tuple[int, int]:
    """Position within the beat (0-11) and beat in the bar (0-3)."""
    return onset % TICKS, min(3, (onset // TICKS) % num)


def event_vec(ioi_k: int, iv_k: int, gate_k: int, onset: int, num: int, pitch: int, root: int, mask: int,
              center: int, first: bool, cond: list[float]) -> list[float]:
    pos, beat = beat_of(onset, num)
    pc = (pitch - root) % 12
    return (one(N_IOI, ioi_k) + one(N_IV, iv_k) + one(N_GATE, gate_k) + one(TICKS, pos) + one(4, beat)
            + [1.0 if num % 3 else 0.0, 1.0 if num % 3 == 0 else 0.0]
            + one(12, pc) + [float((mask >> (pitch % 12)) & 1)] + [float(x) for x in rot(mask, root)]
            + [(pitch - center) / 12.0] + [1.0 if first else 0.0] + cond)


def iv_ctx(ioi_k: int, onset: int, num: int, prev_pitch: int, root: int, mask: int) -> list[float]:
    pos, beat = beat_of(onset, num)
    return (one(N_IOI, ioi_k) + one(TICKS, pos) + one(4, beat)
            + [float(x) for x in rot(mask, prev_pitch % 12)] + one(12, (root - prev_pitch) % 12))


def spec_json() -> dict:
    return {"ioi": IOI, "intervals": INTERVALS, "gates": GATES, "parts": PARTS, "modes": MODES,
            "buckets": BUCKETS, "corpora": CORPORA, "center": CENTER, "ticks": TICKS, "nIn": N_IN, "nIvCtx": N_IV_CTX}
