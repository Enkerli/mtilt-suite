#!/usr/bin/env python3
"""
From PDMX to training lines: keeps the scores whose composer's work is out of
copyright (composers.py), and takes from each one a melody and a bass line,
with the chord under every note and the piece's mode.

    python tools/scores/extract.py build/pdmx [out=build/scores/lines.jsonl] [limit=0] [workers=8]
                                              [originals=1] [deaths=build/scores/deaths.json]
                                              [subset=rated|all]

subset= picks which of PDMX's unique arrangements to read: "rated" (the default, as before: only scores with a
rating, about 13,000 unique ones) or "all" (every unique arrangement, about 102,000, rated or not).

originals=1 also keeps the scores their uploaders say they composed and dedicated CC0 (PDMX's
is_original and license columns), as source "pdmx-own", unless a composer who died after 1950 is
named or the title is blocked. deaths= adds the composers deaths.py found on Wikidata, by full name.

`build/pdmx` holds PDMX.csv and the unpacked mid/ folder (see README.md).
Writes one line per part per score:

    {"src", "composer", "part", "mode", "num", "events": [[onset, pitch, dur, root, mask], ...]}

and build/scores/kept.csv, the scores kept and why, with the counts at the end.

How the parts are found, in plain terms:
  melody  the highest part with enough notes, read from the top: at each onset
          its highest note, unless a higher note it kept is still sounding
  bass    the lowest part (average below G3), read from the bottom the same way;
          for a one-part piano score, the lowest note wherever two or more start
  chords  every half bar (a whole bar in 2/4 and 3/4), the chord whose tones
          weigh most in all the notes sounding then, the bass note counting
          extra; an empty stretch keeps the chord before
  mode    the major or minor key whose profile best fits the whole piece
          (Krumhansl and Kessler's profiles)
"""
from __future__ import annotations

import csv
import json
import os
import sys
from collections import Counter
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import midi  # noqa: E402
from composers import keep, load_deaths  # noqa: E402
from spec import TICKS  # noqa: E402

csv.field_size_limit(1 << 30)

TEMPLATES = {
    "": (0, 4, 7), "m": (0, 3, 7), "7": (0, 4, 7, 10), "m7": (0, 3, 7, 10), "maj7": (0, 4, 7, 11),
    "dim": (0, 3, 6), "m7b5": (0, 3, 6, 10), "sus4": (0, 5, 7),
}
MAJOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]
MINOR = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]
MIN_NOTES = 24
METERS = {2, 3, 4}

# PDMX.csv's columns, by the names it may use (the first found wins).
COLS = {
    "mid": ("mid", "midi", "path_mid"),
    "title": ("title", "song_name", "name"),
    "who": ("composer_name", "composer", "artist_name", "artist", "author"),
    "dedup": ("subset:rated_deduplicated", "subset:deduplicated", "is_best_unique_arrangement"),
}


# Empty, and MuseScore's own placeholder text left in a score's title frame.
MISSING = {"", "na", "n/a", "none", "null", "unknown", "?", "composer", "composer / arranger", "composer/arranger",
           "arranger", "lyricist", "title", "subtitle", "words and music"}


def col(row: dict, key: str) -> str:
    for c in COLS[key]:
        if c in row and str(row[c] or "").strip().lower() not in MISSING:
            return row[c]
    return ""


def is_cc0(row: dict) -> bool:
    """CC0 on the score's page (PDMX's license is "cc-zero"; the URL ends in publicdomain/zero/1.0)."""
    lic = f"{row.get('license', '')} {row.get('license_url', '')}".lower()
    return "cc-zero" in lic or "cc0" in lic or "publicdomain/zero" in lic


def truthy(x: str) -> bool:
    return str(x).strip().lower() in ("1", "true", "yes", "t")


def mode_of(notes: list[midi.Note]) -> int:
    h = [0.0] * 12
    for n in notes:
        h[n.pitch % 12] += n.end - n.start
    if not sum(h):
        return 0

    def corr(a, b):
        ma, mb = sum(a) / 12, sum(b) / 12
        num = sum((x - ma) * (y - mb) for x, y in zip(a, b))
        den = (sum((x - ma) ** 2 for x in a) * sum((y - mb) ** 2 for y in b)) ** 0.5
        return num / den if den else 0

    best = max(((corr(h, MAJOR[-k:] + MAJOR[:-k]), 0) for k in range(12)), key=lambda x: x[0])
    bestm = max(((corr(h, MINOR[-k:] + MINOR[:-k]), 1) for k in range(12)), key=lambda x: x[0])
    return 1 if bestm[0] > best[0] else 0


