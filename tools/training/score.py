#!/usr/bin/env python3
"""
Scores several line models on the same lines, none of which any of them
trained on: the test of whether teaching passed something on. Needs PyTorch.
Usually run through kit.py:

    python tools/training/kit.py score <run> <run> [...] [on=folk.jsonl] [lines=3000] [as=scores]

  on     a material file (folk.jsonl: O'Neill's and Nottingham, which only the
         private model learned from)
  lines  how many of its lines to test on, at most
  as     how each model is told to hear the lines: scores (the default, the
         only way an open model has heard anything) or folk

A line that any of the runs trained on is left out for all of them, so they
are tested on exactly the same lines. For the private model that leaves only
the lines it held out.

The numbers are surprise, lower is better: bits per interval (the interval to
each next note, as training reports it) and bits per note (when it comes, the
interval and how long it lasts, together).
"""
from __future__ import annotations

import json
import random
import sys
from pathlib import Path

import torch
from torch import nn

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[0] / "scores"))
sys.path.insert(0, str(HERE))
import kit  # noqa: E402
import train  # noqa: E402
from spec import N_IOI, N_IV  # noqa: E402
from teach import lines_in, load_net  # noqa: E402


@torch.no_grad()
def nats(net, line: dict, bk: dict) -> tuple[float, float, int]:
    """Total surprise at a line in nats: (the intervals, all three heads), and how many steps."""
    xs, ivcs, a, b, c = train.tensors(line, bk)
    if not xs:
        return 0.0, 0.0, 0
    h, _ = net.gru(torch.tensor([xs]))
    ioi1h = nn.functional.one_hot(torch.tensor([a]), N_IOI).float()
    iv1h = nn.functional.one_hot(torch.tensor([b]), N_IV).float()
    lo_ioi, lo_iv, lo_gate = net.heads(h, torch.tensor([ivcs]), ioi1h, iv1h)
    ce = lambda lo, y: nn.functional.cross_entropy(lo[0], torch.tensor(y), reduction="sum").item()  # noqa: E731
    iv = ce(lo_iv, b)
    return iv, iv + ce(lo_ioi, a) + ce(lo_gate, c), len(xs)


def main() -> None:
    runs = [a for a in sys.argv[1:] if "=" not in a]
    kv = dict(a.split("=", 1) for a in sys.argv[1:] if "=" in a)
    if not runs:
        sys.exit(__doc__)
    on, most, heard_as = kv.get("on", "folk.jsonl"), int(kv.get("lines", 3000)), kv.get("as", "scores")
    if heard_as not in ("scores", "folk"):
        sys.exit("as is scores or folk")
    src = kit.DATA / on
    if Path(on).name != on or not src.is_file():
        sys.exit(f"no {on} in {kit.DATA}")
    models, trained = [], set()
    for run in runs:
        d = kit.RUNS / run
        if not (d / "model.json").is_file():
            sys.exit(f"no model for {run}; `kit.py runs` lists them")
        m = json.loads((d / "model.json").read_text(encoding="utf-8"))
        if m.get("format") != "score-line-model":
            sys.exit(f"{run} isn't a line model")
        rows = [json.loads(x) for x in (d / "model.sources.jsonl").read_text(encoding="utf-8").splitlines()]
        trained |= {(x["source"], x["src"]) for x in rows if x["use"] == "trained"}
        models.append((run, m))
    all_lines = [l for l in lines_in([src]) if len(l["events"]) >= 9]
    lines = [l for l in all_lines if (l.get("source"), l.get("src")) not in trained]
    print(f"{on}: {len(all_lines)} lines, {len(all_lines) - len(lines)} left out because a run trained on them")
    if not lines:
        sys.exit("nothing left that none of the runs trained on")
    random.Random(1).shuffle(lines)
    lines = [{**l, "corpus": heard_as} for l in lines[:most]]
    print(f"testing on {len(lines)} lines, heard as {heard_as}\n")
    print(f"{'run':46} {'route':8} {'bits/interval':>13} {'bits/note':>10}")
    for run, m in models:
        net, bk = load_net(m), m["buckets"]
        iv = tot = steps = 0.0
        for l in lines:
            a, b, n = nats(net, l, bk)
            iv, tot, steps = iv + a, tot + b, steps + n
        print(f"{run:46} {'open' if m.get('shareable') else 'private':8} {iv / steps / train.LN2:13.3f} {tot / steps / train.LN2:10.3f}")
    print("\nLower is better. A taught open model under the plain one here learned something of what only the private one heard.")


if __name__ == "__main__":
    main()
