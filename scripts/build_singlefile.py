#!/usr/bin/env python3
"""Bundle the split Bramblebound project back into a single standalone HTML file."""
import base64
import json
import mimetypes
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / (sys.argv[1] if len(sys.argv) > 1 else "Bramblebound-0.8-bundle.html")

MIME = {
    ".webp": "image/webp",
    ".png": "image/png",
    ".ttf": "font/ttf",
    ".mp3": "audio/mpeg",
}

def to_data_uri(rel_path: str) -> str:
    p = ROOT / rel_path
    mime = MIME.get(p.suffix.lower()) or mimetypes.guess_type(p.name)[0] or "application/octet-stream"
    b64 = base64.b64encode(p.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{b64}"

# 1. Inline CSS assets
css = (ROOT / "css/styles.css").read_text(encoding="utf-8")
css = re.sub(
    r"url\(\.\./(assets/[^)]+)\)",
    lambda m: f"url({to_data_uri(m.group(1))})",
    css,
)

# 2. Concatenate JS in load order and inline asset references
js_order = [
    "assets/data/bounds.js",
    "assets/data/meshes.js",
    "js/01-sprites-and-inventory.js",
    "js/02-world-and-fx.js",
    "js/03-bestiary-and-workshop.js",
    "js/04-town-skills-magic.js",
    "js/05-core-and-combat.js",
]
parts = []
for rel in js_order:
    code = (ROOT / rel).read_text(encoding="utf-8")
    code = re.sub(r"^'use strict';\s*", "", code)
    parts.append(code)
js = "'use strict';\n" + "\n".join(parts)

# Inline sprite loader loop
atlas = {}
for p in sorted((ROOT / "assets/sprites").glob("*.webp")):
    atlas[p.stem] = base64.b64encode(p.read_bytes()).decode("ascii")
js = re.sub(
    r"const sprites=\{\},spriteKeys=\[[^\]]+\]",
    f"const sprites={{}},atlasData={json.dumps(atlas)}",
    js,
    count=1,
)
js = js.replace(
    "for(let n of spriteKeys)sprites[n]=imageOf('assets/sprites/'+n+'.webp')",
    "for(let [n,d] of Object.entries(atlasData))sprites[n]=imageOf('data:image/webp;base64,'+d)",
    1,
)

# Avoid duplicating relics.webp (already inlined in CSS --relics)
js = js.replace("const lootArt=imageOf('assets/images/relics.webp')", "const lootArt=imageOf(getComputedArt())", 1)

# Inline remaining single-quoted and double-quoted asset paths
js = re.sub(
    r"(['\"])(assets/(?:images|audio|effects)/[^'\"]+)\1",
    lambda m: f"{m.group(1)}{to_data_uri(m.group(2))}{m.group(1)}",
    js,
)

licenses = (ROOT / "LICENSES.txt").read_text(encoding="utf-8").strip()
html = (
    '<!doctype html><html lang="en"><meta charset="utf-8">'
    '<title>Bramblebound • Frostbell 0.8</title>'
    '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">\n'
    f'<!--\n{licenses}\n-->\n'
    f'<style>\n{css}\n</style>\n'
    '<div id="game"><canvas id="scene" width="1280" height="720"></canvas>'
    '<div id="ui"></div><div id="modal"></div><div id="toast"></div></div><div id="rotate"></div>\n'
    f'<script>\n{js}\n</script></html>\n'
)
OUT.write_text(html, encoding="utf-8")
print(f"Wrote {OUT} ({OUT.stat().st_size:,} bytes)")
