"""
The drum groove model's kit, grid and features: one place for the reader
(gmd.py) and the trainer (train.py). GloriArp's player
(packages/learner/src/drummodel.ts) reads the same lists from the model file.

A groove is a run of sixteenth-note steps in 4/4. At each step each of nine
kit pieces either plays or not; a hit has a loudness (velocity 0-1) and a
timing (its offset from the step, -0.5 to +0.5 of a sixteenth). The nine are
Magenta's simplification of the dataset's Roland kit (Gillick et al., 2019).
"""
from __future__ import annotations

VOICES = ["kick", "snare", "closed hat", "open hat", "low tom", "mid tom", "high tom", "crash", "ride"]
# The pitches each voice gathers from the dataset's kit, and the General MIDI note it plays as.
PITCHES = [
    [36, 35], [38, 27, 28, 31, 32, 33, 34, 37, 39, 40, 56, 65, 66, 75, 85], [42, 44, 54, 68, 69, 70, 71, 73, 78, 80, 22],
    [46, 67, 72, 74, 79, 81, 26], [45, 29, 41, 43, 61, 64, 84], [48, 47, 60, 63, 77, 86, 87], [50, 30, 62, 76, 83],
    [49, 52, 55, 57, 58], [51, 53, 59, 82],
]
GM = [36, 38, 42, 46, 45, 47, 50, 49, 51]
STYLES = ["rock", "funk", "jazz", "latin", "hiphop", "soul", "afrocuban", "punk", "neworleans", "country", "pop",
          "reggae", "gospel", "afrobeat", "dance", "blues", "highlife", "middleeastern"]
STEPS = 16          # sixteenths in a 4/4 bar
PHRASE = 4          # bars in a phrase, for where a fill falls
BUCKETS = 3         # how busy, in the corpus's own thirds
NV = len(VOICES)
N_IN = 3 * NV + STEPS + PHRASE + len(STYLES) + 1 + BUCKETS


def voice_of(pitch: int) -> int | None:
    for k, ps in enumerate(PITCHES):
        if pitch in ps:
            return k
    return None


def one(n: int, k: int) -> list[float]:
    v = [0.0] * n
    v[max(0, min(n - 1, k))] = 1.0
    return v


def step_vec(prev_hits: list[int], prev_vel: list[float], prev_off: list[float], t: int, style: int, fill: bool, busy: int) -> list[float]:
    """The input for step t: what step t-1 did, where t falls, and the groove's settings."""
    return ([float(h) for h in prev_hits] + list(prev_vel) + list(prev_off) + one(STEPS, t % STEPS)
            + one(PHRASE, (t // STEPS) % PHRASE) + one(len(STYLES), style) + [1.0 if fill else 0.0] + one(BUCKETS, busy))


def spec_json() -> dict:
    return {"voices": VOICES, "gm": GM, "styles": STYLES, "steps": STEPS, "phrase": PHRASE, "buckets": BUCKETS, "nIn": N_IN}
