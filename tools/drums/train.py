#!/usr/bin/env python3
"""
Trains the drum groove model on the grooves gmd.py wrote, checks it, and
saves it where GloriArp finds it.

    python tools/drums/train.py [grooves=build/drums/grooves.jsonl] [out=build/drums/drum-grooves.json]
                                [minutes=8] [hidden=128] [seed=1] [install=1] [name="Grooves, ..."]

The model: a GRU reads the steps so far, one sixteenth at a time; at each step
it says, for each of the nine kit pieces, whether it plays, how loud, and how
early or late. The settings ride along at every step: style, whether this is
a fill, and how busy the groove is (the corpus's own thirds). A fill is placed
so that it ends on the last bar of a four-bar phrase, which is where GloriArp
asks for one.

The dataset's own split is kept: it trains on "train" and checks on
"validation" and "test". At the end it prints, on those, how well it tells
hits from silences against guessing from how often each piece plays at each
step, and, for grooves it plays itself, hits per bar, the snare's share on 2
and 4, and the hats' share on the eighths, against the real grooves.

The Groove MIDI Dataset is CC BY 4.0 (Google LLC), so the model can be shared
with that credit; it is marked shareable.
"""
from __future__ import annotations

import base64
import json
import math
import os
import random
import re
import sys
import time
import uuid
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import torch
from torch import nn

sys.path.insert(0, str(Path(__file__).resolve().parent))
from drumspec import BUCKETS, N_IN, NV, PHRASE, STEPS, STYLES, spec_json, step_vec  # noqa: E402

WINDOW = 64
from install import CREDIT, install  # noqa: E402


class Net(nn.Module):
    def __init__(self, hidden: int):
        super().__init__()
        self.hidden = hidden
        self.gru = nn.GRU(N_IN, hidden, batch_first=True)
        # The dataset is small (ten drummers), so a little dropout keeps the model from learning their takes by heart.
        self.drop = nn.Dropout(0.25)
        self.hit = nn.Linear(hidden, NV)
        self.vel = nn.Linear(hidden, NV)
        self.off = nn.Linear(hidden, NV)

    def forward(self, x, h=None):
        y, h = self.gru(x, h)
        y = self.drop(y)
        return self.hit(y), torch.sigmoid(self.vel(y)), 0.5 * torch.tanh(self.off(y)), h


def busy_of(g: dict) -> float:
    return sum(len(s) for s in g["steps"]) / max(1, len(g["steps"]) / STEPS)


def bucket(x: float, cuts: list[float]) -> int:
    return 0 if x <= cuts[0] else 1 if x <= cuts[1] else 2


def arrays(g: dict, cuts: list[float]):
    """Inputs and targets for one groove: X [T, N_IN], hits/vel/off [T, NV]."""
    steps = g["steps"]
    T = len(steps)
    hits = np.zeros((T, NV), np.float32)
    vel = np.zeros((T, NV), np.float32)
    off = np.zeros((T, NV), np.float32)
    for t, s in enumerate(steps):
        for v, ve, of in s:
            hits[t, v], vel[t, v], off[t, v] = 1, ve, of
    bars = T // STEPS
    # A fill ends on the last bar of a phrase.
    shift = (PHRASE - bars % PHRASE) % PHRASE if g["fill"] else 0
    style = STYLES.index(g["style"]) if g["style"] in STYLES else 0
    busy = bucket(busy_of(g), cuts)
    X = np.zeros((T, N_IN), np.float32)
    for t in range(T):
        ph, pv, po = (hits[t - 1], vel[t - 1], off[t - 1]) if t else (np.zeros(NV), np.zeros(NV), np.zeros(NV))
        X[t] = step_vec(ph.tolist(), pv.tolist(), po.tolist(), t + shift * STEPS, style, g["fill"], busy)
    return X, hits, vel, off


def windows(gs, cuts):
    out = []
    for g in gs:
        X, H, V, O = arrays(g, cuts)
        T = len(X)
        hop = WINDOW // 2
        starts = range(0, max(1, T - WINDOW + 1), hop) if T > WINDOW else [0]
        for s in starts:
            out.append((X[s:s + WINDOW], H[s:s + WINDOW], V[s:s + WINDOW], O[s:s + WINDOW]))
    return out


def batch(ws, device):
    T = max(len(w[0]) for w in ws)
    B = len(ws)
    X = np.zeros((B, T, N_IN), np.float32)
    H = np.zeros((B, T, NV), np.float32)
    V = np.zeros((B, T, NV), np.float32)
    O = np.zeros((B, T, NV), np.float32)
    M = np.zeros((B, T, 1), np.float32)
    for i, (x, h, v, o) in enumerate(ws):
        n = len(x)
        X[i, :n], H[i, :n], V[i, :n], O[i, :n], M[i, :n] = x, h, v, o, 1
    t = lambda a: torch.from_numpy(a).to(device)  # noqa: E731
    return t(X), t(H), t(V), t(O), t(M)


