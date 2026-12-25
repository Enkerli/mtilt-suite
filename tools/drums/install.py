#!/usr/bin/env python3
"""
Puts a drum groove model in the suite library, where GloriArp lists it under
"Beats from the Groove dataset". Needs only Python 3, no PyTorch.

    python3 tools/drums/install.py [model=tools/drums/models/grooves-gmd.json] [name="Grooves (Groove MIDI Dataset)"]

The model in tools/drums/models comes with the suite: it learned from the
Groove MIDI Dataset, which is CC BY 4.0, so it can be shared with that credit.
train.py calls install() too, for a model it has just trained.
"""
from __future__ import annotations

import json
import os
import re
import sys
import uuid
from pathlib import Path

CREDIT = "Groove MIDI Dataset (Gillick, Roberts, Engel, Eck and Bamman, 2019), Google LLC, CC BY 4.0"
HERE = Path(__file__).resolve().parent


def library_dir() -> Path:
    if os.environ.get("ENKERLI_LIBRARY_DIR"):
        return Path(os.environ["ENKERLI_LIBRARY_DIR"])
    if sys.platform == "darwin":
        return Path.home() / "Library/Application Support/MTILT/Library"
    if os.environ.get("APPDATA"):
        return Path(os.environ["APPDATA"]) / "MTILT/Library"
    return Path(os.environ.get("XDG_DATA_HOME", Path.home() / ".local/share")) / "mtilt/library"


def install(model: dict, name: str) -> Path:
    """Puts a model in the suite library, where GloriArp lists it."""
    iid = str(uuid.uuid4())
    item = {
        "envelope": "enkerli-library-item", "envelopeVersion": 1, "id": iid,
        "kind": "style-model", "format": "drum-groove-model", "formatVersion": 1,
        "title": name, "app": "gloriarp", "savedAt": model["trainedAt"],
        "provenance": {"license": "CC-BY-4.0", "generator": {"app": "gloriarp", "version": "tools/drums"}, "notes": f"Weights learned from the {CREDIT}."},
        "facets": {"bars": model["trainedOn"]["bars"], "localOnly": False, "shareable": True},
        "tags": ["drum-groove-model", "gloriarp", "drums"],
        "payload": model,
    }
    d = library_dir() / "items"
    d.mkdir(parents=True, exist_ok=True)
    slug = re.sub(r"-+", "-", "".join(ch if ch.isalnum() else "-" for ch in name.lower())).strip("-")[:60] or "grooves"
    f = d / f"{slug}-{iid.replace('-', '')[:8]}.json"
    f.write_text(json.dumps(item, separators=(",", ":")))
    return f


def main() -> None:
    args = dict(a.split("=", 1) for a in sys.argv[1:] if "=" in a)
    path = Path(args.get("model", HERE / "models" / "grooves-gmd.json"))
    model = json.loads(path.read_text())
    if model.get("format") != "drum-groove-model":
        sys.exit(f"{path} isn't a drum groove model")
    name = args.get("name", model.get("name") or "Grooves")
    items = library_dir() / "items"
    if items.is_dir():
        for f in items.glob("*.json"):
            try:
                old = json.loads(f.read_text())
            except (OSError, ValueError):
                continue
            if old.get("format") == "drum-groove-model" and old.get("title") == name and old.get("payload", {}).get("trainedAt") == model["trainedAt"]:
                print(f"already in the suite library: {f}")
                return
    print(f"put it in the suite library: {install(model, name)}")


if __name__ == "__main__":
    main()
