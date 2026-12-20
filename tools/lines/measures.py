"""Harmony and rhythm in a line, as plain numbers a musicker can read, rank by and steer with.

Harmony (needs chords):
  chord_tones   share of the notes that land on a strong place (on a beat, or held a while) that are chord tones
  tensions      share of all notes that are tensions over the chord sounding: 9ths, 11ths, 13ths and the altered
                ones (b9, #9, #11, b13), when they aren't chord tones
  other         share of notes that are neither (outside the chord and its usual tensions)
  resolves      of the notes that aren't chord tones, the share followed by a step (one or two semitones) to one
Rhythm (with a pulse; in free time only density and variety):
  syncopation   share of onsets off the beat that carry over the next beat (nothing starts on it)
  triplets      share of onsets on a triplet place
  variety       how many different note values the line uses (entropy of its durations, 0..1)
  density       notes per beat (per second in free time)
Line:
  leap          mean size of a move, in semitones
"""
import math
import numpy as np

TENSIONS = {1, 2, 3, 5, 6, 8, 9}          # b9, 9, #9, 11, #11, b13, 13 above the root


def chord_at(chords, t):
    c = None
    for ch in chords:
        if ch[0] <= t + 1e-6: c = ch
    return c


def measure(notes, chords=(), bpm=None):
    out = {}
    if len(notes) < 2: return out
    on = np.array([n[0] for n in notes]); du = np.array([n[1] for n in notes]); p = np.array([n[2] for n in notes])
    out["leap"] = round(float(np.mean(np.abs(np.diff(p)))), 2)
    spb = 60.0 / bpm if bpm else None
    if chords:
        kinds = []
        for s, d, q in notes:
            ch = chord_at(chords, s)
            if ch is None: kinds.append(None); continue
            rel = (q - ch[1]) % 12; pcs = {(pc - ch[1]) % 12 for pc in ch[2]}
            kinds.append("chord" if rel in pcs else "tension" if rel in TENSIONS else "other")
        k = [x for x in kinds if x]
        if k:
            out["tensions"] = round(k.count("tension") / len(k), 2); out["other"] = round(k.count("other") / len(k), 2)
            strong = [kinds[i] for i in range(len(notes)) if kinds[i] and (
                (spb and abs((on[i] / spb) % 1.0) < 0.04) or (not spb and du[i] > 0.3))]
            out["chord_tones"] = round(strong.count("chord") / len(strong), 2) if strong else None
            nct = [i for i in range(len(notes) - 1) if kinds[i] in ("tension", "other")]
            ok = [i for i in nct if abs(p[i + 1] - p[i]) <= 2 and kinds[i + 1] == "chord"]
            out["resolves"] = round(len(ok) / len(nct), 2) if nct else None
    if spb:
        b = on / spb; f = b % 1.0
        off = [i for i in range(len(b)) if 0.04 < f[i] < 0.96]
        def carries(i):
            nb = math.floor(b[i]) + 1; end = b[i] + du[i] / spb
            return end > nb - 0.02 and not np.any(np.abs(b - nb) < 0.04)
        out["syncopation"] = round(sum(carries(i) for i in off) / len(b), 2)
        out["triplets"] = round(float(np.mean([min(abs(x - 1 / 3), abs(x - 2 / 3)) < 0.04 for x in f])), 2)
        vals = np.round(np.diff(np.append(b, b[-1] + du[-1] / spb)) * 12) / 12
        total = (b[-1] + du[-1] / spb) - b[0]
        out["density"] = round(len(b) / max(total, 1e-6), 2)
    else:
        vals = np.round(np.log2(np.maximum(np.diff(np.append(on, on[-1] + du[-1])), 0.05)) * 2) / 2
        out["density"] = round(len(on) / max(on[-1] + du[-1] - on[0], 1e-6), 2)
    _, c = np.unique(vals, return_counts=True); q = c / c.sum()
    out["variety"] = round(float(-np.sum(q * np.log(q)) / math.log(8)), 2)
    return out
