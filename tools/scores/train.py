#!/usr/bin/env python3
"""
Trains the score line model on the lines extract.py wrote, checks it, and
saves it where GloriArp finds it.

    python tools/scores/train.py [lines=build/scores/lines.jsonl] [out=build/scores/score-lines.json]
                                 [minutes=20] [hidden=192] [patience=3000] [seed=1] [install=1] [name="Scores, …"]
                                 [max_notes=6000000] [device=mps|cpu] [open=0] [holdout=composers:0/5]

holdout=composers:K/N tests on whole composers the model never heard: the
composers, sorted by surname, are dealt into N groups in turn, and group K is
held out (every line of theirs). evaluate.py runs all N and adds them up.
Without it, whole scores are held out at random, so a held-out piece may be
by a composer the model trained on.

open=1 trains only on what tools/scores/clearances.json clears for the open
model, with its evidence: today OpenScore Lieder (CC0, lieder.py), the Mutopia
Project's CC0 pieces (mutopia.py) and PDMX's kept scores (the music is public
domain or CC0; the dataset itself is CC BY 4.0, so a shared model credits it at
the root, never in what it plays). The open model takes public-domain and CC0
music only, that file's "accepts" list; the model itself is CC0. The folk
collections stay private (O'Neill's transcriptions are GPL, the Nottingham
collection states no licence), and so do lines a private model taught, until
clearances.json names their teacher. The model says which it is
("shareable"). Without open=1 it may learn from anything, and stays private.

Either way every line has to say where it comes from ("source" and "src"), or
training stops. The list of every piece that taught the model, or was held out
to test it, is written beside it (<model>.sources.jsonl), and the model carries
that list's fingerprint.

The model (spec.py has the events): a GRU reads the notes so far; one head
says when the next note comes, a second which interval it moves by, given the
chord where it lands as seen from the last note, and a third how long it
sounds. Each line also carries its context: melody or bass, major or minor,
how busy (three steps) and how wide (three steps), measured on the line
itself, so at play time these are four settings.

At the end it prints, on lines it never trained on:
  how often each head guesses the true next step, against always guessing
  the most common one; and, for lines it plays itself over those lines'
  chords, how many notes repeat the note before and how many are chord
  tones, against the real lines;
  bits per interval: how surprised the model is by each real interval
  (lower is better), against counting interval patterns in the training
  lines (a variable-order Markov model, up to four intervals back, as in
  IDyOM) and against each part's interval frequencies alone. The model also
  knows the rhythm and the chord, which the two baselines don't.

install=1 also puts the model in the suite library (macOS:
~/Library/Application Support/MTILT/Library/items), where GloriArp lists it
under "Lines from public-domain scores". The model holds no score, only
weights learned from them, and stays on this computer (localOnly).
"""
from __future__ import annotations

import base64
import hashlib
import json
import math
import os
import random
import sys
import time
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import torch
from torch import nn

sys.path.insert(0, str(Path(__file__).resolve().parent))
import clearances  # noqa: E402
from install import install as install_model  # noqa: E402
from spec import (CENTER, CORPORA, GATES, INTERVALS, IOI, MODES, N_GATE, N_IN, N_IOI, N_IV, N_IV_CTX, PARTS, TICKS,  # noqa: E402
                  cond_vec, event_vec, gate_class, ioi_class, iv_class, iv_ctx, onset_allowed, spec_json)

WINDOW = 64
LICENCES = {"pdmx": "Public domain or CC0 music from PDMX (dataset CC BY 4.0, Long et al., 2024); composers who died by 1950, and traditional",
            "pdmx-own": "CC0 music from PDMX (dataset CC BY 4.0, Long et al., 2024); pieces their uploaders composed and dedicated CC0",
            "lieder": "OpenScore Lieder, CC0 (Gotham and Jonas, 2021)",
            "mutopia": "The Mutopia Project, pieces whose own header says CC0-1.0, composers who died by 1950 (mutopia.py)",
            "oneills": "O'Neill's Music of Ireland, ABC transcriptions by the O'Neill's Project, GPL-2.0-or-later",
            "nottingham": "Nottingham Music Database (ABC version), no licence stated"}
REPEAT = INTERVALS.index(0)


