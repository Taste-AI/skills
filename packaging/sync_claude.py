"""Generate the self-contained Claude package; --check detects drift without writes."""

import argparse
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PACKAGE = ROOT / "packages" / "claude"


def expected_files():
    sources = [
        Path(".claude-plugin/plugin.json"),
        Path(".claude-plugin/icon.png"),
        Path(".mcp.json"),
        Path("LICENSE"),
    ]
    for path in sorted((ROOT / "skills").rglob("*")):
        if path.is_symlink():
            raise ValueError(f"Package sources must not be symlinks: {path}")
        if path.is_file():
            sources.append(path.relative_to(ROOT))
    files = {}
    for relative in sources:
        source = ROOT / relative
        if source.is_symlink():
            raise ValueError(f"Package sources must not be symlinks: {source}")
        files[relative] = source.read_bytes()

    manifest = json.loads(files[Path(".claude-plugin/plugin.json")])
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    heading = "## Data sharing and local previews\n"
    if heading not in readme:
        raise ValueError("README.md is missing its data-sharing section")
    sharing = readme.split(heading, 1)[1].split("\n## ", 1)[0].strip()
    skills = "\n".join(
        f"- [{path.parent.name}]({path.as_posix()})"
        for path in sorted(files)
        if path.parts[0] == "skills" and path.name == "SKILL.md"
    )
    files[Path("README.md")] = (
        f"# Taste Engine for Claude\n\n{manifest['description']}\n\n"
        f"## Skills\n\n{skills}\n\n"
        "## Connection\n\n"
        "The bundled `.mcp.json` connects to `https://mcp.tastelabs.com/mcp`. "
        "Complete the browser sign-in to your Taste Engine account. "
        "See the [MCP docs](https://docs.tastelabs.com) for connection help.\n\n"
        f"{heading}\n{sharing}\n\n"
        "## Support\n\n"
        "Contact [support@tastelabs.com](mailto:support@tastelabs.com).\n"
    ).encode("utf-8")
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="fail if generated files differ")
    args = parser.parse_args()
    if PACKAGE.is_symlink() or PACKAGE.parent.is_symlink():
        raise ValueError("The generated package directory must not be a symlink")
    expected = expected_files()
    actual = {}
    for path in sorted(PACKAGE.rglob("*")):
        if path.is_symlink():
            raise ValueError(f"The package must be self-contained: {path}")
        if path.is_file():
            actual[path.relative_to(PACKAGE)] = path.read_bytes()
    changed = sorted(path for path, data in expected.items() if actual.get(path) != data)
    extra = sorted(actual.keys() - expected.keys())
    if args.check:
        for path in changed:
            print(f"Missing or out of date: packages/claude/{path}")
        for path in extra:
            print(f"Unexpected file: packages/claude/{path}")
        if changed or extra:
            print("Run python3 packaging/sync_claude.py and commit the generated package.")
            return 1
        print(f"Claude package is in sync ({len(expected)} files).")
        return 0
    for path in changed:
        target = PACKAGE / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(expected[path])
    for path in extra:
        (PACKAGE / path).unlink()
    print(f"Claude package synced ({len(expected)} files).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
