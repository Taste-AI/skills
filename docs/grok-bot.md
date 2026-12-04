# Taste Engine for Grok Bot

This branch prepares the Taste Engine package for the Grok marketplace. It adds
Grok's native `.cursor-plugin` manifests and reuses the existing three skills,
logo, and remote MCP server. No server deployment or new credentials are needed.

## Package

| Setting | Value |
| --- | --- |
| Display name | Taste Engine |
| Plugin identifier | `taste-engine` |
| Version | `0.4.1` |
| Publisher | Taste Labs |
| Website | <https://engine.tastelabs.com> |
| Logo | `assets/taste-icon.png` |
| Skills | `brand-search`, `taste-director`, `brand-adherence` |
| MCP endpoint | <https://mcp.tastelabs.com/mcp> (Streamable HTTP, OAuth) |

`.cursor-plugin/marketplace.json` points to the repository root. Its native
plugin manifest explicitly selects `./.mcp.json`, whose server identifier is
`taste-engine`. This avoids relying on discovery between that file and the
OpenAI-specific `mcp.json`, which retains the existing `brand-api` identity.

The manifest format and marketplace resolution are documented in the
[Grok plugin reference](https://docs.grok.com/build/agents-window/reference/plugins).
Those docs cover Grok Build; importing this repository as a complete package in
Grok Bot still needs verification. The checks below establish package validity
and compatibility of the existing MCP with Grok Bot, not marketplace acceptance.

## Test in Grok Bot

1. Open **Connect apps → Add a custom connector**. Use **Taste Engine** as the
   name and `https://mcp.tastelabs.com/mcp` as the remote HTTPS server URL.
2. Sign in to your Taste Engine account when prompted. Reuse an existing
   connection to this endpoint instead of adding a duplicate.
3. Confirm the connection is **Connected** and tools are enabled.
4. In a new test Bot, ask it to use only that connection to run:
   - `list_skills` with no arguments.
   - `get_skill` with `{"name":"brand-search","path":"SKILL.md"}`.
   - `lookup_slop` with `{"query":"purple gradient SaaS landing page"}`.
5. Expect three skills, the brand-search instructions, and ranked design
   guidance respectively. These checks do not create jobs or spend extraction
   or search credits. Do not call `get_account` or `send_feedback` for this test.

Manual MCP setup tests the tools and server-provided skill instructions; it
does not install the three skill folders as packaged, automatically discovered
skills. After a package installation is available, separately verify its name,
logo, all three bundled skills, and that it creates only one Taste MCP connection.

See [Grok Bot custom connectors](https://docs.grok.com/grok-bot/computer-and-apps).
Grok Build's `~/.cursor/plugins/local` instructions are not a Grok Bot installer.

## Verification on November 30, 2026

- The official `cursor/plugin-template` validator at commit
  `46216072ac5750f782f95bb325b4d12b7c3ae9c9` passed. It reported only that the
  optional `hooks/hooks.json` does not exist; this plugin has no hooks.
- `claude plugin validate . --strict --profile directory` passed. This is local
  package validation, not a Claude submission or directory security scan.
- Every file from base commit `e7f86b44584681e033c41dc7fe4f086104aff7b3` remained
  byte-identical, including the Claude and OpenAI manifests, skills and README.
- An unauthenticated MCP initialization returned HTTP 401 with a valid protected
  resource metadata URL for the same MCP endpoint.
- Grok Bot 1.3.0 showed the existing HTTP connector as Connected with 27 tools.
  The isolated **Taste Engine plugin smoke test** Bot reported successful calls
  to all three tools above. `list_skills` returned the three expected skills;
  `lookup_slop` returned five guidance dimensions. The Bot reported that its
  displayed `get_skill` output was truncated, although the call succeeded.

Not tested: a fresh OAuth account, marketplace package installation, paid
search/extraction/adherence workflows, or public listing approval.

## Release hold

Keep this work on its separate branch while the Claude appeal is pending.
Do not merge it into the tracked `main` branch, refresh or resubmit the Claude
plugin, or change the appeal's reviewed commit as part of this work.

After the appeal is resolved and package installation has been verified, the
publisher can submit the public repository through
[Submit a plugin](https://grok.com/marketplace/submit-a-plugin), select **Grok Bot**,
and provide the logo, description and test steps above. The form requires
publisher terms acceptance and a local/in-app testing declaration; review those
only after completing the remaining package test. This PR does not submit or
publish a listing, modify any existing connections, or change the live MCP.