class Net(nn.Module):
    def __init__(self, hidden: int):
        super().__init__()
        self.hidden = hidden
        self.gru = nn.GRU(N_IN, hidden, batch_first=True)
        self.drop = nn.Dropout(0.25)  # training only; GloriArp plays without it
        self.ioi = nn.Linear(hidden, N_IOI)
        self.iv1 = nn.Linear(hidden + N_IV_CTX, 128)
        self.iv2 = nn.Linear(128, N_IV)
        self.gate = nn.Linear(hidden + N_IOI + N_IV, N_GATE)

    def heads(self, h, ivc, ioi1h, iv1h):
        return (self.ioi(h), self.iv2(torch.tanh(self.iv1(torch.cat([h, ivc], -1)))),
                self.gate(torch.cat([h, ioi1h, iv1h], -1)))


def buckets_of(stats: list[dict]) -> dict:
    """Corpus thirds for how busy (notes per beat) and how wide (semitones) a line is, per part."""
    out = {}
    for part in PARTS:
        dens = sorted(x["density"] for x in stats if x["part"] == part) or [1.0]
        spans = sorted(x["span"] for x in stats if x["part"] == part) or [12]
        q = lambda xs, f: float(xs[min(len(xs) - 1, int(f * len(xs)))])  # noqa: E731
        out[part] = {"density": [q(dens, 1 / 3), q(dens, 2 / 3)], "span": [q(spans, 1 / 3), q(spans, 2 / 3)]}
    return out


def folk_of(l: dict) -> float:
    return float(CORPORA.index(l.get("corpus", "scores")))


def density(l: dict) -> float:
    ev = l["events"]
    beats = max(1.0, (ev[-1][0] + ev[-1][2] - ev[0][0]) / TICKS)
    return len(ev) / beats


def span(l: dict) -> int:
    ps = [e[1] for e in l["events"]]
    return max(ps) - min(ps)


def bucket(x: float, cuts: list[float]) -> int:
    return 0 if x <= cuts[0] else 1 if x <= cuts[1] else 2


def tensors(l: dict, bk: dict):
    """One line as model inputs and targets."""
    part = PARTS.index(l["part"])
    b = bk[l["part"]]
    cond = cond_vec(part, l["mode"], bucket(density(l), b["density"]), bucket(span(l), b["span"]), folk_of(l))
    ev, num, center = l["events"], l["num"], CENTER[l["part"]]
    xs, ivcs, t_ioi, t_iv, t_gate = [], [], [], [], []
    # Each input is one note as heard when it starts: the time since the note
    # before, the interval from it, and how much of the gap before it that
    # note filled. From there: when the next note comes, the interval to it,
    # and how much of the gap this note fills.
    for t in range(len(ev) - 1):
        on, p, d, r, m = ev[t]
        gap = ev[t + 1][0] - on
        if t:
            prev = ev[t - 1]
            ioi_k, iv_k, gate_k = ioi_class(on - prev[0]), iv_class(p - prev[1]), gate_class(prev[2], on - prev[0])
        else:
            ioi_k, iv_k, gate_k = ioi_class(TICKS), iv_class(0), N_GATE - 1
        xs.append(event_vec(ioi_k, iv_k, gate_k, on, num, p, r, m, center, t == 0, cond))
        on2, p2, _, r2, m2 = ev[t + 1]
        k_ioi = ioi_class(gap)
        ivcs.append(iv_ctx(k_ioi, on2, num, p, r2, m2))
        t_ioi.append(k_ioi)
        t_iv.append(iv_class(p2 - p))
        t_gate.append(gate_class(d, gap))
    return xs, ivcs, t_ioi, t_iv, t_gate


# The same steps as tensors(), kept as small integers so a large corpus fits in
# memory; features() builds the vectors a batch at a time, and selftest()
# checks they equal spec.py's, number for number.
COLS = ["ioi", "iv", "gate", "on", "num", "p", "r", "m", "center", "first", "part", "mode", "dens", "span", "corpus",
        "k_ioi", "on2", "r2", "m2", "t_ioi", "t_iv", "t_gate"]


