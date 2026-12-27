#!/usr/bin/env python3
"""
Death dates for the composers PDMX names that composers.py's list doesn't know, from Wikidata (CC0), so more
of PDMX's public-domain scores can go into the open model under the same rule: the composer died in 1950 or
earlier.

    python tools/scores/deaths.py build/pdmx [out=build/scores/deaths.json] [min=2] [batch=150]

Reads PDMX.csv, takes the scores extract.py would leave out for "no listed composer" (no licence conflict,
not a duplicate arrangement), counts their composer names, and looks up every
name given on at least `min` scores. A name is kept only when every person Wikidata has under that exact
label, as a composer, songwriter or musician, has a date of death, and the latest one is 1950 or earlier:
a name shared with anyone living, or with no date, stays out. Writes deaths.json for extract.py's
deaths= option, and says how many scores the names it found would add. Every name found is written, kept or
not, so that extract.py's originals=1 never takes a known musician's name on an "original" for the uploader's.

Only the composer names are sent to Wikidata's public query service; nothing else leaves this computer.

The service may slow everyone down (HTTP 429, for instance one query a minute during an outage): the lookup then
waits as long as it is told and goes on. What it has found is saved after every batch, in deaths.json and in
deaths-progress.json beside it, so stopping and running it again picks up where it was. extract.py can use
deaths.json at any point, with whatever it holds so far.
"""
from __future__ import annotations

import csv
import json
import ssl
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from composers import CUTOFF, keep, normalize  # noqa: E402

csv.field_size_limit(1 << 30)
ENDPOINT = "https://query.wikidata.org/sparql"
AGENT = "score-tools/0.1 (python urllib; one batch at a time)"
# composer, songwriter, musician, pianist, organist, conductor, guitarist, singer, violinist
OCCUPATIONS = ["Q36834", "Q753110", "Q639669", "Q486748", "Q765778", "Q158852", "Q855091", "Q177220", "Q1259917"]


def tls() -> ssl.SSLContext:
    """Certificates for HTTPS: certifi's bundle when it is installed (python.org's Python on a Mac ships none of its
    own until "Install Certificates.command" runs), otherwise the system's."""
    try:
        import certifi  # noqa: PLC0415
        return ssl.create_default_context(cafile=certifi.where())
    except ImportError:
        return ssl.create_default_context()


CONTEXT = tls()
CERT_HELP = """This Python can't check Wikidata's certificate, so nothing was looked up.
Either of these fixes it, then run deaths.py again:
  build/lines-venv/bin/pip install certifi
  or open "Install Certificates.command" in your Python's folder in /Applications."""


def yes(row: dict, key: str) -> bool:
    return str(row.get(key, "")).strip().lower() in ("1", "true", "yes", "t")


def candidates(table: Path) -> Counter:
    """The composer names, as written, of the scores left out for no listed composer."""
    names: Counter = Counter()
    with open(table, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            if yes(row, "license_conflict") or ("subset:no_license_conflict" in row and not yes(row, "subset:no_license_conflict")):
                continue
            if "subset:deduplicated" in row and not yes(row, "subset:deduplicated"):
                continue
            who = (row.get("composer_name") or "").strip()
            if not who:
                continue
            ok, why = keep(row.get("title", ""), who, row.get("artist_name", ""), row.get("subtitle", ""))
            if not ok and why == "no listed composer":
                names[who] += 1
    return names


def query(labels: list[str]) -> list[dict]:
    """People with one of these exact English labels and a musical occupation: [{label, person, death}]."""
    values = " ".join(json.dumps(l) + "@en" for l in labels)
    occ = " ".join(f"wd:{q}" for q in OCCUPATIONS)
    sparql = f"""SELECT ?name ?p ?death WHERE {{
  VALUES ?name {{ {values} }}
  VALUES ?occ {{ {occ} }}
  ?p rdfs:label ?name ; wdt:P31 wd:Q5 ; wdt:P106 ?occ .
  OPTIONAL {{ ?p wdt:P570 ?death }}
}}"""
    # POST, so a batch of many names fits.
    body = urllib.parse.urlencode({"query": sparql, "format": "json"}).encode()
    req = urllib.request.Request(ENDPOINT, data=body, headers={
        "User-Agent": AGENT, "Accept": "application/sparql-results+json", "Content-Type": "application/x-www-form-urlencoded"})
    with urllib.request.urlopen(req, timeout=120, context=CONTEXT) as r:
        data = json.load(r)
    out = []
    for b in data["results"]["bindings"]:
        death = b.get("death", {}).get("value", "")
        out.append({"label": b["name"]["value"], "person": b["p"]["value"].rsplit("/", 1)[-1], "death": death[:5].lstrip("+")})
    return out


def decide(rows: list[dict]) -> dict[str, dict]:
    """By label: kept only when every person under it has a death year, the latest 1950 or earlier."""
    people: dict[str, dict[str, str]] = {}
    for r in rows:
        people.setdefault(r["label"], {})
        # One person can come back once per occupation: keep their death, if any row has it.
        people[r["label"]][r["person"]] = people[r["label"]].get(r["person"]) or r["death"]
    out = {}
    for label, who in people.items():
        years = [int(d) for d in who.values() if d.lstrip("-").isdigit()]
        undated = len(years) < len(who)
        latest = max(years) if years else None
        out[label] = {"died": latest if (latest is not None and not undated and latest <= CUTOFF) else None,
                      "latest": latest, "people": sorted(who), "undated": undated}
    return out


def write_table(out: Path, rows: list[dict]) -> dict:
    """deaths.json from every answer so far: each name found, kept (died by 1950) or not."""
    found = decide(rows)
    table = {normalize(label).strip(): {"name": label, **d} for label, d in found.items()}
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(table, ensure_ascii=False, indent=1) + "\n")
    return found


