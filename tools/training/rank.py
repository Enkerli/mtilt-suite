#!/usr/bin/env python3
"""
Teaching by ranking ("rank, don't copy" in the plan; Alex chose it on
2026-12-28): the open model writes the lines, a private model only scores
them, and the best-scored lines teach the next open model. No note comes from
the private model. Needs PyTorch, like training. Usually run through kit.py:

    python tools/training/kit.py rank <private run> <open run> [per=4] [keep=1] [pieces=2000] [temp=1.0] [folk=0] [seed=1]

  per      candidate lines the open model writes over each cleared piece's chords
  keep     how many of them the private model's scores keep (the least surprising to it)
  pieces   how many cleared pieces to play over, at most
  temp     how adventurous the open model is while writing candidates; a little
           above GloriArp's 0.9, so there is something to choose from
  folk     1 has the private model listen as if to folk tunes (its jigs and
           reels), 0 as if to scores; between is a blend
  seed     the luck of the draw

The score is the private model's surprise at each candidate, in bits per note,
summed over when each note comes, the interval to it and how long it lasts:
lower means it sounds more like what the private model learned.

It writes <material>/ranked-<private run>.jsonl, marked source "taught",
route "rank", with both runs and the sha256 of both models, and the recipe
open-lines-ranked.json (open-lines plus that file). The lines stay private
until tools/scores/clearances.json names the private run under "teachers";
the open model trained on them then lists that run among its sources.
"""
from __future__ import annotations

import hashlib
import json
import math
import random
import sys
from pathlib import Path

import torch
from torch import nn

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[0] / "scores"))
sys.path.insert(0, str(HERE))
import clearances  # noqa: E402
import kit  # noqa: E402
import train  # noqa: E402
from spec import N_IOI, N_IV, PARTS, cond_vec  # noqa: E402
from teach import chords_of, lines_in, load_net  # noqa: E402

RECIPE = "open-lines-ranked"


def model_of(run: str) -> tuple[dict, str]:
    p = kit.RUNS / run / "model.json"
    if not p.is_file():
        sys.exit(f"no model for {run}; `kit.py runs` lists them")
    m = json.loads(p.read_text(encoding="utf-8"))
    if m.get("format") != "score-line-model":
        sys.exit(f"{run} isn't a line model")
    return m, kit.sha(p)


@torch.no_grad()
def surprise(net, line: dict, bk: dict) -> float:
    """The model's mean surprise at a line, in bits per note: rhythm, interval and length together."""
    xs, ivcs, a, b, c = train.tensors(line, bk)
    if not xs:
        return math.inf
    h, _ = net.gru(torch.tensor([xs]))
    ioi1h = nn.functional.one_hot(torch.tensor([a]), N_IOI).float()
    iv1h = nn.functional.one_hot(torch.tensor([b]), N_IV).float()
    lo_ioi, lo_iv, lo_gate = net.heads(h, torch.tensor([ivcs]), ioi1h, iv1h)
    ce = nn.functional.cross_entropy
    nats = sum(ce(lo[0], torch.tensor(y), reduction="sum").item() for lo, y in ((lo_ioi, a), (lo_iv, b), (lo_gate, c)))
    return nats / len(xs) / train.LN2


