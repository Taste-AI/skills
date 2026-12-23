# /// script
# requires-python = ">=3.11"
# dependencies = ["pyyaml"]
# ///
"""Check the tool table in integrations/taste-treg/SKILL.md against treg's catalog and our API.

Fails when a treg tool in the table is missing from treg's catalog or calls another route, when
treg lists a Taste Labs tool the table lacks, when a route is missing from the published OpenAPI,
or when a playbook name in the table appears in none of the skills.

Run: uv run scripts/check_treg_tools.py
"""

from __future__ import annotations

import json
import re
import sys
import urllib.request
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "integrations" / "taste-treg" / "SKILL.md"
TREG_CATALOG = "https://raw.githubusercontent.com/superdesigndev/treg/main/src/treg/catalog/tastelabs.yaml"
OPENAPI = "https://docs.tastelabs.com/api-reference/openapi.json"
ROW = re.compile(r"^\| `(tastelabs\.[^`]+)` \| `(GET|POST|PUT|PATCH|DELETE) ([^`]+)` \| `([a-z_]+)`")


def _get(url: str) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": "taste-skills-treg-check"})
    with urllib.request.urlopen(request, timeout=30) as response:
        return response.read()


def table(text: str) -> list[tuple[str, str, str, str]]:
    """The skill's tool table rows: (treg id, method, path, playbook name)."""
    return [(m[1], m[2], m[3], m[4]) for line in text.splitlines() if (m := ROW.match(line))]


def problems(rows: list, catalog: dict, openapi: dict, skills_text: str) -> list[str]:
    tools = {ep["id"]: ep for ep in catalog["endpoints"] if ep.get("kind") != "account"}
    ids = [row[0] for row in rows]
    found = [f"{tool_id}: in the table twice" for tool_id in sorted({i for i in ids if ids.count(i) > 1})]
    for tool_id, method, path, name in rows:
        ep = tools.get(tool_id)
        if ep is None:
            found.append(f"{tool_id}: not in treg's catalog")
        elif (ep["method"], ep["path"]) != (method, path):
            found.append(f"{tool_id}: treg calls {ep['method']} {ep['path']}, the table says {method} {path}")
        if method.lower() not in openapi["paths"].get(path, {}):
            found.append(f"{tool_id}: {method} {path} is not in the OpenAPI")
        if not re.search(rf"\b{name}\b", skills_text):
            found.append(f"{tool_id}: no skill mentions {name}")
    found += [f"{tool_id}: on treg but not in the table" for tool_id in sorted(tools.keys() - set(ids))]
    return found


def main() -> int:
    rows = table(SKILL.read_text())
    if not rows:
        print(f"no tool table found in {SKILL.relative_to(ROOT)}")
        return 1
    catalog = yaml.safe_load(_get(TREG_CATALOG))
    openapi = json.loads(_get(OPENAPI))
    skills_text = "\n".join(p.read_text() for p in sorted((ROOT / "skills").rglob("*.md")))
    found = problems(rows, catalog, openapi, skills_text)
    for line in found:
        print(line)
    print(f"{len(rows)} tools checked, {len(found)} problems")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main())