def chords(notes: list[tuple[int, int, int]], length: int, window: int, melody_only: bool = False) -> list[tuple[int, int]]:
    """(root, mask) for each window; notes as (onset, end, pitch) in twelfths.

    melody_only: a tune with no other part (a folk tune): no bass note to count
    extra, and only major, minor and dominant 7th chords, the ones such tunes
    are usually accompanied with."""
    templates = {k: v for k, v in TEMPLATES.items() if k in ("", "m", "7")} if melody_only else TEMPLATES
    out: list[tuple[int, int]] = []
    prev = (0, (1 << 0) | (1 << 4) | (1 << 7))
    for w0 in range(0, length, window):
        w1 = w0 + window
        h = [0.0] * 12
        low = None
        for s, e, p in notes:
            ov = min(e, w1) - max(s, w0)
            if ov > 0:
                h[p % 12] += ov
                if low is None or p < low:
                    low = p
        total = sum(h)
        if total <= 0:
            out.append(prev)
            continue
        if melody_only:
            low = None
        if low is not None:
            h[low % 12] += 0.5 * window
            total += 0.5 * window
        best, bs = prev, -1e9
        for r in range(12):
            for _, t in templates.items():
                inside = sum(h[(r + i) % 12] for i in t)
                score = inside - 0.6 * (total - inside) - 0.05 * len(t) * total
                if low is not None and low % 12 == r:
                    score += 0.15 * total
                if score > bs:
                    bs, best = score, (r, sum(1 << ((r + i) % 12) for i in t))
        prev = best
        out.append(best)
    return out


def line(notes: list[tuple[int, int, int]], top: bool, need_two: bool = False) -> list[tuple[int, int, int]]:
    """One voice from a part: the top (or bottom) note at each onset, unless a kept note above (below) still sounds."""
    by: dict[int, list[tuple[int, int, int]]] = {}
    for n in notes:
        by.setdefault(n[0], []).append(n)
    kept: list[tuple[int, int, int]] = []
    for on in sorted(by):
        group = by[on]
        if need_two and len(group) < 2:
            continue
        n = max(group, key=lambda x: x[2]) if top else min(group, key=lambda x: x[2])
        if kept:
            s, e, p = kept[-1]
            if e > on and ((top and p > n[2] + 2) or (not top and p < n[2] - 2)):
                continue
        kept.append(n)
    return kept


def events(voice: list[tuple[int, int, int]], chord_at) -> list[list[int]]:
    ev = []
    for k, (s, e, p) in enumerate(voice):
        nxt = voice[k + 1][0] if k + 1 < len(voice) else e
        dur = max(1, min(e, nxt) - s)
        r, m = chord_at(s)
        ev.append([s, p, dur, r, m])
    return ev