def main() -> None:
    args = sys.argv[1:]
    if len(args) < 2 or "=" in args[0] or "=" in args[1]:
        sys.exit(__doc__)
    judge_run, student_run, kv = args[0], args[1], dict(a.split("=", 1) for a in args[2:])
    per, keep, most = int(kv.get("per", 4)), int(kv.get("keep", 1)), int(kv.get("pieces", 2000))
    temp, folk, seed = float(kv.get("temp", 1.0)), float(kv.get("folk", 0)), int(kv.get("seed", 1))
    if not 1 <= keep < per:
        sys.exit("keep has to be at least 1 and less than per, or nothing is chosen")
    judge, judge_sha = model_of(judge_run)
    student, student_sha = model_of(student_run)
    if not student.get("shareable"):
        sys.exit(f"{student_run} isn't an open model: the lines have to be written by one")
    if judge.get("shareable"):
        print(f"note: {judge_run} is open too, so its taste brings nothing private; ranking still works")
    if "rank" not in clearances.load()["routes"]:
        print("note: clearances.json doesn't allow teaching by ranking now, so these lines can't teach the open model")
    cleared = clearances.reader()

    # The chords to write over: cleared pieces only.
    over = [kit.DATA / m for m in kit.read_recipe("open-lines")["material"] if (kit.DATA / m).is_file()]
    pool = [l for l in lines_in(over) if len(l["events"]) >= 9 and cleared(l.get("source"), l.get("src"))]
    rng = random.Random(seed)
    rng.shuffle(pool)
    pool = pool[:most]
    print(f"{student_run} writes {per} lines over each of {len(pool)} cleared lines' chords; {judge_run} keeps the best {keep}")

    writer, scorer = load_net(student), load_net(judge)
    sbk, jbk = student["buckets"], judge["buckets"]
    judged_as = "folk" if folk >= 0.5 else "scores"
    out = kit.DATA / f"ranked-{judge_run}.jsonl"
    all_bits, kept_bits = [], []
    with open(out, "w", encoding="utf-8") as f:
        for l in pool:
            b = sbk[l["part"]]
            cond = cond_vec(PARTS.index(l["part"]), l["mode"], train.bucket(train.density(l), b["density"]),
                            train.bucket(train.span(l), b["span"]), 0.0)
            chords_at = chords_of(l["events"])
            end = l["events"][-1][0] + l["events"][-1][2]
            cands = []
            for k in range(per):
                notes = train.play(writer, chords_at, end, l["num"], l["part"], cond, rng, temp=temp)
                events = [[on, p, dur, *chords_at(on)] for on, p, dur in notes]
                if len(events) < 9:
                    continue
                line = {"part": l["part"], "mode": l["mode"], "num": l["num"], "corpus": judged_as, "events": events}
                cands.append((surprise(scorer, line, jbk), k, events))
            all_bits += [x[0] for x in cands]
            for bits, k, events in sorted(cands)[:keep]:
                kept_bits.append(bits)
                f.write(json.dumps({
                    "src": f"{judge_run}/rank/{k}/{l['src']}", "source": clearances.TAUGHT, "corpus": "scores",
                    "composer": "", "title": f"written over {l.get('title') or l['src']}",
                    "licence": f"written by the open run {student_run}, chosen by the private run {judge_run}, over cleared chords ({l['source']})",
                    "teacher": judge_run, "teacherModel": judge_sha, "route": "rank",
                    "student": student_run, "studentModel": student_sha, "judgeBits": round(bits, 4),
                    "part": l["part"], "mode": l["mode"], "num": l["num"], "events": events}, ensure_ascii=False) + "\n")
    if not kept_bits:
        sys.exit("no candidate was long enough to keep")
    mean = lambda xs: sum(xs) / len(xs)  # noqa: E731
    print(f"kept {len(kept_bits)} of {len(all_bits)} candidates → {out}")
    print(f"{judge_run}'s surprise, bits per note: {mean(kept_bits):.3f} for the kept lines, {mean(all_bits):.3f} for all candidates")

    base = kit.read_recipe("open-lines")
    recipe = {**base, "name": f"Open lines, ranked by {judge_run}",
              "about": f"open-lines, plus the lines {student_run} wrote that {judge_run} scored best (teaching by ranking).",
              "source": base["source"] + f"; lines written by an open model and chosen by the private run {judge_run}",
              "material": base["material"] + [out.name]}
    (kit.RECIPES / f"{RECIPE}.json").write_text(json.dumps(recipe, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"wrote the recipe {RECIPE} (open-lines plus {out.name})")
    print("\nThese lines stay private. To let them teach the open model, add this under \"teachers\" in tools/scores/clearances.json,"
          " with your own evidence:")
    print(json.dumps({judge_run: {"route": "rank", "model": judge_sha, "licence": "CC0-1.0",
                                  "evidence": "WHY this private run may choose among the open model's lines", "by": "Alex",
                                  "on": "YYYY-MM-DD"}}, indent=2))
    print(f"then: python tools/training/kit.py train {RECIPE} quick")
    print(f"models: private {judge_sha}, open {student_sha}; lines {hashlib.sha256(out.read_bytes()).hexdigest()}")


if __name__ == "__main__":
    main()
