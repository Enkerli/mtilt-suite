"""The line model: a small recurrent network that writes expressive lines, one note at a time.

What goes in at each note (everything known when the next note is about to start):
  - the move into the last note (an interval, -12..+12) and how long the last note lasted, and whether it
    was slurred or detached;
  - how the last note was breathed (breath at its start, its peak, its end), when that is known;
  - the chord sounding now, as its tones' positions above the last note (so "land on a chord tone" is one
    small step to learn), or no chord at all (free playing, as in a wind take);
  - the contour: where the line's shape is heading from the last note, in semitones, and its slope. In
    training the contour is the line's own smoothed pitch; when writing a new line it is a drawn shape
    (a DrawnQurve qurve, or one of the shapes in demo.py);
  - the register, the place in the phrase, and which kind of material it is (a generator's line or a take).

What comes out for the next note:
  - the interval from the last note (25 classes, -12..+12), how long until the note after (10 classes,
    80 ms to 2 s, log spaced), slurred or detached;
  - its breath: at its start, its peak and its end (0..1). Only takes carry breath, so only takes teach it.

Sizes: one GRU layer of 128 and four small heads, about 110 thousand numbers. It trains on a laptop CPU in
a minute or two; nothing about it needs a GPU.
"""
import json, math, os
import numpy as np
import torch
import torch.nn as nn

NINT = 25                                   # intervals -12..+12
IOI_EDGES = np.geomspace(0.08, 2.0, 9)      # 10 rhythm classes, in seconds between onsets
NIOI = len(IOI_EDGES) + 1
BEAT_DURS = np.array([0.25, 1 / 3, 0.5, 2 / 3, 0.75, 1.0, 1.5, 2.0, 3.0, 4.0])   # with a pulse: rhythm in beats
NBEAT = len(BEAT_DURS)
def beat_class(b): return int(np.argmin(np.abs(np.log(BEAT_DURS) - math.log(max(b, 0.05)))))
CONTOUR_SIGMA = 1.0                         # seconds: how broad the "shape" of a line is
GAP_DETACHED = 0.04                         # seconds of silence before the next note that make a note detached
PHRASE_GAP = 0.25                           # seconds of rest (and no breath) that end a phrase

def ioi_class(s): return int(np.searchsorted(IOI_EDGES, s))
def ioi_seconds(c):
    """A representative duration for a rhythm class (the middle of its bounds, geometrically)."""
    lo = IOI_EDGES[c - 1] if c > 0 else IOI_EDGES[0] / 1.5
    hi = IOI_EDGES[c] if c < len(IOI_EDGES) else IOI_EDGES[-1] * 1.5
    return float(math.sqrt(lo * hi))


# ---------------------------------------------------------------- lines: one format for every source

class Line:
    """A monophonic line: notes (onset s, duration s, pitch), chords (onset s, root, pcs) and, for a take,
    breath (time s, 0..1). `take` says whether it is someone's playing (it then may teach breath)."""
    def __init__(self, notes, chords=(), breath=None, take=False, name="", spb=None):
        self.notes = sorted(notes); self.chords = sorted(chords, key=lambda c: c[0])
        self.breath = breath; self.take = take; self.name = name
        self.spb = spb            # seconds per beat when the line has a pulse (generator lines), else None

def lines_from_corpus(path):
    """corpus.mjs output: times in beats, turned into seconds at each line's tempo."""
    out = []
    for row in open(path):
        if not row.strip(): continue
        r = json.loads(row); spb = 60.0 / r["bpm"]
        notes = [(n["t"] * spb, n["d"] * spb, n["p"]) for n in r["notes"]]
        chords = [(c["t"] * spb, c["root"], c["pcs"], c.get("sym", "")) for c in r["chords"]]
        out.append(Line(notes, chords, None, False, r.get("source", ""), spb))
    return out

def line_from_midi(path, name=None):
    """A take as a MIDI file: notes, and breath from CC2 (14-bit with CC34, as Vane reads it)."""
    import mido
    t, on, notes, breath, msb, wide = 0.0, {}, [], [], None, False
    for m in mido.MidiFile(path):
        t += m.time
        if m.type == "note_on" and m.velocity > 0: on[m.note] = t
        elif m.type in ("note_off", "note_on") and m.note in on:
            s = on.pop(m.note); notes.append((s, max(0.02, t - s), m.note))
        elif m.type == "control_change" and m.control == 2:
            msb = m.value; breath.append((t, m.value * 128 / 16383.0 if wide else m.value / 127.0))
        elif m.type == "control_change" and m.control == 34 and msb is not None:
            wide = True; breath.append((t, (msb * 128 + m.value) / 16383.0))
    for p, s in on.items(): notes.append((s, max(0.02, t - s), p))
    return Line(notes, (), breath or None, True, name or os.path.basename(path))