def main() -> None:
    args = [a for a in sys.argv[1:] if "=" not in a]
    kv = dict(a.split("=", 1) for a in sys.argv[1:] if "=" in a)
    root = Path(args[0] if args else "build/pdmx")
    out = Path(kv.get("out", "build/scores/deaths.json"))
    least, batch = int(kv.get("min", 2)), int(kv.get("batch", 150))
    table = root / "PDMX.csv"
    if not table.exists():
        sys.exit(f"{table} isn't there: download PDMX.csv first (README.md).")
    names = candidates(table)
    asked = [n for n, c in names.most_common() if c >= least]
    print(f"{sum(names.values())} scores name a composer the list doesn't know ({len(names)} names); looking up the {len(asked)} named on {least} or more.")
    progress = out.with_name("deaths-progress.json")
    saved = json.loads(progress.read_text()) if progress.exists() else {"asked": [], "rows": []}
    done = set(saved["asked"])
    rows: list[dict] = saved["rows"]
    todo = [n for n in asked if n not in done]
    if done:
        print(f"Picking up where it was: {len(done)} names already asked, {len(todo)} to go.")
    answered = failed = 0
    pace = 1  # seconds between batches; a minute once the service has asked to slow down
    batches = (len(todo) + batch - 1) // batch
    for i in range(0, len(todo), batch):
        part = todo[i:i + batch]
        tries, ok = 0, False
        while True:
            try:
                rows += query(part)
                answered += 1
                ok = True
                break
            except urllib.error.HTTPError as e:
                if e.code in (429, 503) and tries < 30:
                    wait = int(e.headers.get("Retry-After", "") or 0) if str(e.headers.get("Retry-After", "")).isdigit() else 0
                    wait = max(wait, 61)
                    pace = 61
                    print(f"  Wikidata asks to slow down ({e.code}); waiting {wait} s.", flush=True)
                    time.sleep(wait)
                    tries += 1
                    continue
                failed += 1
                print(f"  batch failed: {e}")
                break
            except Exception as e:  # noqa: BLE001
                if "CERTIFICATE_VERIFY_FAILED" in str(e):
                    sys.exit(CERT_HELP)
                if tries < 2:
                    tries += 1
                    time.sleep(10 * tries)
                    continue
                failed += 1
                print(f"  batch failed: {e}")
                break
        if not answered and failed >= 2:
            sys.exit("The first batches all failed, so the lookup stopped. Check the connection to "
                     "query.wikidata.org and run deaths.py again.")
        if not ok:
            continue
        # Save as it goes: a rerun skips what was asked, and extract.py can use what is found so far.
        done.update(part)
        progress.parent.mkdir(parents=True, exist_ok=True)
        progress.write_text(json.dumps({"asked": sorted(done), "rows": rows}, ensure_ascii=False) + "\n")
        write_table(out, rows)
        print(f"  batch {i // batch + 1} of {batches}: {len(done)}/{len(asked)} names asked", flush=True)
        if i + batch < len(todo):
            time.sleep(pace)
    if not rows and not answered:
        sys.exit("No batch was answered, so deaths.json was left as it was. Check the connection to query.wikidata.org.")
    if failed:
        print(f"{failed} batches failed; their names were not marked as asked, so running it again asks them.")
    found = write_table(out, rows)
    table_out = {normalize(label).strip(): {"name": label, **d} for label, d in found.items()}
    adds = sum(names[l] for l, d in found.items() if d["died"])
    later = sum(1 for d in found.values() if d["latest"] and d["latest"] > CUTOFF)
    undated = sum(1 for d in found.values() if d["undated"])
    print(f"Wrote {out}: {sum(1 for d in found.values() if d['died'])} names who died by {CUTOFF}, adding {adds} scores.")
    print(f"Left out: {later} names with someone who died after {CUTOFF}, {undated} with someone undated (perhaps living), "
          f"{len(asked) - len(found)} not found under that exact name.")
    print("Most scores added:", ", ".join(f"{d['name']} {names[d['name']]}" for d in sorted((d for d in table_out.values() if d['died']), key=lambda d: -names[d['name']])[:12]))


if __name__ == "__main__":
    main()
