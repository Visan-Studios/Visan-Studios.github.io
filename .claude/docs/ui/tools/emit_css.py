#!/usr/bin/env python3
"""Write assets/site/tokens.css from .claude/docs/ui/tokens.json.

Usage (from the repo root):  python3 .claude/docs/ui/tools/emit_css.py
Semantic tokens only; base primitives are not exposed. Never edit tokens.css by hand.
"""
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[4]
SRC = ROOT / ".claude/docs/ui/tokens.json"
OUT = ROOT / "assets/site/tokens.css"


def walk(node, path, out):
    for key, val in node.items():
        if key.startswith("$"):
            continue
        if isinstance(val, dict) and "$value" in val:
            out[".".join(path + [key])] = val["$value"]
        elif isinstance(val, dict):
            walk(val, path + [key], out)


def resolve(value, tokens):
    while isinstance(value, str) and value.startswith("{") and value.endswith("}"):
        value = tokens[value[1:-1]]
    return value


def css(value):
    if isinstance(value, dict) and "hex" in value:
        alpha = value.get("alpha", 1)
        return value["hex"] if alpha == 1 else value["hex"] + format(round(alpha * 255), "02x")
    if isinstance(value, dict) and "unit" in value:
        return f'{value["value"]:g}{value["unit"]}'
    if isinstance(value, list):
        return ", ".join(f'"{v}"' if " " in v else v for v in value)
    return f"{value:g}" if isinstance(value, (int, float)) else str(value)


tokens = {}
walk(json.loads(SRC.read_text()), [], tokens)
lines = ["/* Generated from .claude/docs/ui/tokens.json by .claude/docs/ui/tools/emit_css.py. Do not edit. */", ":root {"]
for name, value in tokens.items():
    if name.startswith("base."):
        continue
    lines.append(f"  --{name.replace('.', '-')}: {css(resolve(value, tokens))};")
lines.append("}")
OUT.write_text("\n".join(lines) + "\n")
print(f"wrote {OUT.relative_to(ROOT)}: {len(lines) - 3} tokens")