# ---------------------------------------------------------------- features

def contour(line, times):
    """The line's own shape: pitch smoothed over time (a Gaussian of CONTOUR_SIGMA s, weighted by duration)."""
    on = np.array([n[0] + n[1] / 2 for n in line.notes]); p = np.array([n[2] for n in line.notes], float)
    w = np.array([max(0.05, n[1]) for n in line.notes])
    out = []
    for t in np.atleast_1d(times):
        k = w * np.exp(-0.5 * ((on - t) / CONTOUR_SIGMA) ** 2)
        out.append(float(np.sum(k * p) / (np.sum(k) + 1e-9)))
    return np.array(out)

def breath_at(line, t):
    if not line.breath: return 0.0
    bt, bv = zip(*line.breath); return float(np.interp(t, bt, bv))

def note_expression(line, i):
    """Breath at a note's start, its peak, and its end."""
    s, d, _ = line.notes[i]
    if not line.breath: return (0.0, 0.0, 0.0)
    ts = np.linspace(s, s + d, 12)
    v = [breath_at(line, x) for x in ts]
    return (breath_at(line, s + min(0.02, d / 3)), max(v), breath_at(line, s + d - min(0.02, d / 3)))

def chord_at(line, t):
    c = None
    for ch in line.chords:
        if ch[0] <= t + 1e-6: c = ch
        else: break
    return c

def chord_after(chords, t):
    for ch in chords:
        if ch[0] > t + 1e-6: return ch
    return None

NPULSE = 9                                   # pulse flag, beat and bar phase (sin, cos), on the beat / 8th / 16th / triplet
NNEXT = 14                                   # the next chord's tones above the last note, whether there is one, how soon
NFEAT = NINT + NIOI + 1 + 3 + 12 + 1 + 2 + 1 + 2 + NPULSE + NNEXT + 1 + 1

def pulse_features(beat):
    """Where an onset falls against the pulse (beat = its time in beats from the line's start), or zeros."""
    x = np.zeros(NPULSE, np.float32)
    if beat is None: return x
    f = beat % 1.0; bar = (beat % 4.0) / 4.0
    near = lambda v: min(abs(f - v), abs(f - v - 1), abs(f - v + 1)) < 0.04
    x[0] = 1; x[1], x[2] = math.sin(2 * math.pi * f), math.cos(2 * math.pi * f)
    x[3], x[4] = math.sin(2 * math.pi * bar), math.cos(2 * math.pi * bar)
    x[5] = near(0); x[6] = near(0.5) and not x[5]; x[7] = (near(0.25) or near(0.75)); x[8] = (near(1 / 3) or near(2 / 3))
    return x

def step_features(prev_int, prev_ioi, prev_det, prev_expr, chord_pcs, last_pitch, cont_now, cont_ahead,
                  notes_in_phrase, phrase_start, take, expr_known, beat=None, next_pcs=None, to_next=1.0):
    """One input row. The same function serves training and writing, so they can't drift apart."""
    x = np.zeros(NFEAT, np.float32); k = 0
    if prev_int is not None: x[k + prev_int] = 1
    k += NINT
    if prev_ioi is not None: x[k + prev_ioi] = 1
    k += NIOI
    x[k] = prev_det; k += 1
    x[k:k + 3] = prev_expr; k += 3
    if chord_pcs is not None:
        for pc in chord_pcs: x[k + (pc - last_pitch) % 12] = 1
    k += 12
    x[k] = 1.0 if chord_pcs is not None else 0.0; k += 1
    x[k] = (cont_now - last_pitch) / 12.0; x[k + 1] = (cont_ahead - cont_now) / 12.0; k += 2
    x[k] = (last_pitch - 64) / 12.0; k += 1
    x[k] = min(notes_in_phrase, 16) / 16.0; x[k + 1] = float(phrase_start); k += 2
    x[k:k + NPULSE] = pulse_features(beat); k += NPULSE
    if next_pcs is not None:
        for pc in next_pcs: x[k + (pc - last_pitch) % 12] = 1
        x[k + 12] = 1.0; x[k + 13] = float(np.clip(to_next, 0, 1))
    k += NNEXT
    x[k] = float(take); k += 1
    x[k] = float(expr_known)
    return x