def loss_of(net, X, H, V, O, M):
    lh, pv, po, _ = net(X)
    bce = nn.functional.binary_cross_entropy_with_logits(lh, H, reduction="none")
    l_hit = (bce * M).sum() / (M.sum() * NV)
    hm = H * M
    l_vel = (((pv - V) ** 2) * hm).sum() / hm.sum().clamp(min=1)
    l_off = (((po - O) ** 2) * hm).sum() / hm.sum().clamp(min=1)
    return l_hit + 0.5 * l_vel + 0.5 * l_off, (l_hit.item(), l_vel.item(), l_off.item()), lh


@torch.no_grad()
def play(net, bars: int, style: int, busy: int, fill_every: int, rng: random.Random, temp: float = 1.0):
    """A groove: per step, a list of (voice, velocity, offset)."""
    h = None
    prev = (np.zeros(NV), np.zeros(NV), np.zeros(NV))
    out = []
    for t in range(bars * STEPS):
        bar = t // STEPS
        fill = bool(fill_every) and (bar % fill_every == fill_every - 1)
        x = torch.tensor([[step_vec(prev[0].tolist(), prev[1].tolist(), prev[2].tolist(), t, style, fill, busy)]], dtype=torch.float32)
        lh, pv, po, h = net(x, h)
        p = torch.sigmoid(lh[0, 0] / temp).numpy()
        hits = np.array([1.0 if rng.random() < q else 0.0 for q in p])
        if hits[2] and hits[3]:  # a hat is open or closed, not both
            hits[2 if p[3] > p[2] else 3] = 0
        vel, off = pv[0, 0].numpy() * hits, po[0, 0].numpy() * hits
        out.append([(v, float(vel[v]), float(off[v])) for v in range(NV) if hits[v]])
        prev = (hits, vel, off)
    return out


def stats(steps) -> dict:
    bars = max(1, len(steps) / STEPS)
    hits = sum(len(s) for s in steps)
    snare = [(t, v) for t, s in enumerate(steps) for v, *_ in s if v == 1]
    hats = [t for t, s in enumerate(steps) for v, *_ in s if v in (2, 3, 8)]
    return {
        "hits per bar": hits / bars,
        "snare on 2 and 4": sum(1 for t, _ in snare if t % STEPS in (4, 12)) / max(1, len(snare)),
        "hats/ride on eighths": sum(1 for t in hats if t % 2 == 0) / max(1, len(hats)),
        "kick on the beat": (lambda k: sum(1 for t in k if t % 4 == 0) / max(1, len(k)))([t for t, s in enumerate(steps) for v, *_ in s if v == 0]),
    }


def b64(t: torch.Tensor) -> dict:
    a = t.detach().cpu().numpy().astype("<f4")
    return {"shape": list(a.shape), "data": base64.b64encode(a.tobytes()).decode()}


