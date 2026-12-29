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
# Licences a clearance may name for the music itself. The open model takes what
# the file's "accepts" list names: public domain and CC0 (Alex, 2026-12-29:
# "The content should be Public Domain ... licensed content doesn't belong
# there"). CC BY music is known only so that it can be recorded as private.
KNOWN_LICENCES = ("CC0-1.0", "PDM-1.0", "public-domain", "CC-BY-4.0")
OPEN_LICENCES = ("CC0-1.0", "PDM-1.0", "public-domain")
NEEDS_CREDIT = ("CC-BY-4.0",)
# A collection of public-domain music may carry a licence of its own (PDMX:
# CC BY 4.0). Its "collection" entry holds that licence and a TASL credit
# (title, author, source, licence), given at the root where a model is shared,
# never in the model's weights or in what it plays.
# Alex, 2026-12-29: "As much as possible, sources should at least be credited",
# so a source with no licence of its own to follow still gets a credit here.
COLLECTION_LICENCES = ("CC0-1.0", "CC-BY-4.0")
# Lines a private model taught (source "taught", src "<run>/…") are private
# until "teachers" names that run, how it teaches and the sha256 of its model,
# and the file's "routes" list allows that way of teaching:
#   rank     the open model writes the lines, the private one only scores them
#   example  the private model plays the lines itself
TAUGHT = "taught"
ROUTES = ("example", "rank")


def problem(c: dict) -> str:
    if c.get("licence") not in KNOWN_LICENCES:
        return f"\"licence\" has to be one of {', '.join(KNOWN_LICENCES)}"
    if c["licence"] in NEEDS_CREDIT and not (isinstance(c.get("credit"), str) and c["credit"].strip()):
        return f"\"credit\" is missing: {c['licence']} asks for one whenever the model is shared"
    if "collection" in c:
        col = c["collection"]
        if not isinstance(col, dict) or not (col.get("licence") or col.get("credit")):
            return "\"collection\" needs a \"credit\", a \"licence\" or both"
        if col.get("licence") and col["licence"] not in COLLECTION_LICENCES:
            return f"\"collection\" takes a \"licence\" from {', '.join(COLLECTION_LICENCES)}"
        if col.get("licence") in NEEDS_CREDIT and not (isinstance(col.get("credit"), str) and col["credit"].strip()):
            return f"\"collection\" needs a \"credit\" (title, author, source, licence): {col['licence']} asks for one"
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
    routes = d.setdefault("routes", [])
    if not isinstance(routes, list) or [x for x in routes if x not in ROUTES]:
        sys.exit(f"{file.name}: \"routes\" takes ways of teaching from {', '.join(ROUTES)}")
    for run, c in d.setdefault("teachers", {}).items():
        if c.get("route") not in ROUTES:
            sys.exit(f"{file.name}, teacher {run}: \"route\" has to be one of {', '.join(ROUTES)}")
        if not re.fullmatch(r"[0-9a-f]{64}", str(c.get("model", ""))):
            sys.exit(f"{file.name}, teacher {run}: \"model\" has to be the sha256 of its model.json, as `kit.py teach` prints it")
        entries.append((f"teacher {run}", c))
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
    teachers = {k: c for k, c in d["teachers"].items() if c["licence"] in ok and c["route"] in d["routes"]}

    def cleared(source, src):
        if source == TAUGHT:
            return teachers.get(str(src).split("/", 1)[0])
        return pieces.get((source, src)) or sources.get(source)
    return cleared


def credit(c: dict | None) -> str:
    """The credit a clearance asks for when a model is shared: its collection's, if any."""
    if not c:
        return ""
    return (c.get("collection") or {}).get("credit") or c.get("credit") or ""
