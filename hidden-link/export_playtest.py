#!/usr/bin/env python3
"""Embed Hidden Link data into a self-contained playtest page."""

import json
from pathlib import Path


ROOT = Path(__file__).resolve().parent
data = json.loads((ROOT / "days.json").read_text())
template = (ROOT / "prototype.template.html").read_text()
payload = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
output = template.replace("__HIDDEN_LINK_DATA__", payload)
if output == template:
    raise RuntimeError("Data placeholder was not found")
(ROOT / "prototype.html").write_text(output)
print(f"Wrote self-contained prototype with {len(data['puzzles'])} puzzles")
