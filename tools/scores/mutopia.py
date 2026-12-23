#!/usr/bin/env python3
"""
The Mutopia Project's CC0 scores as MIDI files and as training lines for the
score line model, on the open route.

    python tools/scores/mutopia.py harvest <mutopia clone> [out=build/mutopia] [workers=4] [limit=0]
    python tools/scores/mutopia.py lines [build/mutopia] [out=build/scores/mutopia.jsonl]

<mutopia clone> is a clone of https://github.com/MutopiaProject/MutopiaProject
(sparse is enough: ftp/**/*.ly, ftp/**/*.ily and catalog/). Each piece states
its own licence in the header of its LilyPond file; harvest keeps a piece only
when that says CC0-1.0 (pieces under CC BY or CC BY-SA are left out, since
credit or share-alike is a licence term) and its composer died in 1950 or
earlier by catalog/composers.scm, or is anonymous or traditional (the same rule
as composers.py; a living composer's CC0 is kept too, since it is theirs to
give). It renders each kept piece with LilyPond (LILYPOND=/path/to/lilypond, or
`lilypond` on the PATH; convert-ly first, as the files span LilyPond 2.0 to
2.25) into out/mid/, and writes out/mutopia.csv: every piece, kept or not, and
why, with the licence line read and the clone's commit.

LilyPond files are programs (Scheme). Since LilyPond 2.25 has no safe mode,
harvest reads every file of a piece first and leaves the piece out when it
calls anything that reaches outside the score (system, files, environment,
loading code) or includes a file outside its own folder, and runs LilyPond
with an empty environment.

lines turns the MIDI files into lines as extract.py does for PDMX (melody, and
a bass when there is one), marked "source": "mutopia"; train.py open=1 trains
on them, as on OpenScore Lieder.
"""
from __future__ import annotations

import csv
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from collections import Counter
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

CUTOFF = 1950
RISKY = re.compile(
    r"\(\s*(system\*?|ly:system|open-file|open-input-file|open-output-file|open-pipe|open-input-pipe|open-output-pipe|"
    r"primitive-load|load-from-path|load|getenv|setenv|delete-file|rename-file|chdir|mkdir|rmdir|exit|ly:gulp-file|"
    r"eval-string|eval|call-with-output-file|call-with-input-file|with-output-to-file|with-input-from-file|"
    r"read-delimited|ly:parser-include-string|ly:parse-file|use-modules|resolve-module|dynamic-link|load-extension)\b")
HEADER = {k: re.compile(rf'^\s*{k}\s*=\s*"([^"]*)"', re.M) for k in ("license", "mutopiacomposer", "mutopiainstrument", "title", "mutopiatitle", "date", "style")}


def composers(clone: Path) -> dict[str, dict]:
    """Composer key to {name, died, living, undated} from catalog/composers.scm."""
    out = {}
    for m in re.finditer(r'\(composer\s+(\S+)\s+"([^"]*)"([^)]*(?:\([^)]*\)[^)]*)*)\)', (clone / "catalog" / "composers.scm").read_text(encoding="utf-8")):
        key, name, rest = m.groups()
        d = re.search(r"#:died\s+(?:\((?:circa|before|after)\s+)?(\d{3,4})", rest)
        out[key] = {"name": name, "died": int(d.group(1)) if d else None, "living": "#:living #t" in rest, "undated": "#:undated #t" in rest}
    return out


def pieces(clone: Path) -> list[Path]:
    """A piece is the folder above a -lys folder, or else the folder of a LilyPond file."""
    seen = set()
    for ly in sorted((clone / "ftp").rglob("*.ly")):
        d = ly.parent
        lys = next((a for a in [d, *d.parents] if a.name.endswith("-lys")), None)
        seen.add(lys.parent if lys else d)
    return sorted(seen)


def header(text: str) -> dict:
    return {k: (r.search(text).group(1) if r.search(text) else "") for k, r in HEADER.items()}


def check_piece(d: Path) -> tuple[dict, list[Path], str]:
    """The piece's header, its main files (those with a mutopia header), and why it can't be run ("" if it can)."""
    files = sorted(d.rglob("*.ly")) + sorted(d.rglob("*.ily"))
    mains, head = [], {}
    for f in files:
        t = f.read_text(encoding="utf-8", errors="replace")
        code = "\n".join(line.split("%", 1)[0] for line in t.splitlines())  # LilyPond comments out
        if RISKY.search(code):
            return {}, [], f"calls {RISKY.search(code).group(1)} in {f.name}"
        for inc in re.findall(r'\\include\s+"([^"]+)"', code):
            if inc.startswith("/") or ".." in inc.split("/"):
                return {}, [], f"includes {inc} from outside its folder"
        h = header(t)
        if h["mutopiacomposer"] and f.suffix == ".ly":
            mains.append(f)
            if not head:
                head = h
    return head, mains, ""


