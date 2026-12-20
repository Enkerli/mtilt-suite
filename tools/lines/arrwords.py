"""Arrangement words: what "smooth", "open" or "busy" mean for an arrangement, learned from a musicker's answers.

The same learner as lines and chords (describe.Word, docs/DESCRIPTORS.md), over named features of how the parts
of an arrangement move together. The arrangements come from Consort's arranger (arrangements.mjs): four bars of
a melody from the line corpus, for a choir or a sax section, each melody arranged four times (the arranger's own
weights, then three leans toward or away from smooth voice leading). Sounded with chordwords.render.

  features(row)            the named features below
  item(row)                the notes and chord labels the page draws, the audio's length
  versions(rows, melody)   the four arrangements of one melody
"""
import json
import numpy as np
import chordwords as cw

FEATURES = [
    ("steps", "parts moving by step or holding (under the melody)"),
    ("held", "notes held or repeated in the parts under the melody"),
    ("leaps", "leaps in the parts under the melody (more than a major third)"),
    ("move", "average distance the parts under the melody move (semitones)"),
    ("biggest", "size of the biggest moves (semitones)"),
    ("bass", "bass movement (semitones)"),
    ("contrary", "contrary motion between melody and bass"),
    ("block", "all parts moving the same way at once"),
    ("par58", "parallel fifths and octaves"),
    ("crossing", "crossings of parts"),
    ("spacing", "space between neighbouring upper parts (semitones)"),
    ("wide", "gaps wider than an octave between upper parts"),
    ("rough", "roughness per pair of notes"),
    ("melody_steps", "steps in the melody itself"),
    ("busy", "changes per second"),
    ("span", "span from bass to top (semitones)"),
]
KEYS = [k for k, _ in FEATURES]
COUNTED = {"steps", "leaps", "crossing", "held", "melody_steps", "wide", "par58"}


def load(path): return [json.loads(r) for r in open(path) if r.strip()]


def grid(row):
    """At every moment something starts: the pitch each part sounds (None if resting), top part first."""
    parts = sorted(row["parts"], key=lambda p: -np.mean([n[2] for n in p["notes"]]) if p["notes"] else 0)
    times = sorted({n[0] for p in parts for n in p["notes"]})
    def at(p, t):
        for s, d, q in p["notes"]:
            if s <= t + 1e-6 < s + d - 1e-6: return q
        return None
    G = [[at(p, t) for p in parts] for t in times]
    lead = next((i for i, p in enumerate(parts) if p.get("lead")), 0)
    return times, G, lead


def features(row):
    times, G, lead = grid(row); n = len(G[0]) if G else 0; x = {}
    under = [j for j in range(n) if j != lead]; bassj = n - 1
    moves, bassm, leadm, contrary, block, par, cross, sp, wide, rough, span = [], [], [], [], [], 0, 0, [], [], [], []
    for a, b in zip(G, G[1:]):
        d = [None if a[j] is None or b[j] is None else b[j] - a[j] for j in range(n)]
        moves += [abs(d[j]) for j in under if d[j] is not None]
        if d[bassj] is not None and bassj != lead: bassm.append(abs(d[bassj]))
        if d[lead] is not None: leadm.append(abs(d[lead]))
        if d[lead] and d[bassj]: contrary.append(np.sign(d[lead]) != np.sign(d[bassj]))
        mv = [np.sign(v) for v in d if v]
        if len(mv) >= 3: block.append(len(set(mv)) == 1 and len(mv) == sum(v is not None for v in d))
        for i in range(n):
            for j in range(i + 1, n):
                if None in (a[i], a[j], b[i], b[j]) or d[i] == 0: continue
                if (a[i] - a[j]) % 12 in (0, 7) and (b[i] - b[j]) % 12 == (a[i] - a[j]) % 12 and d[i] == d[j]: par += 1
    for s in G:
        v = [p for p in s if p is not None]
        if len(v) < 2: continue
        cross += any(s[j] is not None and s[j + 1] is not None and s[j] < s[j + 1] for j in range(n - 1))
        up = sorted(v)[1:]; gaps = np.diff(up) if len(up) > 1 else [0]
        sp.append(np.mean(gaps)); wide.append(np.max(gaps) > 12); span.append(max(v) - min(v))
        rough.append(cw.roughness(v) / (len(v) * (len(v) - 1) / 2))
    m = np.array(moves) if moves else np.zeros(1)
    x["steps"] = float(np.mean(m <= 2)); x["held"] = float(np.mean(m == 0)); x["leaps"] = float(np.mean(m > 4))
    x["move"] = float(m.mean()); x["biggest"] = float(np.percentile(m, 95))
    x["bass"] = float(np.mean(bassm)) if bassm else 0.0
    x["contrary"] = float(np.mean(contrary)) if contrary else 0.0
    x["block"] = float(np.mean(block)) if block else 0.0
    x["par58"] = par / max(1, len(G) - 1)
    x["crossing"] = cross / max(1, len(G))
    x["spacing"] = float(np.mean(sp)) if sp else 0.0; x["wide"] = float(np.mean(wide)) if wide else 0.0
    x["rough"] = float(np.mean(rough)) if rough else 0.0
    x["melody_steps"] = float(np.mean(np.array(leadm) <= 2)) if leadm else 0.0
    x["busy"] = len(G) / row["seconds"]; x["span"] = float(np.mean(span)) if span else 0.0
    return [x[k] for k in KEYS]


def item(row):
    notes = [n for p in row["parts"] for n in p["notes"]]
    return dict(notes=notes, labels=row["chords"], seconds=row["seconds"])


def versions(rows, melody): return [r for r in rows if r["melody"] == melody]
