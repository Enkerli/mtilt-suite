#!/usr/bin/env python3
"""
Puts a trained score line model in the suite library, where GloriArp lists it.
Needs only Python 3, no PyTorch, so a model trained on one computer can be
installed on another.

    python3 tools/scores/install.py <model.json> [name="Open lines"]

train.py calls install() for a model it has just trained (install=1).
"""
from __future__ import annotations

import json
import os
import re
import sys
import uuid
from pathlib import Path


def library_dir() -> Path:
    if os.environ.get("ENKERLI_LIBRARY_DIR"):
        return Path(os.environ["ENKERLI_LIBRARY_DIR"])
    if sys.platform == "darwin":
        return Path.home() / "Library/Application Support/MTILT/Library"
    if os.environ.get("APPDATA"):
        return Path(os.environ["APPDATA"]) / "MTILT/Library"
    return Path(os.environ.get("XDG_DATA_HOME", Path.home() / ".local/share")) / "mtilt/library"


def install(model: dict, name: str | None = None) -> Path:
    name = name or model["name"]
    shareable = model.get("shareable") is True
    iid = str(uuid.uuid4())
    item = {
        "envelope": "enkerli-library-item", "envelopeVersion": 1, "id": iid,
        "kind": "style-model", "format": "score-line-model", "formatVersion": 1,
        "title": name, "app": "gloriarp", "savedAt": model["trainedAt"],
        "provenance": {"license": model.get("licence", "CC0-1.0") if shareable else "NOASSERTION",
                       "generator": {"app": "gloriarp", "version": "tools/scores/train.py"},
                       "notes": "Weights learned from: " + "; ".join(v["licence"] for v in model["sources"].values()) + "."
                                + (" Credit when sharing: " + "; ".join(model["credit"]) + "." if shareable and model.get("credit") else "")},
        "facets": {"lines": model["trainedOn"]["lines"], "localOnly": not shareable, "shareable": shareable},
        "tags": ["score-line-model", "gloriarp"] + ([] if shareable else ["local-only"]),
        "payload": model,
    }
    d = library_dir() / "items"
    d.mkdir(parents=True, exist_ok=True)
    slug = re.sub(r"-+", "-", "".join(ch if ch.isalnum() else "-" for ch in name.lower())).strip("-")[:60] or "scores"
    f = d / f"{slug}-{iid.replace('-', '')[:8]}.json"
    f.write_text(json.dumps(item, separators=(",", ":")), encoding="utf-8")
    return f


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("name=")]
    if len(args) != 1:
        sys.exit(__doc__)
    named = next((a[5:] for a in sys.argv[1:] if a.startswith("name=")), None)
    model = json.loads(Path(args[0]).read_text(encoding="utf-8"))
    if model.get("format") != "score-line-model":
        sys.exit(f"{args[0]} isn't a score line model")
    print(f"put it in the suite library: {install(model, named)}")