def encode(line, shape=None):
    """Inputs and targets for a whole line (predicting notes 1..n-1 from what came before). With `shape` (the
    drawn contour a line was written over), the contour inputs are that shape, as when the line was written."""
    N = line.notes; n = len(N)
    if n < 3: return None
    onsets = np.array([x[0] for x in N])
    if shape is not None:
        cont = np.array([float(shape(t)) for t in onsets]); ahead = np.array([float(shape(t + 0.5)) for t in onsets])
    else:
        cont = contour(line, onsets); ahead = contour(line, onsets + 0.5)
    X, Y_int, Y_ioi, Y_det, Y_exp, Y_beat = [], [], [], [], [], []
    expr = [note_expression(line, i) for i in range(n)] if line.breath else [(0, 0, 0)] * n
    known = line.breath is not None
    nip = 1
    for i in range(1, n):
        s0, d0, p0 = N[i - 1]; s1, d1, p1 = N[i]
        gap_before = s1 - (s0 + d0)
        rest = gap_before > PHRASE_GAP and (not known or breath_at(line, s0 + d0 + gap_before / 2) < 0.05)
        nip = 1 if rest else nip + 1
        prev_int = None if i == 1 else int(np.clip(N[i - 1][2] - N[i - 2][2], -12, 12)) + 12
        ch = chord_at(line, s1); nc = chord_after(line.chords, s1)
        spb = line.spb
        to_next = ((nc[0] - s1) / spb / 4.0 if spb else (nc[0] - s1) / 2.0) if nc else 1.0
        X.append(step_features(prev_int, ioi_class(s1 - s0), float(gap_before > GAP_DETACHED), expr[i - 1],
                               ch[2] if ch else None, p0, cont[i], ahead[i], nip, rest, line.take, known,
                               s1 / spb if spb else None, nc[2] if nc else None, to_next))
        Y_int.append(int(np.clip(p1 - p0, -12, 12)) + 12)
        nxt = N[i + 1][0] if i + 1 < n else s1 + d1
        Y_ioi.append(ioi_class(nxt - s1))
        Y_beat.append(beat_class((nxt - s1) / spb) if spb else -100)
        Y_det.append(float(i + 1 >= n or N[i + 1][0] - (s1 + d1) > GAP_DETACHED))
        Y_exp.append(expr[i])
    return dict(X=np.array(X), int=np.array(Y_int), ioi=np.array(Y_ioi), det=np.array(Y_det, np.float32),
                exp=np.array(Y_exp, np.float32), beat=np.array(Y_beat), known=known, pulse=bool(line.spb))


# ---------------------------------------------------------------- the network

class LineNet(nn.Module):
    def __init__(self, hidden=128):
        super().__init__()
        self.inp = nn.Linear(NFEAT, hidden); self.gru = nn.GRU(hidden, hidden, batch_first=True)
        self.h_int = nn.Linear(hidden, NINT); self.h_ioi = nn.Linear(hidden, NIOI)
        self.h_det = nn.Linear(hidden, 1); self.h_exp = nn.Linear(hidden, 3); self.h_beat = nn.Linear(hidden, NBEAT)

    def forward(self, x, h=None):
        z, h = self.gru(torch.tanh(self.inp(x)), h)
        return dict(int=self.h_int(z), ioi=self.h_ioi(z), det=self.h_det(z).squeeze(-1),
                    exp=torch.sigmoid(self.h_exp(z)), beat=self.h_beat(z)), h

def batches(encoded, size, rng):
    idx = rng.permutation(len(encoded))
    for b in range(0, len(idx), size):
        group = [encoded[j] for j in idx[b:b + size]]; L = max(len(e["int"]) for e in group)
        def pad(key, dtype, width=None, fill=0):
            out = np.full((len(group), L) + ((width,) if width else ()), fill, dtype)
            for r, e in enumerate(group): out[r, :len(e[key])] = e[key]
            return torch.tensor(out)
        mask = torch.zeros(len(group), L)
        for r, e in enumerate(group): mask[r, :len(e["int"])] = 1
        known = torch.tensor([float(e["known"]) for e in group])[:, None] * mask
        yield pad("X", np.float32, NFEAT), pad("int", np.int64), pad("ioi", np.int64), pad("det", np.float32), pad("exp", np.float32, 3), mask, known, pad("beat", np.int64, fill=-100)

def losses(net, batch):
    X, yi, yo, yd, ye, mask, known, yb = batch
    out, _ = net(X)
    ce = nn.functional.cross_entropy
    li = (ce(out["int"].transpose(1, 2), yi, reduction="none") * mask).sum()
    lo = (ce(out["ioi"].transpose(1, 2), yo, reduction="none") * mask).sum()
    ld = (nn.functional.binary_cross_entropy_with_logits(out["det"], yd, reduction="none") * mask).sum()
    le = (((out["exp"] - ye) ** 2).sum(-1) * known).sum()
    lb = ce(out["beat"].transpose(1, 2), yb, reduction="sum", ignore_index=-100)
    return li, lo, ld, le, mask.sum(), known.sum(), lb, (yb >= 0).sum()

