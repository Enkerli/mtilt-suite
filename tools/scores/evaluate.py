#!/usr/bin/env python3
"""
A fairer test: how well the line model predicts the intervals of composers it
never heard, in bits per interval (lower is better).

    python tools/scores/evaluate.py [folds=5] [minutes=6] [any train.py setting, such as open=1 or lines=...]

The composers are dealt into `folds` groups; for each group a model trains on
everyone else and is tested on that group's lines (train.py holdout=composers:K/N).
Each fold also scores two baselines on the same intervals: each part's interval
frequencies alone, and pattern counting over the intervals before (a
variable-order Markov model, as in IDyOM). The weighted average over all folds
goes to build/scores/eval/report.json and is printed at the end.

The usual run of train.py holds out whole scores, so its held-out numbers flatter
the model when a composer's other pieces trained it; this one doesn't.
Models trained here are thrown away: nothing goes to the suite library.
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
LINE = re.compile(r"bits per interval on held-out lines: model ([\d.]+), pattern counting \(Markov\) ([\d.]+), frequencies alone ([\d.]+), over (\d+) intervals")


def main() -> None:
    kv = dict(a.split("=", 1) for a in sys.argv[1:] if "=" in a)
    folds = int(kv.pop("folds", 5))
    kv.setdefault("minutes", "6")
    outdir = Path(kv.pop("eval_dir", "build/scores/eval"))
    outdir.mkdir(parents=True, exist_ok=True)
    rows = []
    for k in range(folds):
        args = [sys.executable, str(HERE / "train.py"), f"holdout=composers:{k}/{folds}", "install=0",
                f"out={outdir / f'fold-{k}.json'}"] + [f"{a}={b}" for a, b in kv.items()]
        print(f"== fold {k + 1} of {folds}", flush=True)
        p = subprocess.run(args, capture_output=True, text=True)
        out = p.stdout + p.stderr
        held = next((l for l in out.splitlines() if l.startswith("holding out composer group")), "")
        m = LINE.search(out)
        if p.returncode or not m:
            print(out[-2000:])
            sys.exit(f"fold {k} failed")
        model, markov, freq, n = float(m[1]), float(m[2]), float(m[3]), int(m[4])
        print(f"   {held}\n   model {model:.3f}, Markov {markov:.3f}, frequencies {freq:.3f} bits, over {n} intervals", flush=True)
        rows.append({"fold": k, "heldOut": held, "model": model, "markov": markov, "frequencies": freq, "intervals": n})
        (outdir / f"fold-{k}.json").unlink(missing_ok=True)
    total = sum(r["intervals"] for r in rows)
    avg = {key: sum(r[key] * r["intervals"] for r in rows) / total for key in ("model", "markov", "frequencies")}
    report = {"folds": rows, "average": {k: round(v, 4) for k, v in avg.items()}, "intervals": total, "settings": kv}
    (outdir / "report.json").write_text(json.dumps(report, indent=2))
    print(f"\non composers it never heard, bits per interval (lower is better), over {total} intervals:")
    print(f"  the model           {avg['model']:.3f}")
    print(f"  pattern counting    {avg['markov']:.3f}")
    print(f"  frequencies alone   {avg['frequencies']:.3f}")
    print(f"saved {outdir / 'report.json'}")


if __name__ == "__main__":
    main()