def compact(l: dict, bk: dict) -> np.ndarray:
    part = PARTS.index(l["part"])
    b = bk[l["part"]]
    dens, spn = bucket(density(l), b["density"]), bucket(span(l), b["span"])
    ev, num, center = l["events"], l["num"], CENTER[l["part"]]
    rows = []
    for t in range(len(ev) - 1):
        on, p, d, r, m = ev[t]
        gap = ev[t + 1][0] - on
        if t:
            prev = ev[t - 1]
            ioi_k, iv_k, gate_k = ioi_class(on - prev[0]), iv_class(p - prev[1]), gate_class(prev[2], on - prev[0])
        else:
            ioi_k, iv_k, gate_k = ioi_class(TICKS), iv_class(0), N_GATE - 1
        on2, p2, _, r2, m2 = ev[t + 1]
        k_ioi = ioi_class(gap)
        rows.append([ioi_k, iv_k, gate_k, on, num, p, r, m, center, int(t == 0), part, l["mode"], dens, spn, int(folk_of(l)),
                     k_ioi, on2, r2, m2, k_ioi, iv_class(p2 - p), gate_class(d, gap)])
    return np.asarray(rows, dtype=np.int64)


def _one(k: np.ndarray, n: int) -> np.ndarray:
    out = np.zeros((len(k), n), dtype=np.float32)
    out[np.arange(len(k)), np.clip(k, 0, n - 1)] = 1
    return out


def _rot(mask: np.ndarray, by: np.ndarray) -> np.ndarray:
    idx = (by[:, None] + np.arange(12)[None, :]) % 12
    return ((mask[:, None] >> idx) & 1).astype(np.float32)