def train(net, encoded, epochs, lr=2e-3, seed=0, size=32, every=None):
    """Plain Adam. `every(epoch)` is called after each epoch (for learning curves)."""
    opt = torch.optim.Adam(net.parameters(), lr=lr); rng = np.random.default_rng(seed); torch.manual_seed(seed)
    for ep in range(epochs):
        net.train()
        for b in batches(encoded, size, rng):
            li, lo, ld, le, n, nk, lb, nb = losses(net, b)
            loss = (li + lo + 0.3 * ld) / n + (8.0 * le / nk if nk > 0 else 0.0) + (lb / nb if nb > 0 else 0.0)
            opt.zero_grad(); loss.backward(); nn.utils.clip_grad_norm_(net.parameters(), 1.0); opt.step()
        if every: every(ep + 1)
    return net

TAKE_COL = NFEAT - 2                      # the take flag, then expression known
EXPR_COL = NINT + NIOI + 1                # the last note's breath (three columns)

@torch.no_grad()
def evaluate(net, encoded, as_generator=False):
    """Bits per note for the interval and for the rhythm, and the mean breath error (0..1) where known.
    as_generator=True reads takes as if they were generator lines (for a model that never saw a take)."""
    net.eval(); ti = to = te = n = nk = tb = nb = 0.0
    if as_generator:
        def plain(X):
            X = X.copy(); X[:, TAKE_COL:] = 0; X[:, EXPR_COL:EXPR_COL + 3] = 0; return X
        encoded = [dict(e, X=plain(e["X"])) for e in encoded]
    for b in batches(encoded, 64, np.random.default_rng(0)):
        li, lo, ld, le, m, k, lb, mb = losses(net, b)
        ti += float(li); to += float(lo); n += float(m); tb += float(lb); nb += float(mb)
        X, yi, yo, yd, ye, mask, known, yb = b; out, _ = net(X)
        te += float((torch.abs(out["exp"] - ye).mean(-1) * known).sum()); nk += float(k)
    L2 = math.log(2)
    return dict(interval_bits=ti / n / L2, rhythm_bits=to / n / L2, breath_error=(te / nk) if nk else None, notes=int(n),
                beat_rhythm_bits=(tb / nb / L2) if nb else None)

def line_logprob(net, e):
    """How likely the network finds a whole line: the sum of log-probabilities of its intervals, rhythms and
    articulations (breath left out). Differentiable, for learning from rankings."""
    out, _ = net(torch.tensor(e["X"])[None])
    li = torch.log_softmax(out["int"][0], -1).gather(1, torch.tensor(e["int"])[:, None]).sum()
    lo = torch.log_softmax(out["ioi"][0], -1).gather(1, torch.tensor(e["ioi"])[:, None]).sum()
    ld = -nn.functional.binary_cross_entropy_with_logits(out["det"][0], torch.tensor(e["det"]), reduction="sum")
    if e.get("pulse"):            # a line with a pulse is judged on its rhythm in beats, not in seconds
        lo = torch.log_softmax(out["beat"][0], -1).gather(1, torch.tensor(np.maximum(e["beat"], 0))[:, None]).sum()
    return li + lo + ld, out

def save(net, path, meta=None):
    torch.save(dict(state=net.state_dict(), meta=meta or {}, nfeat=NFEAT), path)

def load(path):
    d = torch.load(path, weights_only=False); net = LineNet(); net.load_state_dict(d["state"]); return net, d.get("meta", {})


# ---------------------------------------------------------------- writing a new line

