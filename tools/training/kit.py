#!/usr/bin/env python3
"""
Train the suite's two line models from recipes, on any computer, offline.

    python tools/training/kit.py check                     is this computer ready?
    python tools/training/kit.py train open-lines quick    90 seconds, to hear whether an idea is worth more
    python tools/training/kit.py train open-lines          the full run; it stops by itself
    python tools/training/kit.py runs                      every run so far, side by side
    python tools/training/kit.py sources <run> [word]      the pieces a run learned from
    python tools/training/kit.py opening <run>             what keeps a private run from being open, and the ways out
    python tools/training/kit.py opening <run> recipe      write the open version of its recipe
    python tools/training/kit.py rank <private> <open> …   the open run writes lines, the private run keeps its favourites
                                                           (rank.py): teaching by ranking, the way Alex chose
    python tools/training/kit.py score <run> <run> … [on=folk.jsonl]
                                                           several models on the same lines none of them trained on
    python tools/training/kit.py teach <run> [per=1] …     a private run plays lines itself (teach.py); off, kept for the record
    python tools/training/kit.py pack [file.zip]           the material, to carry to another computer
    python tools/training/kit.py unpack <file.zip>         put it in place there, checked

A recipe is a file in tools/training/recipes: copy one, change it, and train it
by its name. Each run keeps its model, its log, its recipe and the list of its
sources in build/training/<run>. Nothing goes to the suite library until
`python3 tools/scores/install.py <model.json>`. Only training needs PyTorch.
"""
from __future__ import annotations

import hashlib
import json
import os
import platform
import shutil
import subprocess
import sys
import zipfile
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RECIPES = Path(__file__).resolve().parent / "recipes"
DATA = Path(os.environ.get("MTILT_MATERIAL", ROOT / "build/scores"))
sys.path.insert(0, str(ROOT / "tools/scores"))
import clearances  # noqa: E402
RUNS = Path(os.environ.get("MTILT_RUNS", ROOT / "build/training"))
TRAIN = ROOT / "tools/scores/train.py"
FIELDS = {"about": str, "source": str, "name": str, "open": bool, "material": list, "minutes": (int, float),
          "patience": int, "hidden": int, "seed": int}


def sha(p: Path) -> str:
    h = hashlib.sha256()
    with open(p, "rb") as f:
        while chunk := f.read(1 << 20):
            h.update(chunk)
    return h.hexdigest()


