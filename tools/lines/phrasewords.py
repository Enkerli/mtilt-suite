"""Phrase words: what "surprising" (or "predictable", "restless") means for a melodic phrase, learned from answers.

The same learner as the other words (describe.Word, docs/DESCRIPTORS.md). A phrase is described by the lines'
eighteen named features (describe.FEATURES) and six more about surprise, most of them read from the line model
itself: how unlikely it finds each next interval and each next rhythm, given everything before it. That is the
model's own sense of expectation (it learned it from ProgGenie and Consort's lines and from your marked takes), so
"surprising" can be about what the model didn't see coming, as well as about leaps or notes outside the chord.

  features(net, notes, chords, bpm)   the 24 named features
  surprise(net, notes, chords, bpm)   bits per note, in pitch and in rhythm
"""
import numpy as np
import torch
import linemodel as lm, describe as ds

SURPRISE = [
    ("s_pitch", "surprise to the model in pitch (bits per note)"),
    ("s_rhythm", "surprise to the model in rhythm (bits per note)"),
    ("s_peak", "surprise at its most surprising moment (bits)"),
    ("s_late", "surprise saved for the end"),
    ("s_uneven", "unevenness of surprise (calm, then a jolt)"),
    ("figures", "figures that come back (repeated three-note shapes)"),
]
FEATURES = list(ds.FEATURES) + SURPRISE
COUNTED = set(ds.COUNTED) | {"figures"}


@torch.no_grad()
def surprise(net, notes, chords=(), bpm=100.0):
    """Bits for each note after the second: -log2 of the model's probability for its interval, and for its rhythm
    (in beats when the line has a pulse)."""
    line = lm.Line([tuple(n) for n in notes], [tuple(c) for c in chords], spb=60.0 / bpm)
    e = lm.encode(line)
    if e is None: return np.zeros(0), np.zeros(0)
    net.eval(); out, _ = net(torch.tensor(e["X"])[None])
    li = torch.log_softmax(out["int"][0], -1).gather(1, torch.tensor(e["int"])[:, None])[:, 0].numpy()
    if e["pulse"]:
        lr = torch.log_softmax(out["beat"][0], -1).gather(1, torch.tensor(np.maximum(e["beat"], 0))[:, None])[:, 0].numpy()
    else:
        lr = torch.log_softmax(out["ioi"][0], -1).gather(1, torch.tensor(e["ioi"])[:, None])[:, 0].numpy()
    return -li / np.log(2), -lr / np.log(2)


def features(net, notes, chords=(), bpm=100.0):
    base = list(ds.line_features(notes, chords, bpm))
    bp, br = surprise(net, notes, chords, bpm)
    if len(bp) < 3:
        return base + [0.0] * len(SURPRISE)
    both = bp + br; n = len(both); cut = int(n * 2 / 3)
    iv = [int(b[2] - a[2]) for a, b in zip(notes, notes[1:])]
    tri = [tuple(iv[i:i + 2]) for i in range(len(iv) - 1)]
    seen, back = set(), 0
    for t in tri:
        back += t in seen; seen.add(t)
    return base + [float(bp.mean()), float(br.mean()), float(np.max(both)),
                   float(both[cut:].mean() - both[:cut].mean()) if 0 < cut < n else 0.0,
                   float(both.std()), back / max(1, len(tri))]
