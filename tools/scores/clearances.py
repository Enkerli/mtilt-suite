"""
Reads clearances.json: what may teach the open model, by whole source or by
single piece. A mistake in that file stops everything, so nothing gets into the
open model by accident. Needs only Python 3.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

FILE = Path(__file__).resolve().parent / "clearances.json"
# Licences a clearance may name. Which of them the open model takes is the
# file's own "accepts" list, so moving CC BY (PDMX) between the open and the
# private side is a one-word change there.
KNOWN_LICENCES = ("CC0-1.0", "PDM-1.0", "public-domain", "CC-BY-4.0")
OPEN_LICENCES = ("CC0-1.0", "PDM-1.0", "public-domain")  # needed with no credit
NEEDS_CREDIT = ("CC-BY-4.0",)


def problem(c: dict) -> str:
    if c.get("licence") not in KNOWN_LICENCES:
        return f"\"licence\" has to be one of {', '.join(KNOWN_LICENCES)}"
    if c["licence"] in NEEDS_CREDIT and not (isinstance(c.get("credit"), str) and c["credit"].strip()):
        return f"\"credit\" is missing: {c['licence']} asks for one whenever the model is shared"
    for k in ("evidence", "by"):
        if not isinstance(c.get(k), str) or not c[k].strip():
            return f"\"{k}\" is missing"
    return "" if re.fullmatch(r"\d{4}-\d\d-\d\d", str(c.get("on", ""))) else "\"on\" has to be a date, like 2026-12-24"


def load(file: Path = FILE) -> dict:
    try:
        d = json.loads(file.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        sys.exit(f"{file.name}, line {e.lineno}: {e.msg}")
    accepts = d.setdefault("accepts", list(OPEN_LICENCES))
    if not isinstance(accepts, list) or (bad := [x for x in accepts if x not in KNOWN_LICENCES]):
        sys.exit(f"{file.name}: \"accepts\" takes licences from {', '.join(KNOWN_LICENCES)}")
    entries = [(f"source {k}", c) for k, c in d["sources"].items()]
    for i, c in enumerate(d["pieces"]):
        if not c.get("source") or not c.get("src"):
            sys.exit(f"{file.name}: piece {i + 1} needs \"source\" and \"src\", as `kit.py sources` shows them")
        entries.append((f"piece {c['src']}", c))
    for what, c in entries:
        if why := problem(c):
            sys.exit(f"{file.name}, {what}: {why}")
    return d


def reader(file: Path = FILE):
    """cleared(source, src) gives the clearance that applies, or None.

    A clearance whose licence the file's "accepts" list leaves out counts as
    none: that material goes to the private side, and nothing stops."""
    d = load(file)
    ok = set(d["accepts"])
    pieces = {(c["source"], c["src"]): c for c in d["pieces"] if c["licence"] in ok}
    sources = {k: c for k, c in d["sources"].items() if c["licence"] in ok}
    return lambda source, src: pieces.get((source, src)) or sources.get(source)