@torch.no_grad()
def write(net, shape, seconds=8.0, start_pitch=62, chords=(), take_style=True, temperature=0.85, seed=1,
          breath_from_model=True, bpm=None, repeat_penalty=2.0, low=28, high=96, legacy=False):
    """A new line that follows `shape` (a function from seconds to a MIDI pitch, the drawn contour), over
    `chords` [(onset s, root, pcs, ...)] if any. With `bpm` the line has a pulse: its rhythm comes in beats
    (sixteenths, triplets, dotted values) and it knows where each note falls in the bar.
    Repeated notes are held back: the same pitch again costs `repeat_penalty` (in logits; twice as much right
    after a repeat), since the generators the model learned from repeat far more than players do (Alex,
    2026-12-20: "there should likely be way fewer of those, throughout"). Moves that would leave low..high are
    not drawn (pitches used to be clipped, which turned a low bass line into the same note over and over).
    legacy=True writes as before that change (no penalty, pitches clipped to 36..96), for listening comparisons.
    Returns notes [(onset, duration, pitch)] and breath [(t, 0..1)]."""
    net.eval(); rng = np.random.default_rng(seed)
    if legacy: repeat_penalty, low, high = 0.0, 36, 96
    line_chords = sorted(chords, key=lambda c: c[0]); spb = 60.0 / bpm if bpm else None
    def chord_now(t):
        c = None
        for ch in line_chords:
            if ch[0] <= t + 1e-6: c = ch
        return c
    t, p = 0.0, int(start_pitch)
    notes, exprs = [], []
    prev_int, prev_ioi, prev_det, prev_expr = None, None, 0.0, (0.0, 0.0, 0.0)
    nip, h, first = 1, None, True
    while t < seconds - 1e-6:
        ch = chord_now(t); nc = chord_after(line_chords, t)
        to_next = ((nc[0] - t) / spb / 4.0 if spb else (nc[0] - t) / 2.0) if nc else 1.0
        x = step_features(prev_int, prev_ioi, prev_det, prev_expr, ch[2] if ch else None, p,
                          float(shape(t)), float(shape(t + 0.5)), nip, first, take_style, take_style,
                          t / spb if spb else None, nc[2] if nc else None, to_next)
        out, h = net(torch.tensor(x)[None, None, :], h)
        def draw(logits):
            q = torch.softmax(logits[0, 0] / temperature, -1).numpy(); return int(rng.choice(len(q), p=q / q.sum()))
        li = out["int"].clone()
        if repeat_penalty: li[0, 0, 12] -= repeat_penalty * (2.0 if prev_int == 12 else 1.0)
        ivs = torch.arange(NINT) - 12
        if not legacy: li[0, 0, (p + ivs < low) | (p + ivs > high)] = -1e9
        iv = draw(li) - 12
        if spb:
            dur = float(BEAT_DURS[draw(out["beat"])]) * spb; io = ioi_class(dur)
        else:
            io = draw(out["ioi"]); dur = ioi_seconds(io)
        det = float(torch.sigmoid(out["det"][0, 0]) > rng.random())
        ex = tuple(float(v) for v in out["exp"][0, 0])
        q = int(np.clip(p + iv, low, high))
        notes.append((t, dur * (0.75 if det else 0.98), q)); exprs.append(ex if breath_from_model else (0.55, 0.65, 0.55))
        prev_int = int(np.clip(q - p, -12, 12)) + 12; prev_ioi = io; prev_det = det; prev_expr = ex if take_style else (0, 0, 0)
        p, t, first, nip = q, t + dur, False, nip + 1
    breath = breath_curve(notes, exprs)
    return notes, breath

def breath_curve(notes, exprs):
    """Breath points from each note's start, peak and end; a detached note lets the breath fall between."""
    pts = [(max(0.0, notes[0][0] - 0.05), 0.0)]
    for (s, d, _), (b0, bp, b1) in zip(notes, exprs):
        pts += [(s + 0.005, max(0.05, b0)), (s + 0.35 * d, max(0.05, bp)), (s + d - 0.005, max(0.05, b1))]
    pts.append((notes[-1][0] + notes[-1][1] + 0.06, 0.0))
    return pts

def to_midi(notes, breath, path):
    import mido
    mf = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); mf.tracks.append(tr)
    tr.append(mido.MetaMessage("set_tempo", tempo=500000))         # 120 bpm: 960 ticks per second
    ev = [(s, 1, mido.Message("note_on", note=p, velocity=90)) for s, d, p in notes]
    ev += [(s + d, 0, mido.Message("note_off", note=p, velocity=0)) for s, d, p in notes]
    ev += [(t, 2, mido.Message("control_change", control=2, value=int(round(np.clip(v, 0, 1) * 127)))) for t, v in breath]
    ev.sort(key=lambda e: (e[0], e[1])); last = 0
    for t, _, m in ev:
        tick = int(round(t * 960)); m.time = max(0, tick - last); last = max(last, tick); tr.append(m)
    mf.save(path)

def events_for_windcore(notes, breath):
    """The same line as WindCore's renderer reads it (WindCore/tools/wc.py)."""
    ev = [(t, "breath", float(v)) for t, v in breath]
    ev += [(s, "on", p) for s, d, p in notes] + [(s + d, "off", p) for s, d, p in notes]
    ev.sort(key=lambda e: (e[0], 0 if e[1] == "off" else 1))
    ev.append((ev[-1][0] + 0.6, "end", 0))
    return ev