def read_recipe(name: str) -> dict:
    p = RECIPES / f"{name}.json"
    if not p.is_file():
        sys.exit(f"no recipe called {name}. There are: {', '.join(sorted(x.stem for x in RECIPES.glob('*.json')))}")
    try:
        r = json.loads(p.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        sys.exit(f"{p.name}, line {e.lineno}: {e.msg}")
    for k, kind in FIELDS.items():
        if k not in r:
            sys.exit(f"{p.name}: \"{k}\" is missing")
        if not isinstance(r[k], kind) or (kind is not bool and isinstance(r[k], bool)):
            sys.exit(f"{p.name}: \"{k}\" has the wrong kind of value ({json.dumps(r[k])})")
    if extra := set(r) - set(FIELDS):
        sys.exit(f"{p.name}: unknown setting {', '.join(sorted(extra))}")
    for m in r["material"]:
        if not isinstance(m, str) or Path(m).name != m:
            sys.exit(f"{p.name}: \"material\" takes file names from {DATA}")
    return r


def check() -> None:
    print(f"{platform.system()} {platform.machine()}, Python {platform.python_version()}")
    ok = sys.version_info >= (3, 10)
    if not ok:
        print("  Python 3.10 or newer is needed")
    try:
        import numpy
        import torch
        where = "Apple GPU" if torch.backends.mps.is_available() else "NVIDIA or AMD GPU" if torch.cuda.is_available() else f"processor, {torch.get_num_threads()} threads"
        print(f"  PyTorch {torch.__version__}, NumPy {numpy.__version__}; it would train on: {where}")
    except ImportError as e:
        ok = False
        print(f"  missing: {e.name} (README.md has the install line)")
    for p in sorted(RECIPES.glob("*.json")):
        r = read_recipe(p.stem)
        lost = [m for m in r["material"] if not (DATA / m).is_file()]
        ok = ok and not lost
        print(f"  {p.stem}: " + (f"missing {', '.join(lost)} in {DATA}" if lost else "all its material is here"))
    free = shutil.disk_usage(ROOT).free / 1e9
    print(f"  {free:.0f} GB free")
    print("ready" if ok else "not ready yet")
    sys.exit(0 if ok else 1)


def train(name: str, quick: bool) -> None:
    r = read_recipe(name)
    lost = [m for m in r["material"] if not (DATA / m).is_file()]
    if lost:
        sys.exit(f"missing {', '.join(lost)} in {DATA}: unpack the material first")
    run = f"{datetime.now():%Y-%m-%d-%H%M%S}-{name}{'-quick' if quick else ''}"
    d = RUNS / run
    d.mkdir(parents=True)
    minutes = 1.5 if quick else r["minutes"]
    args = [sys.executable, "-u", str(TRAIN), "lines=" + ",".join(str(DATA / m) for m in r["material"]), f"out={d / 'model.json'}",
            f"open={int(r['open'])}", f"minutes={minutes}", f"patience={r['patience']}", f"hidden={r['hidden']}", f"seed={r['seed']}",
            f"name={r['name']}, {datetime.now():%Y-%m-%d %H.%M}", "install=0"]
    print(f"{r['about']}\nrun: {run}")
    began = datetime.now()
    with open(d / "log.txt", "w", encoding="utf-8") as log:
        # UTF-8 mode, so composers' names read and print the same on Windows.
        p = subprocess.Popen(args, cwd=ROOT, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, encoding="utf-8",
                             env={**os.environ, "PYTHONUTF8": "1"})
        for line in p.stdout:
            print(line, end="", flush=True)
            log.write(line)
        code = p.wait()
    if code:
        sys.exit(f"the run failed; its log is {d / 'log.txt'}")
    m = json.loads((d / "model.json").read_text(encoding="utf-8"))
    if m["shareable"] != r["open"]:
        print("note: the recipe and the model disagree on whether it is open; the model's own mark is the one to trust")
    commit = subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=ROOT, capture_output=True, text=True).stdout.strip() if shutil.which("git") else ""
    (d / "run.json").write_text(json.dumps({
        "run": run, "recipe": name, "quick": quick, "settings": r, "computer": f"{platform.system()} {platform.machine()}", "commit": commit,
        "seconds": round((datetime.now() - began).total_seconds()), "material": {x: sha(DATA / x) for x in r["material"]},
        "open": m["shareable"], "lines": m["trainedOn"]["lines"], "heldOut": m["heldOut"]}, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nkept in {d}\nto play it in GloriArp: python3 tools/scores/install.py \"{d / 'model.json'}\"")


def runs() -> None:
    rows = [json.loads(p.read_text(encoding="utf-8")) for p in sorted(RUNS.glob("*/run.json"))]
    if not rows:
        sys.exit("no runs yet")
    print("bits per interval, lower is better. Compare runs only when their pattern-counting column matches:\nthat means they were tested on the same lines.\n")
    print(f"{'run':46} {'route':8} {'lines':>6} {'minutes':>7} {'model':>7} {'patterns':>8}")
    for r in rows:
        b = r["heldOut"]["bitsPerInterval"]
        print(f"{r['run']:46} {'open' if r['open'] else 'private':8} {r['lines']:6} {r['seconds'] / 60:7.1f} {b['model']:7.3f} {b['markov']:8.3f}")


def sources(run: str, word: str = "") -> None:
    p = RUNS / run / "model.sources.jsonl"
    if not p.is_file():
        sys.exit(f"no source list for {run}; `runs` lists them")
    model = json.loads((RUNS / run / "model.json").read_text(encoding="utf-8"))
    if sha(p) != model["provenance"]["sha256"]:
        sys.exit("this source list isn't the one the model was made with")
    rows = [json.loads(x) for x in p.read_text(encoding="utf-8").splitlines()]
    hit = [x for x in rows if word.lower() in json.dumps(x, ensure_ascii=False).lower()]
    if word:
        for x in hit:
            print(f"{x['use']:9} {x['part']:7} {x['composer']:28} {x['title'] or x['src']}  [{x['licence']}]")
        print(f"{len(hit)} of {len(rows)} lines")
        return
    for src, info in model["sources"].items():
        print(f"{src}: {info['lines']} lines learned from. {info['licence']}")
    print(f"{sum(x['use'] == 'held out' for x in rows)} more lines were held out to test it. Add a word to search, such as a composer.")


def opening(run: str, write: bool = False) -> None:
    """A private model never becomes open: an open one is trained from the part of its material that is cleared."""
    p = RUNS / run / "model.sources.jsonl"
    if not p.is_file():
        sys.exit(f"no source list for {run}; `runs` lists them")
    rows = [json.loads(x) for x in p.read_text(encoding="utf-8").splitlines()]
    cleared, blocked = clearances.reader(), clearances.load()["notCleared"]
    by: dict[str, list[int]] = {}
    for x in rows:
        n = by.setdefault(x["source"], [0, 0])
        n[0] += 1
        n[1] += bool(cleared(x["source"], x["src"]))
    ok = sum(n[1] for n in by.values())
    print(f"{ok} of {len(rows)} lines are cleared for an open model ({ok / len(rows):.0%}).\n")
    for src, (n, c) in sorted(by.items(), key=lambda v: -v[1][0]):
        print(f"{src}: {c} of {n} lines cleared")
        if c < n:
            b = blocked.get(src, {"why": "Nobody has looked into it yet.", "ways": "Find its licence and what shows it, then add it to clearances.json."})
            print(f"  why not: {b['why']}\n  ways: {b['ways']}")
    settings = json.loads((RUNS / run / "run.json").read_text(encoding="utf-8"))
    if not write:
        if ok:
            print(f"\nTo train an open version from the cleared lines:\n  python tools/training/kit.py opening {run} recipe")
        return
    if not ok:
        sys.exit("\nnothing to train an open version on yet")
    name = settings["recipe"] + "-open"
    to = RECIPES / f"{name}.json"
    if to.exists():
        sys.exit(f"\n{to} is already there: train it, or rename it first")
    r = {**settings["settings"], "open": True, "name": settings["settings"]["name"] + ", open version",
         "about": f"The open version of {settings['recipe']}: the same settings, learning only from what clearances.json lists.",
         "source": "The cleared part of: " + settings["settings"]["source"]}
    to.write_text(json.dumps(r, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"\nwrote {to}\n  python tools/training/kit.py train {name}")


def pack(to: str) -> None:
    names = sorted({m for p in RECIPES.glob("*.json") for m in read_recipe(p.stem)["material"]})
    if lost := [n for n in names if not (DATA / n).is_file()]:
        sys.exit(f"missing {', '.join(lost)} in {DATA}")
    out = Path(to)
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("material.json", json.dumps({"format": "mtilt-training-material", "version": 1, "files": {n: sha(DATA / n) for n in names}}, indent=2))
        for n in names:
            z.write(DATA / n, n)
    print(f"{out} ({out.stat().st_size / 1e6:.1f} MB): {', '.join(names)}\nIt holds private material: carry it yourself, don't publish it.")


def unpack(file: str) -> None:
    DATA.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(file) as z:
        files = json.loads(z.read("material.json"))["files"]
        for n, want in files.items():
            if Path(n).name != n or not n.endswith(".jsonl"):
                sys.exit(f"unexpected file name in the pack: {n}")
            tmp = DATA / (n + ".part")
            with z.open(n) as a, open(tmp, "wb") as b:
                shutil.copyfileobj(a, b)
            if sha(tmp) != want:
                tmp.unlink()
                sys.exit(f"{n} was damaged on the way: copy the pack again")
            tmp.replace(DATA / n)
            print(f"  {n}")
    print(f"in place in {DATA}")


def main() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    a = sys.argv[1:]
    match a:
        case ["check"]: check()
        case ["train", name]: train(name, False)
        case ["train", name, "quick"]: train(name, True)
        case ["runs"]: runs()
        case ["sources", run]: sources(run)
        case ["sources", run, word]: sources(run, word)
        case ["opening", run]: opening(run)
        case ["opening", run, "recipe"]: opening(run, True)
        case ["score", *more] if more:
            sys.exit(subprocess.run([sys.executable, "-u", str(Path(__file__).resolve().parent / "score.py"), *more],
                                    cwd=ROOT, env={**os.environ, "PYTHONUTF8": "1"}).returncode)
        case ["rank", judge, student, *more]:
            sys.exit(subprocess.run([sys.executable, "-u", str(Path(__file__).resolve().parent / "rank.py"), judge, student, *more],
                                    cwd=ROOT, env={**os.environ, "PYTHONUTF8": "1"}).returncode)
        case ["teach", run, *more]:
            sys.exit(subprocess.run([sys.executable, "-u", str(Path(__file__).resolve().parent / "teach.py"), run, *more],
                                    cwd=ROOT, env={**os.environ, "PYTHONUTF8": "1"}).returncode)
        case ["pack"]: pack("mtilt-training-material.zip")
        case ["pack", to]: pack(to)
        case ["unpack", file]: unpack(file)
        case _: sys.exit(__doc__)


if __name__ == "__main__":
    main()
