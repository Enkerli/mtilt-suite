#!/usr/bin/env python3
"""
A private run plays new lines over the chords of cleared pieces, so they can
teach an open model ("teach by example" in the plan). Needs PyTorch, like
training. Usually run through kit.py:

    python tools/training/kit.py teach <run> [per=1] [pieces=2000] [n=8] [temp=0.9] [folk=0] [seed=1]

  per      lines played over each cleared piece's chords
  pieces   how many cleared pieces to play over, at most
  n        the guard: a played line that repeats n steps in a row of a piece
           only the private side knows is dropped (guard.py)
  temp     how adventurous the playing is (0.9 is GloriArp's)
  folk     0 plays as the scores do, 1 as the folk tunes do, between is a blend
  seed     the luck of the draw

The chords come from material that is cleared today (the open-lines recipe's),
so the only thing the teacher adds is its notes. It writes
<material>/taught-<run>.jsonl, one line each, marked source "taught", with the
teacher's run name and the sha256 of its model.

Nothing opens by itself: train.py keeps these lines private until
tools/scores/clearances.json names the run under "teachers". The open model then
lists them, and so its teacher, among its sources.
"""
from __future__ import annotations

import base64
import hashlib
import json
import random
import sys
from bisect import bisect_right
from pathlib import Path

import numpy as np
import torch

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[0] / "scores"))
sys.path.insert(0, str(HERE))
import clearances  # noqa: E402
import kit  # noqa: E402
import train  # noqa: E402
from guard import Guard  # noqa: E402
from spec import CORPORA, PARTS, cond_vec  # noqa: E402


def load_net(model: dict) -> train.Net:
    net = train.Net(model["hidden"])
    state = {}
    for k, v in model["weights"].items():
        a = np.frombuffer(base64.b64decode(v["data"]), dtype="<f4").reshape(v["shape"])
        state[k] = torch.from_numpy(a.copy())
    net.load_state_dict(state)
    net.eval()
    return net


def chords_of(events: list):
    """chords_at(onset) → (root, mask) of the chord sounding there, from a line's own events."""
    ons = [e[0] for e in events]
    return lambda on: tuple(events[max(0, bisect_right(ons, on) - 1)][3:5])


def lines_in(files: list[Path]):
    for f in files:
        with open(f, encoding="utf-8") as fh:
            for row in fh:
                yield json.loads(row)


def main() -> None:
    args = sys.argv[1:]
    if not args or "=" in args[0]:
        sys.exit(__doc__)
    run, kv = args[0], dict(a.split("=", 1) for a in args[1:])
    per, most, n = int(kv.get("per", 1)), int(kv.get("pieces", 2000)), int(kv.get("n", 8))
    temp, folk, seed = float(kv.get("temp", 0.9)), float(kv.get("folk", 0)), int(kv.get("seed", 1))
    d = kit.RUNS / run
    if not (d / "model.json").is_file():
        sys.exit(f"no model for {run}; `kit.py runs` lists them")
    model = json.loads((d / "model.json").read_text(encoding="utf-8"))
    if model.get("format") != "score-line-model":
        sys.exit(f"{run} isn't a line model")
    model_sha = kit.sha(d / "model.json")
    settings = json.loads((d / "run.json").read_text(encoding="utf-8"))["settings"]
    cleared = clearances.reader()
    if "example" not in clearances.load()["routes"]:
        print("note: clearances.json allows teaching by ranking only (Alex, 2026-12-28), so these lines can't teach the open model;"
              " `kit.py rank` is the way that can")

    # What only the private side knows: the teacher's lines that aren't cleared.
    rows = [json.loads(x) for x in (d / "model.sources.jsonl").read_text(encoding="utf-8").splitlines()]
    private = {(x["source"], x["src"]) for x in rows if not cleared(x["source"], x["src"])}
    if not private:
        sys.exit(f"{run} learned only from cleared material: train an open model on it directly, no teaching needed")
    guard = Guard(n)
    held = guard.learn(l for l in lines_in([kit.DATA / m for m in settings["material"] if (kit.DATA / m).is_file()])
                       if (l.get("source"), l.get("src")) in private)
    print(f"{run}: {len(private)} of its lines are private; the guard holds {held} stretches of {n} steps from them")

    # The chords to play over: cleared pieces only.
    over = [kit.DATA / m for m in kit.read_recipe("open-lines")["material"] if (kit.DATA / m).is_file()]
    pool = [l for l in lines_in(over) if len(l["events"]) >= 9 and cleared(l.get("source"), l.get("src"))]
    rng = random.Random(seed)
    rng.shuffle(pool)
    pool = pool[:most]
    print(f"playing {per} line(s) over the chords of {len(pool)} cleared lines")

    net = load_net(model)
    bk = model["buckets"]
    corpus = "folk" if folk >= 0.5 else "scores"
    out = kit.DATA / f"taught-{run}.jsonl"
    kept = dropped = 0
    with open(out, "w", encoding="utf-8") as f:
        for l in pool:
            b = bk[l["part"]]
            cond = cond_vec(PARTS.index(l["part"]), l["mode"], train.bucket(train.density(l), b["density"]),
                            train.bucket(train.span(l), b["span"]), folk)
            chords_at = chords_of(l["events"])
            end = l["events"][-1][0] + l["events"][-1][2]
            for k in range(per):
                notes = train.play(net, chords_at, end, l["num"], l["part"], cond, rng, temp=temp)
                events = [[on, p, dur, *chords_at(on)] for on, p, dur in notes]
                if len(events) < 9 or guard.copied_from(events):
                    dropped += 1
                    continue
                f.write(json.dumps({
                    "src": f"{run}/{k}/{l['src']}", "source": clearances.TAUGHT, "corpus": corpus if corpus in CORPORA else "scores",
                    "composer": "", "title": f"played over {l.get('title') or l['src']}",
                    "licence": f"played by the private run {run}, over cleared chords ({l['source']})",
                    "teacher": run, "teacherModel": model_sha, "route": "example",
                    "part": l["part"], "mode": l["mode"], "num": l["num"], "events": events}, ensure_ascii=False) + "\n")
                kept += 1
    print(f"kept {kept} lines, dropped {dropped} (too short, or repeating a private piece) → {out}")
    print("\nThese stay private. To let them teach the open model, add this under \"teachers\" in tools/scores/clearances.json,"
          " with your own evidence:")
    print(json.dumps({run: {"route": "example", "model": model_sha, "licence": "CC0-1.0",
                            "evidence": "WHY this teacher's private sources may pass on what they taught", "by": "Alex",
                            "on": "YYYY-MM-DD"}}, indent=2))
    print(f"then add taught-{run}.jsonl to the material of a copy of open-lines, and train it.")
    print(f"model sha256 {model_sha}; lines {hashlib.sha256(out.read_bytes()).hexdigest()}")


if __name__ == "__main__":
    main()