def process(job: tuple[str, str, str, str, str]) -> list[dict]:
    path, src, composer, _title, source = job
    try:
        smf = midi.read(Path(path).read_bytes())
    except Exception:
        return []
    meters = smf.meters or [(0, 4, 4)]
    t0, num, den = meters[0]
    # Compound time (6/8, 9/8, 12/8): the dotted quarter is the beat, so time is
    # scaled by 2/3 and the eighths fall on the beat's thirds (abcread.py does the same).
    compound = den == 8 and num in (6, 9, 12)
    scale = 2 / 3 if compound else 1.0
    if compound:
        num, den = num // 3, 4
    if (num, den) == (2, 2):
        num, den = 4, 4
    if num not in METERS or den != 4:
        return []
    stop = next((t for t, n, d in meters[1:] if (n, d) != (num, den)), None)
    q = smf.tpq
    ns = [n for n in smf.notes if n.channel != 9 and (stop is None or n.start < stop)]
    if len(ns) < MIN_NOTES:
        return []
    tw = lambda t: int(round(t * TICKS * scale / q))  # noqa: E731
    parts: dict[tuple[int, int], list[tuple[int, int, int]]] = {}
    for n in ns:
        s, e = tw(n.start), tw(n.end)
        if e <= s:
            e = s + 1
        parts.setdefault((n.track, n.channel), []).append((s, e, n.pitch))
    allnotes = [x for v in parts.values() for x in v]
    length = max(e for _, e, _ in allnotes)
    window = TICKS * (2 if num == 4 else num)
    ch = chords(allnotes, length, window)
    chord_at = lambda t: ch[min(len(ch) - 1, t // window)]  # noqa: E731
    mode = mode_of(ns)
    groups = sorted(((sum(p for _, _, p in v) / len(v), k) for k, v in parts.items() if len(v) >= MIN_NOTES))
    if not groups:
        return []
    out = []
    mel = line(parts[groups[-1][1]], top=True)
    if len(mel) >= MIN_NOTES:
        out.append({"src": src, "composer": composer, "source": source, "part": "melody", "mode": mode, "num": num, "events": events(mel, chord_at)})
    low_mean, low_key = groups[0]
    if low_mean < 55:
        bass = line(parts[low_key], top=False, need_two=(low_key == groups[-1][1]))
        if len(bass) >= MIN_NOTES and sum(p for _, _, p in bass) / len(bass) < 57:
            out.append({"src": src, "composer": composer, "source": source, "part": "bass", "mode": mode, "num": num, "events": events(bass, chord_at)})
    return out


def main() -> None:
    args = [a for a in sys.argv[1:] if "=" not in a]
    kv = dict(a.split("=", 1) for a in sys.argv[1:] if "=" in a)
    unknown = sorted(set(kv) - set(("out", "limit", "workers", "originals", "deaths", "subset")))
    if unknown:
        sys.exit(f"Unknown option(s): {', '.join(unknown)}. This copy of {Path(__file__).name} takes out, limit, workers, originals, deaths, subset. "
                 "Is the right branch checked out?")
    root = Path(args[0] if args else "build/pdmx")
    out = Path(kv.get("out", "build/scores/lines.jsonl"))
    limit = int(kv.get("limit", 0))
    workers = int(kv.get("workers", os.cpu_count() or 4))
    originals = kv.get("originals", "0") in ("1", "true", "yes")
    if kv.get("subset", "rated") not in ("rated", "all"):
        sys.exit("subset= is rated or all.")
    if kv.get("subset") == "all":
        COLS["dedup"] = ("subset:deduplicated", "is_best_unique_arrangement")
    deaths = load_deaths(kv["deaths"]) if kv.get("deaths") else None
    if kv.get("deaths"):
        print(f"death dates from {kv['deaths']}: {len(deaths)} names")
    out.parent.mkdir(parents=True, exist_ok=True)
    table = root / "PDMX.csv"
    if not table.exists():
        sys.exit(f"{table} isn't there: download PDMX.csv first (README.md).")
    why = Counter()
    jobs: list[tuple[str, str, str, str]] = []
    report = open(out.parent / "kept.csv", "w", newline="")
    w = csv.writer(report)
    w.writerow(["mid", "title", "who", "kept", "why"])
    with open(table, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        cols = reader.fieldnames or []
        print("PDMX.csv columns used:", {k: next((c for c in v if c in cols), None) for k, v in COLS.items()})
        for row in reader:
            mid = col(row, "mid")
            if not mid:
                why["no MIDI file"] += 1
                continue
            # A licence conflict: the score's own file says another licence than its page.
            if truthy(row.get("license_conflict", "")) or ("subset:no_license_conflict" in row and not truthy(row["subset:no_license_conflict"])):
                why["licence conflict"] += 1
                continue
            d = col(row, "dedup")
            if d and not truthy(d):
                why["a duplicate arrangement"] += 1
                continue
            title, who = col(row, "title"), col(row, "who")
            clean = lambda k: "" if str(row.get(k, "") or "").strip().lower() in MISSING else row.get(k, "")  # noqa: E731
            ok, reason = keep(title, who, clean("artist_name"), clean("subtitle"), deaths=deaths)
            source = "pdmx"
            # The uploader's own piece, dedicated CC0 by its composer: kept only when asked, and never over a named
            # composer who died after 1950 or a blocked title.
            if (not ok and originals and reason == "no listed composer" and truthy(row.get("is_original", ""))
                    and is_cc0(row)):
                ok, reason, source = True, "uploader's own, CC0", "pdmx-own"
            w.writerow([mid, title, who, int(ok), reason])
            if not ok:
                why[reason if reason in ("no listed composer", "on the blocklist") else "composer died after 1950"] += 1
                continue
            p = root / mid.lstrip("./") if not Path(mid).is_absolute() else Path(mid)
            if not p.exists():
                if not why["MIDI file missing"]:
                    print(f"  (first missing MIDI file: {p}; is mid.tar.gz unpacked in {root}?)")
                why["MIDI file missing"] += 1
                continue
            why["kept" if source == "pdmx" else "kept (uploader's own, CC0)"] += 1
            if reason.endswith("(Wikidata)"):
                why["of them, found on Wikidata"] += 1
            jobs.append((str(p), mid, f"own: {who or 'unnamed'}" if source == "pdmx-own" else reason, title, source))
            if limit and len(jobs) >= limit:
                break
    report.close()
    print("scores:", dict(why))
    n_lines, parts, composers = 0, Counter(), Counter()
    with open(out, "w") as o, ProcessPoolExecutor(max_workers=workers) as ex:
        for k, res in enumerate(ex.map(process, jobs, chunksize=32)):
            for r in res:
                o.write(json.dumps(r, separators=(",", ":")) + "\n")
                n_lines += 1
                parts[r["part"]] += 1
                composers[r["composer"]] += 1
            if k and k % 2000 == 0:
                print(f"  {k}/{len(jobs)} scores read, {n_lines} lines so far", flush=True)
    print(f"wrote {n_lines} lines to {out}: {dict(parts)}")
    print("most lines from:", ", ".join(f"{c} {n}" for c, n in composers.most_common(15)))


if __name__ == "__main__":
    main()
