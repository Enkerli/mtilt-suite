"""The riff writer: bass lines built the way many bass players build them, from a short riff that comes back.

The line model writes the riff (one or two bars, over the first chord), then the riff is played again over the
rest of the progression, moved to each chord's root, with what bass players do to keep a riff alive:

  variation   now and then a note moves to another chord tone, drops out, or a ghost note is added
  approach    the last note before a chord change becomes a step or half step from the next root
  fit         notes on strong beats that clash with the chord move to the nearest chord tone
  twist       the last bar's second half becomes a run into the next downbeat

How much of each is drawn at random for every riff, so the pool runs from a riff played straight four times to one
that keeps changing, and the groove measures (groovewords.py) have something to hear.

  write_riff(net, chords, seconds, bpm, rng, base=36)   notes [(onset s, duration s, pitch)], breath [(t, 0..1)], settings
"""
import numpy as np
import linemodel as lm


def _chord_at(chords, t):
    c = chords[0]
    for ch in chords:
        if ch[0] <= t + 1e-6: c = ch
    return c


def _nearest(p, pcs):
    """The pitch nearest p whose pitch class is in pcs."""
    return min((p + d for d in range(-6, 7) if (p + d) % 12 in pcs), key=lambda q: (abs(q - p), q))


def breath_for(notes, level=0.65):
    return lm.breath_curve(notes, [(level, min(1.0, level + 0.1), level * 0.8)] * len(notes))


def write_riff(net, chords, seconds, bpm, rng, base=36, settings=None):
    spb = 60.0 / bpm; bar = 4 * spb; nbars = max(1, int(round(seconds / bar)))
    s = dict(bars=int(rng.choice([1, 1, 2])), variation=float(rng.uniform(0, 0.35)), approach=float(rng.uniform(0, 1)),
             fit=bool(rng.random() < 0.7), twist=float(rng.uniform(0, 1)) > 0.5, temperature=float(rng.uniform(0.6, 1.4)))
    s.update(settings or {})
    L = s["bars"] * bar
    first = [c for c in chords if c[0] < L] or chords[:1]
    riff, _ = lm.write(net, lambda t: base + 1.5 * np.sin(2.1 * t), L, start_pitch=base, chords=first, take_style=True,
                       temperature=s["temperature"], seed=int(rng.integers(1 << 30)), bpm=bpm)
    riff = [(o, d, p) for o, d, p in riff if o < L - 1e-3]
    if not riff: riff = [(0.0, spb, base)]
    r0 = _chord_at(chords, 0.0)[1]
    notes = []
    for k in range(int(np.ceil(nbars / s["bars"]))):
        t0 = k * L
        if t0 >= seconds - 1e-3: break
        root = _chord_at(chords, t0)[1]; shift = ((root - r0 + 6) % 12) - 6
        for o, d, p in riff:
            t = t0 + o
            if t >= seconds - 1e-3: continue
            q = p + shift
            if s["variation"] and k > 0 and rng.random() < s["variation"]:
                act = rng.random(); pcs = set(_chord_at(chords, t)[2])
                if act < 0.4: q = _nearest(q + int(rng.choice([-3, 3, 7])), pcs)
                elif act < 0.7: continue                                    # a note drops out
                else: notes.append((t + d / 2, d / 2, q + int(rng.choice([-12, 7, 12]))))   # a ghost note after it, an octave or fifth away
            notes.append((t, min(d, seconds - t), q))
    notes.sort()
    if s["fit"]:
        out = []
        for o, d, p in notes:
            beat = (o / spb) % 1.0; pcs = set(_chord_at(chords, o)[2])
            if (beat < 0.05 or beat > 0.95) and p % 12 not in pcs:
                prev = out[-1][2] if out else None
                cands = sorted((p + k for k in range(-6, 7) if (p + k) % 12 in pcs and p + k != prev), key=lambda q: (abs(q - p), q))
                p = cands[0] if cands else _nearest(p, pcs)            # a chord tone, but not the note just played
            out.append((o, d, p))
        notes = out
    if s["approach"] > 0:
        for c in chords[1:]:
            before = [i for i, n in enumerate(notes) if n[0] < c[0] - 1e-3]
            if before and rng.random() < s["approach"]:
                i = before[-1]; o, d, p = notes[i]
                target = c[1] + 12 * round((p - c[1]) / 12)
                notes[i] = (o, d, target + int(rng.choice([-2, -1, 1, 2])))
    if s["twist"] and nbars >= 2:
        start = seconds - 2 * spb; keep = [n for n in notes if n[0] < start - 1e-3]
        nxt = _chord_at(chords, seconds - 1e-3); last = keep[-1][2] if keep else base
        target = nxt[1] + 12 * round((last - nxt[1]) / 12); step = 1 if target >= last else -1
        run = [last + step * abs(target - last) * i / 4 for i in range(1, 5)] if target != last else [last, last + 2, last + 4, last + 5]
        notes = keep + [(start + i * spb / 2, spb / 2 * 0.9, int(round(q))) for i, q in enumerate(run)]
    def fold(p):                                     # keep it in a bass's range, E1 to G3
        while p < 28: p += 12
        while p > 55: p -= 12
        return p
    notes = [(round(o, 4), round(max(0.05, d), 4), fold(int(p))) for o, d, p in notes]
    return notes, breath_for(notes), s