def main() -> None:
    kv = dict(a.split("=", 1) for a in sys.argv[1:] if "=" in a)
    path = Path(kv.get("grooves", "build/drums/grooves.jsonl"))
    out = Path(kv.get("out", "build/drums/drum-grooves.json"))
    minutes = float(kv.get("minutes", 8))
    hidden = int(kv.get("hidden", 128))
    seed = int(kv.get("seed", 1))
    random.seed(seed)
    torch.manual_seed(seed)
    gs = [json.loads(x) for x in open(path)]
    train = [g for g in gs if g["split"] == "train"] or gs[: max(1, int(len(gs) * 0.8))]
    held = [g for g in gs if g["split"] != "train"] or gs[len(train):]
    busy = sorted(busy_of(g) for g in train if not g["fill"]) or [1.0]
    cuts = [float(busy[len(busy) // 3]), float(busy[2 * len(busy) // 3])]
    bars = sum(len(g["steps"]) for g in train) // STEPS
    print(f"{len(train)} grooves to train on ({bars} bars), {len(held)} held out")
    device = kv.get("device") or ("mps" if torch.backends.mps.is_available() else "cuda" if torch.cuda.is_available() else "cpu")
    tw, vw = windows(train, cuts), windows(held, cuts)
    net = Net(hidden).to(device)
    opt = torch.optim.Adam(net.parameters(), lr=2e-3, weight_decay=1e-5)
    t0, it, best = time.time(), 0, (math.inf, None)
    best_it = 0
    patience = int(kv.get("patience", 3000))
    print(f"training on {device} for up to {minutes:g} minutes")
    done = False
    while not done:
        random.shuffle(tw)
        for s in range(0, len(tw), 32):
            X, H, V, O, M = batch(tw[s:s + 32], device)
            net.train()
            loss, _, _ = loss_of(net, X, H, V, O, M)
            opt.zero_grad()
            loss.backward()
            nn.utils.clip_grad_norm_(net.parameters(), 1.0)
            opt.step()
            it += 1
            done = time.time() - t0 >= minutes * 60
            if it % 200 == 0 or done:
                net.eval()
                with torch.no_grad():
                    parts, nb = np.zeros(3), 0
                    for v in range(0, len(vw), 128):
                        _, p, _ = loss_of(net, *batch(vw[v:v + 128], device))
                        parts += p
                        nb += 1
                    parts /= max(1, nb)
                    vl = parts[0] + 0.5 * parts[1] + 0.5 * parts[2]
                print(f"  step {it}, {(time.time() - t0) / 60:.1f} min: held-out loss {vl:.4f} (hits {parts[0]:.4f}, loudness {parts[1]:.4f}, timing {parts[2]:.4f})", flush=True)
                if vl < best[0]:
                    best = (vl, {k: v.detach().clone() for k, v in net.state_dict().items()})
                    best_it = it
                elif it - best_it >= patience:
                    print(f"  no better on held-out grooves for {patience} steps: stopping")
                    done = True
            if done:
                break
    net.load_state_dict(best[1])
    net = net.cpu().eval()

    # Hits against silences, against guessing from each piece's rate at each step of the bar.
    rate = np.zeros((STEPS, NV)) + 1e-3
    count = np.zeros((STEPS, 1)) + 1e-3
    for g in train:
        _, H, _, _ = arrays(g, cuts)
        for t in range(len(H)):
            rate[t % STEPS] += H[t]
            count[t % STEPS] += 1
    rate /= count
    nll_model = nll_base = n = 0.0
    tp = fp = fn = 0
    with torch.no_grad():
        for g in held:
            X, H, _, _ = arrays(g, cuts)
            lh, _, _, _ = net(torch.from_numpy(X[None]))
            p = torch.sigmoid(lh[0]).numpy().clip(1e-6, 1 - 1e-6)
            b = np.array([rate[t % STEPS] for t in range(len(H))]).clip(1e-6, 1 - 1e-6)
            nll_model += -(H * np.log(p) + (1 - H) * np.log(1 - p)).sum()
            nll_base += -(H * np.log(b) + (1 - H) * np.log(1 - b)).sum()
            n += H.size
            pred = p > 0.5
            tp += (pred & (H > 0)).sum(); fp += (pred & (H == 0)).sum(); fn += (~pred & (H > 0)).sum()
    f1 = 2 * tp / max(1, 2 * tp + fp + fn)
    print(f"held out: hits and silences cost {nll_model / n:.4f} a cell, against {nll_base / n:.4f} guessing from each piece's rate at each step; hit F1 {f1:.2f}")
    rng = random.Random(seed)
    real = [stats(g["steps"]) for g in held if not g["fill"]]
    mine = []
    for g in held:
        if g["fill"]:
            continue
        st = STYLES.index(g["style"]) if g["style"] in STYLES else 0
        mine.append(stats(play(net, 8, st, bucket(busy_of(g), cuts), 0, rng)))
    mean = lambda xs, k: sum(x[k] for x in xs) / max(1, len(xs))  # noqa: E731
    keys = ["hits per bar", "snare on 2 and 4", "hats/ride on eighths", "kick on the beat"]
    print("real grooves / the model's: " + "; ".join(f"{k} {mean(real, k):.2f} / {mean(mine, k):.2f}" for k in keys))

    check = None
    if held:
        X, _, _, _ = arrays(held[0], cuts)
        X = X[:8]
        with torch.no_grad():
            lh, pv, po, _ = net(torch.from_numpy(X[None]))
        check = {"x": X.tolist(), "hit": lh[0].tolist(), "vel": pv[0].tolist(), "off": po[0].tolist()}
    now = datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    name = kv.get("name") or f"Grooves, {datetime.now().strftime('%b %-d %H.%M')}"
    styles = {}
    for g in train:
        styles[g["style"]] = int(styles.get(g["style"], 0) + len(g["steps"]) // STEPS)
    model = {
        "format": "drum-groove-model", "version": 1, "name": name, "trainedAt": now, "credit": CREDIT, "license": "CC-BY-4.0",
        "spec": spec_json(), "hidden": hidden, "busyCuts": cuts,
        "trainedOn": {"grooves": len(train), "bars": bars, "styles": styles},
        "heldOut": {"costPerCell": round(float(nll_model / n), 5), "baseline": round(float(nll_base / n), 5), "hitF1": round(float(f1), 3),
                    "real": {k: round(float(mean(real, k)), 3) for k in keys}, "model": {k: round(float(mean(mine, k)), 3) for k in keys}},
        "weights": {k: b64(v) for k, v in net.state_dict().items()},
        "check": check,
    }
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(model, separators=(",", ":")))
    print(f"saved the model to {out} ({out.stat().st_size // 1024} KB)")
    if kv.get("install", "1") == "1":
        print(f"put it in the suite library: {install(model, name)}")


if __name__ == "__main__":
    main()