def features(A: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    c = {k: A[:, i] for i, k in enumerate(COLS)}
    pos, beat = c["on"] % TICKS, np.minimum(3, (c["on"] // TICKS) % c["num"])
    duple = (c["num"] % 3 != 0).astype(np.float32)[:, None]
    X = np.concatenate([
        _one(c["ioi"], N_IOI), _one(c["iv"], N_IV), _one(c["gate"], N_GATE), _one(pos, TICKS), _one(beat, 4),
        duple, 1 - duple, _one((c["p"] - c["r"]) % 12, 12), ((c["m"] >> (c["p"] % 12)) & 1).astype(np.float32)[:, None],
        _rot(c["m"], c["r"]), ((c["p"] - c["center"]) / 12.0).astype(np.float32)[:, None], c["first"].astype(np.float32)[:, None],
        _one(c["part"], len(PARTS)), _one(c["mode"], len(MODES)), _one(c["dens"], 3), _one(c["span"], 3), _one(c["corpus"], len(CORPORA))], axis=1)
    pos2, beat2 = c["on2"] % TICKS, np.minimum(3, (c["on2"] // TICKS) % c["num"])
    C = np.concatenate([_one(c["k_ioi"], N_IOI), _one(pos2, TICKS), _one(beat2, 4), _rot(c["m2"], c["p"] % 12), _one((c["r2"] - c["p"]) % 12, 12)], axis=1)
    return X, C


def selftest(lines: list[dict], bk: dict) -> None:
    for l in lines[:5]:
        xs, ivcs, a, b, cc = tensors(l, bk)
        X, C = features(compact(l, bk))
        assert np.allclose(X, np.asarray(xs, dtype=np.float32), atol=1e-6), "features() and spec.event_vec() disagree"
        assert np.allclose(C, np.asarray(ivcs, dtype=np.float32), atol=1e-6), "features() and spec.iv_ctx() disagree"


def windows(lines, bk):
    out = []
    for l in lines:
        A = compact(l, bk)
        for s in range(0, len(A), WINDOW):
            if len(A) - s >= 8:
                out.append(A[s:s + WINDOW])
    return out


def batch(ws, device):
    T = max(len(w) for w in ws)
    B = len(ws)
    X = np.zeros((B, T, N_IN), dtype=np.float32)
    C = np.zeros((B, T, N_IV_CTX), dtype=np.float32)
    Y = np.full((3, B, T), -100, dtype=np.int64)
    for i, A in enumerate(ws):
        n = len(A)
        X[i, :n], C[i, :n] = features(A)
        Y[:, i, :n] = A[:, -3:].T
    return torch.from_numpy(X).to(device), torch.from_numpy(C).to(device), torch.from_numpy(Y).to(device)


def step_loss(net, X, C, Y, device):
    h, _ = net.gru(X)
    h = net.drop(h)
    ioi1h = nn.functional.one_hot(Y[0].clamp(min=0), N_IOI).float()
    iv1h = nn.functional.one_hot(Y[1].clamp(min=0), N_IV).float()
    lo_ioi, lo_iv, lo_gate = net.heads(h, C, ioi1h, iv1h)
    ce = nn.functional.cross_entropy
    losses = [ce(lo.reshape(-1, lo.shape[-1]), y.reshape(-1), ignore_index=-100) for lo, y in ((lo_ioi, Y[0]), (lo_iv, Y[1]), (lo_gate, Y[2]))]
    accs = []
    for lo, y in ((lo_ioi, Y[0]), (lo_iv, Y[1]), (lo_gate, Y[2])):
        mask = y >= 0
        accs.append(((lo.argmax(-1) == y) & mask).sum().item() / max(1, mask.sum().item()))
    return sum(losses), [l.item() for l in losses], accs


# ── Bits per interval ────────────────────────────────────────────────────────

LN2 = math.log(2)


def model_bits(net, vw) -> float:
    """Mean surprise of the model at each held-out interval, in bits."""
    tot, cnt = 0.0, 0
    with torch.no_grad():
        for v in range(0, len(vw), 256):
            X, C, Y = batch(vw[v:v + 256], "cpu")
            h, _ = net.gru(X)
            ioi1h = nn.functional.one_hot(Y[0].clamp(min=0), N_IOI).float()
            iv1h = nn.functional.one_hot(Y[1].clamp(min=0), N_IV).float()
            _, lo_iv, _ = net.heads(h, C, ioi1h, iv1h)
            tot += nn.functional.cross_entropy(lo_iv.reshape(-1, N_IV), Y[1].reshape(-1), ignore_index=-100, reduction="sum").item()
            cnt += int((Y[1] >= 0).sum().item())
    return tot / max(1, cnt) / LN2


def interval_baselines(tw, vw, order: int = 4) -> dict:
    """Two baselines on the same held-out intervals: each part's interval
    frequencies (add-one), and a variable-order Markov model over the
    intervals before (Witten-Bell blending from no context up to `order`
    intervals back, as in PPM and IDyOM's long-term model)."""
    counts: dict[tuple, Counter] = {}
    for w in tw:
        part, ys = int(w[0, 10]), [int(y) for y in w[:, -2]]
        for t, y in enumerate(ys):
            for k in range(0, min(order, t) + 1):
                counts.setdefault((part, tuple(ys[t - k:t])), Counter())[y] += 1
    totals = {key: (sum(c.values()), len(c)) for key, c in counts.items()}
    mk = fr = 0.0
    n = 0
    for w in vw:
        part, ys = int(w[0, 10]), [int(y) for y in w[:, -2]]
        for t, y in enumerate(ys):
            p = 1.0 / N_IV
            for k in range(0, min(order, t) + 1):
                key = (part, tuple(ys[t - k:t]))
                c = counts.get(key)
                if c is None:
                    break
                tot, types = totals[key]
                if k == 0:
                    fr += -math.log2((c[y] + 1) / (tot + N_IV))
                p = (c[y] + types * p) / (tot + types)
            if (part, ()) not in counts:
                fr += -math.log2(1.0 / N_IV)
            mk += -math.log2(p)
            n += 1
    return {"markov": mk / max(1, n), "frequencies": fr / max(1, n)}


# ── Playing it, as GloriArp will (scoremodel.ts) ─────────────────────────────

def sample(logits: np.ndarray, temp: float, rng: random.Random) -> int:
    z = logits / max(1e-3, temp)
    z = np.exp(z - z.max())
    z /= z.sum()
    x, acc = rng.random(), 0.0
    for k, p in enumerate(z):
        acc += p
        if x < acc:
            return k
    return len(z) - 1


@torch.no_grad()
def play(net, chords_at, length: int, num: int, part: str, cond: list[float], rng: random.Random,
         temp: float = 0.9, repeat_penalty: float = 2.5, low: int | None = None, high: int | None = None) -> list[tuple[int, int, int]]:
    """A line over chords: [(onset, pitch, dur)], chords_at(onset) → (root, mask)."""
    center = CENTER[part]
    low = low if low is not None else center - 14
    high = high if high is not None else center + 16
    root, mask = chords_at(0)
    tones = [q for q in range(center - 6, center + 7) if (mask >> (q % 12)) & 1] or [center]
    pitch = min(tones, key=lambda q: abs(q - center)) if part == "bass" else rng.choice(tones)
    on, notes = 0, []
    h = torch.zeros(1, 1, net.hidden)
    ioi_k, iv_k, gate_k, prev_rep = ioi_class(TICKS), iv_class(0), N_GATE - 1, False
    first = True
    while True:
        r, m = chords_at(on)
        x = torch.tensor([event_vec(ioi_k, iv_k, gate_k, on, num, pitch, r, m, center, first, cond)])
        _, h = net.gru(x.unsqueeze(0), h)
        hv = h[0]
        lo_ioi = net.ioi(hv)[0].numpy().copy()
        for k, gap in enumerate(IOI):
            if not onset_allowed(on, on + gap):
                lo_ioi[k] = -1e9
        k_ioi = sample(lo_ioi, temp, rng)
        nxt = on + IOI[k_ioi]
        ioi1h = nn.functional.one_hot(torch.tensor([k_ioi]), N_IOI).float()
        # the gate of the note now sounding, then on to the next
        if nxt >= length:
            notes.append((on, pitch, max(1, length - on)))
            break
        r2, m2 = chords_at(nxt)
        ivc = torch.tensor([iv_ctx(k_ioi, nxt, num, pitch, r2, m2)])
        lo = net.iv2(torch.tanh(net.iv1(torch.cat([hv, ivc], -1))))[0].numpy().copy()
        lo[REPEAT] -= repeat_penalty * (2 if prev_rep else 1)
        for k, iv in enumerate(INTERVALS):
            if not (low <= pitch + iv <= high):
                lo[k] = -1e9
        k_iv = sample(lo, temp, rng)
        iv1h = nn.functional.one_hot(torch.tensor([k_iv]), N_IV).float()
        k_gate = sample(net.gate(torch.cat([hv, ioi1h, iv1h], -1))[0].numpy(), temp, rng)
        notes.append((on, pitch, max(1, int(round(GATES[k_gate] * IOI[k_ioi])))))
        prev_rep = INTERVALS[k_iv] == 0
        pitch += INTERVALS[k_iv]
        on, ioi_k, iv_k, gate_k, first = nxt, k_ioi, k_iv, k_gate, False
    return notes


def rates(notes, chords_at) -> tuple[float, float]:
    ps = [p for _, p, _ in notes]
    rep = sum(1 for a, b in zip(ps, ps[1:]) if a == b) / max(1, len(ps) - 1)
    ct = sum(1 for on, p, _ in notes if (chords_at(on)[1] >> (p % 12)) & 1) / max(1, len(notes))
    return rep, ct


# ── Saving ───────────────────────────────────────────────────────────────────

def b64(t: torch.Tensor) -> dict:
    a = t.detach().cpu().numpy().astype("<f4")
    return {"shape": list(a.shape), "data": base64.b64encode(a.tobytes()).decode()}


def main() -> None:
    kv = dict(a.split("=", 1) for a in sys.argv[1:] if "=" in a)
    # One file or several, comma-separated (the scores and the folk tunes).
    paths = [Path(x) for x in kv.get("lines", "build/scores/lines.jsonl,build/scores/lieder.jsonl,build/scores/mutopia.jsonl,build/scores/folk.jsonl").split(",")]
    paths = [x for x in paths if x.exists()] or sys.exit("no lines to train on: run extract.py (and folk.py) first")
    out = Path(kv.get("out", "build/scores/score-lines.json"))
    minutes = float(kv.get("minutes", 20))
    hidden = int(kv.get("hidden", 192))
    patience = int(kv.get("patience", 3000))
    seed = int(kv.get("seed", 1))
    install = kv.get("install", "1") == "1"
    random.seed(seed)
    torch.manual_seed(seed)
    open_only = kv.get("open", "0") == "1"
    cleared = clearances.reader()
    # Two passes over the file, so a large corpus never sits in memory whole:
    # first each line's size and measures, then the chosen lines, compacted.
    import zlib
    def rows():
        i = 0
        for pth in paths:
            with open(pth, encoding="utf-8") as f:
                for row in f:
                    yield i, row
                    i += 1

    stats = []
    if True:
        for i, row in rows():
            l = json.loads(row)
            if len(l["events"]) < 9:
                continue
            source = l.get("source")
            if not source or not l.get("src"):
                sys.exit(f"line {i + 1} of the material doesn't say where it comes from (source, src): nothing trains without that")
            clear = cleared(source, l["src"])
            if clear and source == clearances.TAUGHT and (l.get("teacherModel") != clear["model"] or l.get("route") != clear["route"]):
                clear = None  # taught by another model, or another way, than the one cleared under that run's name
            if open_only and not clear:
                continue
            stats.append({"i": i, "src": l["src"], "part": l["part"], "n": len(l["events"]), "composer": l.get("composer", ""),
                          "corpus": l.get("corpus", "scores"), "source": source,
                          "title": l.get("title", ""), "licence": LICENCES.get(source) or l.get("licence", "not recorded"),
                          "cleared": clear["licence"] if clear else None,
                          "credit": clearances.credit(clear),
                          "density": density(l), "span": span(l)})
    if not stats:
        sys.exit("nothing here is cleared for the open model (clearances.json)" if open_only else "no line here is long enough to train on")
    holdout = kv.get("holdout", "")
    # Lines a private model taught (route rank or example) only ever train: the
    # test is on real music. One whose chords came from a held-out piece is
    # left out altogether, so nothing of a held-out piece trains the model.
    taught = lambda x: x["source"] == clearances.TAUGHT  # noqa: E731
    def base(x):
        parts = x["src"].split("/")
        return "/".join(parts[3:] if len(parts) > 3 and parts[1] == "rank" else parts[2:])
    real = [x for x in stats if not taught(x)]
    if holdout.startswith("composers:"):
        # Whole composers held out: none of their lines trains the model.
        k_, n_ = (int(v) for v in holdout.split(":", 1)[1].split("/"))
        # By surname, so PDMX's "schubert", Lieder's "schubert, franz" and Mutopia's
        # "SchubertF" fall in one group (and both Schumanns with them: the safer side).
        from composers import person_key
        who = lambda x: person_key(x["composer"])  # noqa: E731
        names = sorted({who(x) for x in real})
        group = {c: j % n_ for j, c in enumerate(names)}
        held_all = [x for x in real if group[who(x)] == k_]
        held_who = sorted({who(x) for x in held_all})
        print(f"holding out composer group {k_} of {n_}: {len(held_who)} composers, {len(held_all)} lines"
              f" (most lines: {', '.join(c for c, _ in Counter(who(x) for x in held_all).most_common(6))})")
        held_src = {x["src"] for x in held_all}
        cand = [x for x in real if group[who(x)] != k_]
        held_i = {x["i"] for x in random.Random(seed).sample(held_all, min(3000, len(held_all)))}
    else:
        # Lines from one score stay together, on one side of the split.
        held_i = {x["i"] for x in real if zlib.crc32(x["src"].encode()) % 20 == 0}
        if len(held_i) < 2:
            held_i = {x["i"] for x in real[: max(2, len(real) // 10)]}
        held_i = set(sorted(held_i)[:3000])
        held_src = {x["src"] for x in real if x["i"] in held_i}
        cand = [x for x in real if x["src"] not in held_src]
    taught_in = [x for x in stats if taught(x) and base(x) not in held_src]
    if len(taught_in) < len(stats) - len(real):
        print(f"left out {len(stats) - len(real) - len(taught_in)} taught lines over held-out pieces' chords")
    cand += taught_in
    max_notes = int(kv.get("max_notes", 6_000_000))
    random.shuffle(cand)
    train_s, n = [], 0
    for x in cand:
        if n >= max_notes:
            break
        train_s.append(x)
        n += x["n"]
    if len(train_s) < len(cand):
        print(f"using {len(train_s)} of {len(cand)} lines (max_notes={max_notes})")
    bk = buckets_of(train_s)
    train_i = {x["i"] for x in train_s}
    taught_i = {x["i"] for x in train_s if taught(x)}
    tw, tw_real, vw, held = [], [], [], []
    if True:
        for i, row in rows():
            if i in train_i:
                l = json.loads(row)
                if len(tw) < 64:
                    selftest([l], bk)
                A = compact(l, bk)
                ws = [A[s0:s0 + WINDOW] for s0 in range(0, len(A), WINDOW) if len(A) - s0 >= 8]
                tw.extend(ws)
                if i not in taught_i:
                    tw_real.extend(ws)
            elif i in held_i:
                l = json.loads(row)
                A = compact(l, bk)
                vw.extend(A[s0:s0 + WINDOW] for s0 in range(0, len(A), WINDOW) if len(A) - s0 >= 8)
                if len(held) < 300:
                    held.append(l)
    by_corpus = Counter(x["corpus"] for x in train_s)
    by_source = Counter(x["source"] for x in train_s)
    shareable = all(x["cleared"] for x in train_s)
    credits = sorted({x["credit"] for x in train_s if x["cleared"] and x["credit"]})
    print(f"{len(train_s)} lines to train on ({', '.join(f'{k} {v}' for k, v in by_corpus.items())}"
          + (f", {len(taught_i)} of them taught" if taught_i else "") + f"), {len(held_i)} held out ({n} notes)")
    device = kv.get("device") or ("mps" if torch.backends.mps.is_available() else "cuda" if torch.cuda.is_available() else "cpu")
    net = Net(hidden).to(device)
    opt = torch.optim.Adam(net.parameters(), lr=2e-3, weight_decay=1e-5)
    t0, it = time.time(), 0
    best = (math.inf, None)
    best_it, stop = 0, False
    print(f"training on {device} for up to {minutes:g} minutes")
    while time.time() - t0 < minutes * 60 and not stop:
        random.shuffle(tw)
        net.train()
        for s in range(0, len(tw), 64):
            X, C, Y = batch(tw[s:s + 64], device)
            loss, _, _ = step_loss(net, X, C, Y, device)
            opt.zero_grad()
            loss.backward()
            nn.utils.clip_grad_norm_(net.parameters(), 1.0)
            opt.step()
            it += 1
            if it % 200 == 0 or time.time() - t0 >= minutes * 60:
                net.eval()
                with torch.no_grad():
                    vl, parts, accs = 0.0, [0.0] * 3, [0.0] * 3
                    nb = 0
                    for v in range(0, len(vw), 256):
                        Xv, Cv, Yv = batch(vw[v:v + 256], device)
                        l, p, a = step_loss(net, Xv, Cv, Yv, device)
                        vl += l.item(); nb += 1
                        parts = [x + y for x, y in zip(parts, p)]
                        accs = [x + y for x, y in zip(accs, a)]
                    vl /= max(1, nb)
                    print(f"  step {it}, {(time.time() - t0) / 60:.1f} min: held-out loss {vl:.3f}"
                          f" (when {parts[0] / nb:.2f}, interval {parts[1] / nb:.2f}, length {parts[2] / nb:.2f})", flush=True)
                    if vl < best[0]:
                        best = (vl, {k: v.detach().clone() for k, v in net.state_dict().items()}, [a / max(1, nb) for a in accs])
                        best_it = it
                net.train()
                if it - best_it >= patience:
                    print(f"  no better on held-out lines for {patience} steps: stopping, keeping step {best_it}")
                    stop = True
                    break
                if time.time() - t0 >= minutes * 60:
                    break
    if best[1] is not None:
        net.load_state_dict(best[1])
    net = net.cpu().eval()

    # Against always guessing the most common step.
    base = []
    for k in (-3, -2, -1):
        ys = [int(y) for w in vw for y in w[:, k]]
        base.append(max(np.bincount(ys).tolist()) / len(ys) if ys else 0)
    accs = best[2] if best[1] is not None else [0, 0, 0]
    print("held out, guessing the next step: " + ", ".join(
        f"{n} {a:.0%} (most common alone {b:.0%})" for n, a, b in zip(("when", "interval", "length"), accs, base)))

    # The baselines count real lines only, so runs with and without taught lines compare.
    bits = {"model": model_bits(net, vw), **interval_baselines(tw_real, vw), "intervals": int(sum((w[:, -2] >= 0).sum() for w in vw))}
    print(f"bits per interval on held-out lines: model {bits['model']:.3f}, pattern counting (Markov) {bits['markov']:.3f},"
          f" frequencies alone {bits['frequencies']:.3f}, over {bits['intervals']} intervals")

    rng = random.Random(seed)
    real, mine = [], []
    for l in held[:200]:
        ev = l["events"]
        chords_at = (lambda evs: lambda t: next(((e[3], e[4]) for e in reversed(evs) if e[0] <= t), (evs[0][3], evs[0][4])))(ev)
        b = bk[l["part"]]
        cond = cond_vec(PARTS.index(l["part"]), l["mode"], bucket(density(l), b["density"]), bucket(span(l), b["span"]), folk_of(l))
        real.append(rates([(e[0], e[1], e[2]) for e in ev], chords_at))
        mine.append(rates(play(net, chords_at, ev[-1][0] + ev[-1][2], l["num"], l["part"], cond, rng), chords_at))
    mean = lambda xs, k: sum(x[k] for x in xs) / max(1, len(xs))  # noqa: E731
    print(f"repeated notes: real lines {mean(real, 0):.0%}, the model's {mean(mine, 0):.0%};"
          f" chord tones: real {mean(real, 1):.0%}, the model's {mean(mine, 1):.0%}")

    # A short check GloriArp's player must reproduce exactly (scoremodel.test.ts).
    check = None
    if held:
        xs, ivcs, a, b_, c = tensors(held[0], bk)
        xs, ivcs, a, b_ = xs[:6], ivcs[:6], a[:6], b_[:6]
        with torch.no_grad():
            h, _ = net.gru(torch.tensor([xs]))
            ioi1h = nn.functional.one_hot(torch.tensor([a]), N_IOI).float()
            iv1h = nn.functional.one_hot(torch.tensor([b_]), N_IV).float()
            lo = net.heads(h, torch.tensor([ivcs]), ioi1h, iv1h)
        l0 = held[0]
        b0 = bk[l0["part"]]
        check = {"x": xs, "ivc": ivcs, "ioi": a, "iv": b_, "out": [t[0].tolist() for t in lo],
                 "line": {"events": l0["events"][:7], "num": l0["num"], "part": l0["part"],
                          "cond": cond_vec(PARTS.index(l0["part"]), l0["mode"], bucket(density(l0), b0["density"]), bucket(span(l0), b0["span"]), folk_of(l0))}}

    composers = {}
    for x in train_s:
        composers[x["composer"]] = composers.get(x["composer"], 0) + 1
    now = datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    name = kv.get("name") or f"Scores, {datetime.now().strftime('%b %d %H.%M')}"
    # Every line that taught the model or tested it, and where it came from.
    trace = "".join(json.dumps({"use": use, **{k: x[k] for k in ("source", "src", "title", "composer", "licence", "cleared", "part")}, "notes": x["n"]},
                               ensure_ascii=False) + "\n"
                    for use, xs in (("trained", train_s), ("held out", [x for x in stats if x["i"] in held_i]))
                    for x in sorted(xs, key=lambda x: x["i"])).encode("utf-8")
    traced = out.with_suffix(".sources.jsonl")
    model = {
        "format": "score-line-model", "version": 1, "name": name, "trainedAt": now,
        "spec": spec_json(), "hidden": hidden, "buckets": bk,
        "shareable": shareable,
        # Public-domain and CC0 music only, so the model is CC0. A collection's
        # licence (PDMX's CC BY) asks for a credit where the model is shared,
        # not in the model's weights or in what it plays.
        "licence": "CC0-1.0" if shareable else "NOASSERTION",
        "credit": credits if shareable else [],
        "creditWhere": "Where the model is shared (its page, README or card); not in its outputs" if shareable and credits else "",
        "sources": {k: {"lines": v, "licence": next(x["licence"] for x in train_s if x["source"] == k)} for k, v in by_source.items()},
        "provenance": {"file": traced.name, "sha256": hashlib.sha256(trace).hexdigest(), "lines": len(train_s) + len(held_i)},
        "trainedOn": {"lines": len(train_s), "notes": n, "corpora": dict(by_corpus), "composers": dict(sorted(composers.items(), key=lambda x: -x[1])[:40])},
        "heldOut": {"by": holdout or "scores", "bitsPerInterval": {k: (round(v, 4) if isinstance(v, float) else v) for k, v in bits.items()},
                    "accuracy": dict(zip(("when", "interval", "length"), [round(x, 4) for x in accs])),
                    "repeats": {"real": round(mean(real, 0), 4), "model": round(mean(mine, 0), 4)},
                    "chordTones": {"real": round(mean(real, 1), 4), "model": round(mean(mine, 1), 4)}},
        "weights": {k: b64(v) for k, v in net.state_dict().items()},
        "check": check,
    }
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(model, separators=(",", ":")), encoding="utf-8")
    traced.write_bytes(trace)
    print(f"saved the model to {out} ({out.stat().st_size // 1024} KB);"
          + ((" it learned only from material cleared for an open model"
              + (f" (CC0; where you share it, credit {'; '.join(credits)})" if credits else " (CC0)")) if shareable
             else " it learned from " + ", ".join(k for k in by_source if not any(x["source"] == k and x["cleared"] for x in train_s))
             + ", so keep it on your own computers"))
    print(f"every piece it learned from is listed in {traced}")
    if install:
        print(f"put it in the suite library: {install_model(model)}")


if __name__ == "__main__":
    main()