def render(job: tuple[str, str, str, str, str]) -> tuple[str, list[str], str]:
    """Copy a piece, convert-ly, run LilyPond on its main file; MIDI files out, or the error."""
    piece, main, outdir, lily, rel = job
    bindir = Path(lily).parent
    env = {"PATH": f"{bindir}:/usr/bin:/bin", "HOME": tempfile.gettempdir(), "LANG": "C.UTF-8"}
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp) / "piece"
        shutil.copytree(piece, work)
        for f in list(work.rglob("*.ly")) + list(work.rglob("*.ily")):
            subprocess.run([str(bindir / "convert-ly"), "-e", str(f)], cwd=f.parent, env=env, capture_output=True, timeout=60)
        m = work / Path(main).relative_to(piece)
        try:
            r = subprocess.run([lily, "-dno-print-pages", "-dmidi-extension=mid", "-s", m.name], cwd=m.parent, env=env, capture_output=True, timeout=240)
        except subprocess.TimeoutExpired:
            return piece, [], "LilyPond took over 4 minutes"
        mids = sorted(m.parent.glob(m.stem + "*.mid"))
        if not mids:
            errs = [l for l in r.stderr.decode(errors="replace").splitlines() if "error" in l] or ["no MIDI written"]
            err = errs[0]
            return piece, [], f"no MIDI: {err[:160]}"
        names = []
        for k, mid in enumerate(mids):
            name = rel.removeprefix("ftp/").replace("/", "__") + (f"__{k + 1}" if len(mids) > 1 else "") + ".mid"
            shutil.copy(mid, Path(outdir) / name)
            names.append(name)
        return piece, names, ""


def harvest(clone: Path, out: Path, workers: int, limit: int) -> None:
    lily = os.environ.get("LILYPOND") or shutil.which("lilypond")
    if not lily:
        sys.exit("LilyPond isn't on the PATH: set LILYPOND=/path/to/lilypond (README.md says how to get it).")
    commit = subprocess.run(["git", "-C", str(clone), "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip()
    who = composers(clone)
    (out / "mid").mkdir(parents=True, exist_ok=True)
    rows, jobs, why = [], [], Counter()
    for d in pieces(clone):
        rel = d.relative_to(clone).as_posix()
        head, mains, risk = check_piece(d)
        if risk:
            rows.append([rel, "", "", "", "", 0, risk]); why["leaves its folder"] += 1; continue
        if not mains:
            rows.append([rel, "", "", "", "", 0, "no Mutopia header"]); why["no header"] += 1; continue
        lic, comp = head["license"], head["mutopiacomposer"]
        c = who.get(comp, {})
        dates = "living" if c.get("living") else c.get("died") or ""
        base = [rel, head["title"] or head["mutopiatitle"], comp, dates, lic]
        if lic != "CC0-1.0":
            rows.append(base + [0, f"licence {lic or 'not stated'}"]); why[f"licence {lic or 'not stated'}"] += 1; continue
        ok_who = c.get("living") or c.get("undated") or comp in ("Anonymous", "Traditional") or (c.get("died") or 9999) <= CUTOFF
        if not ok_who:
            rows.append(base + [0, f"composer died after {CUTOFF}" if c.get("died") else "composer's dates unknown"]); why["composer"] += 1; continue
        main = next((m for m in mains if m.stem == d.name), max(mains, key=lambda m: m.stat().st_size))
        jobs.append((str(d), str(main), str(out / "mid"), lily, rel))
        rows.append(base + [1, ""])
        if limit and len(jobs) >= limit:
            break
    done = {}
    with ProcessPoolExecutor(max_workers=workers) as ex:
        for i, (piece, names, err) in enumerate(ex.map(render, jobs, chunksize=1)):
            done[Path(piece).relative_to(clone).as_posix()] = (names, err)
            if (i + 1) % 50 == 0:
                print(f"  {i + 1} of {len(jobs)} rendered")
    with open(out / "mutopia.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["piece", "title", "composer", "died", "licence", "kept", "why", "midi", "evidence"])
        for r in rows:
            names, err = done.get(r[0], ([], ""))
            if r[5] and err:
                r[5], r[6] = 0, err
                why["LilyPond failed"] += 1
            elif r[5]:
                why["kept"] += 1
            ev = f'license = "{r[4]}" in the header of its LilyPond file, MutopiaProject/MutopiaProject commit {commit[:7]}' if r[4] else ""
            w.writerow(r + [" ".join(names), ev])
    print(f"{why['kept']} pieces kept, as {len(list((out / 'mid').glob('*.mid')))} MIDI files in {out / 'mid'}")
    for k, v in why.most_common():
        if k != "kept":
            print(f"  left out: {v} ({k})")


def lines(root: Path, out: Path) -> None:
    from extract import process
    table = list(csv.DictReader(open(root / "mutopia.csv", encoding="utf-8")))
    who = {r["piece"]: r for r in table if r["kept"] == "1"}
    out.parent.mkdir(parents=True, exist_ok=True)
    n, parts = 0, Counter()
    with open(out, "w") as f:
        for piece, r in who.items():
            for name in r["midi"].split():
                for ln in process((str(root / "mid" / name), f"mutopia:{name}", r["composer"], r["title"])):
                    ln["source"] = "mutopia"
                    ln["licence"] = "CC0-1.0"
                    f.write(json.dumps(ln) + "\n")
                    n += 1
                    parts[ln["part"]] += 1
    print(f"{n} lines ({dict(parts)}) from {len(who)} pieces into {out}")


def main() -> None:
    args = [a for a in sys.argv[1:] if "=" not in a]
    kv = dict(a.split("=", 1) for a in sys.argv[1:] if "=" in a)
    if not args or args[0] not in ("harvest", "lines"):
        sys.exit(__doc__)
    if args[0] == "harvest":
        if len(args) < 2:
            sys.exit("harvest needs the Mutopia clone's folder")
        harvest(Path(args[1]).resolve(), Path(kv.get("out", "build/mutopia")).resolve(), int(kv.get("workers", os.cpu_count() or 4)), int(kv.get("limit", 0)))
    else:
        lines(Path(args[1] if len(args) > 1 else "build/mutopia"), Path(kv.get("out", "build/scores/mutopia.jsonl")))


if __name__ == "__main__":
    main()
