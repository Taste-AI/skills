# Plugin packaging

`packages/claude` is the self-contained Claude directory package. It includes the
Claude manifest and icon, native `.mcp.json`, license, README and all three skills
with their supporting files. It has no symlinks or references to parent folders.
The OpenAI-specific root `plugin.json` and `mcp.json` are deliberately excluded.

The root files remain in place for the existing integrations. This package
contains committed copies, maintained manually. When shared skills change,
update both `skills/` and `packages/claude/skills/` in the same PR. Likewise,
keep the Claude manifest, icon, `.mcp.json` and license aligned with their root
counterparts. Keep the package README's description and data-sharing guidance
aligned with the root documentation.

Before a release, compare the skill copies and validate the Claude package:

```sh
diff -qr skills packages/claude/skills
claude plugin validate packages/claude --strict --profile directory
```

There is no sync script or automated workflow. The validator checks the package
structure; it does not check whether the copies match the root files.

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
