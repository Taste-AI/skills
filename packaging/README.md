# Plugin packaging

`packages/claude` is the self-contained Claude directory package. It includes the
Claude manifest and icon, native `.mcp.json`, license, README and all three skills
with their supporting files. It has no symlinks or references to parent folders.
The OpenAI-specific root `plugin.json` and `mcp.json` are deliberately excluded.

The canonical skills remain in the root `skills/` directory. Edit those files,
the root Claude manifest/icon or `.mcp.json`, then regenerate and commit:

```sh
python3 packaging/sync_claude.py
python3 packaging/sync_claude.py --check
claude plugin validate packages/claude --strict --profile directory
```

The package README is generated from the Claude description, skill links and the
root README's data-sharing section. Do not edit generated files directly. Run
the `--check` command above manually before each release to detect missing,
changed or unexpected files; the generator removes stale files only inside
`packages/claude`.

## Claude directory validation and rollout

To validate this PR without changing the live submission, use an unsubmitted
draft with repository `Taste-AI/skills`, this PR's branch, and plugin path
`packages/claude`. Run **Validate** and stop before submission. This structural
check does not run the full security review or guarantee directory approval.

After review and merge, update the existing Claude submission's source path to
`packages/claude` on `main` and submit the new version. Changing the live source
or submitting a version is a separate release step; this PR does neither and
does not modify the existing appeal. The Claude Code marketplace entry points
to the same subfolder, keeping the existing `taste-engine` name and renames map.

For a local loading check, run `claude --plugin-dir ./packages/claude` from the
repository root. This layout follows Claude's
[standard plugin structure](https://code.claude.com/docs/en/plugins/manifest-reference#standard-layout).

Rollback the marketplace `source` to `./` and the directory source path to the
repository root if necessary; the original root files remain available. That
restores the old packaging, including its known restricted-file finding.

## OpenAI compatibility

The OpenAI release continues to use these root paths:

```text
plugin.json
mcp.json
README.md
LICENSE
assets/taste-icon.png
skills/brand-adherence/SKILL.md
skills/brand-search/SKILL.md
skills/taste-director/SKILL.md
skills/taste-director/brand-template.md
```

Those files are unchanged by the split. Keep building the OpenAI ZIP from this
file set; do not ZIP the entire repository or include `packages/claude` or
`packaging/`. The existing `brand-api` package/MCP keys, app ID and OAuth/DCR
configuration remain unchanged. No OpenAI upload is part of this change.
