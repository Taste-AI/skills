# Taste Labs Skills

Agent skills for the [Taste Engine](https://engine.tastelabs.com): search for design references, build a new page inside a brand that already exists, then grade the result against the reference.

Skills use the open [`SKILL.md`](https://github.com/vercel-labs/skills) standard, so the same folders work across Claude Code, Codex, Cursor, OpenCode, Gemini CLI, and other agents that support it. The Claude and Codex plugins bundle these same skills with the Taste Engine MCP connection.

## Skills

| skill | use it to |
|---|---|
| [`brand-search`](skills/brand-search/SKILL.md) | find real design references by described aesthetic (`search_brands`) or by visual similarity to an extracted site (`search_similar_brands`) |
| [`taste-search`](skills/taste-search/SKILL.md) | find great design references with the `search` tool: websites, graphic design and presentation decks (slides). Covers what each media type returns, how to write website, graphic and slides queries, reading individual deck slides with `get_deck_slides`, searching from an existing reference across media, and the website search options. When only references are wanted it delivers a reference board and stops. |
| [`taste-director`](skills/taste-director/SKILL.md) | design and build something new from references found with `taste-search` (or supplied by the user). Routes to a format-specific playbook (`references/website.md` for scrolling web pages, `references/graphic.md` for fixed-canvas posters, flyers, slides and covers), compares three directions on a moodboard, combines three separate references for layout/composition, colour and typography with three named transformations so the result is not a copy, adds openly licensed images with `scripts/find_images.py` when needed, and checks the rendered result. |
| [`brand-adherence`](skills/brand-adherence/SKILL.md) | build a new page inside an existing brand from its extraction, then grade it with `verify_brand_adherence`. Needs a shell and a working directory |

## Install Skills

Install into the coding agents the CLI detects on your machine:

```bash
npx skills add Taste-AI/skills
```

Preview the available skills before installing:

```bash
npx skills add Taste-AI/skills --list
```

Or install one skill at a time:

```bash
npx skills add github.com/Taste-AI/skills/tree/main/skills/brand-search
npx skills add github.com/Taste-AI/skills/tree/main/skills/taste-search
npx skills add github.com/Taste-AI/skills/tree/main/skills/taste-director
npx skills add github.com/Taste-AI/skills/tree/main/skills/brand-adherence
```

## Start right away

An agent with no Taste Engine credentials can start without any setup. It registers its own trial account with [auth.md](https://engine.tastelabs.com/auth.md) (10 credits, no API key, no sign-up), calls the [HTTP API](https://docs.tastelabs.com/quickstart) with that token, and the person can claim the account within 7 days to keep it. The skills are served over the same API, free: `GET https://api.tastelabs.com/skills` lists them. See [Agent sign-up](https://docs.tastelabs.com/ai-tools/agent-sign-up).

For regular use, connect the MCP server below.

## Connect the MCP

`npx skills add` installs the instructions, not the tools, so connect the MCP server too:

```bash
# Claude Code
claude mcp add --transport http taste-engine https://mcp.tastelabs.com/mcp
```

For Codex add an `[mcp_servers.taste-engine]` entry in `~/.codex/config.toml`; for Cursor and others add the same HTTP server in the client's MCP config. Full setup per client: [MCP docs](https://docs.tastelabs.com).

The server uses streamable HTTP. Add its URL and complete the browser sign-in to your Taste Engine account. A new account starts with 20 credits.

## Install as a Plugin

The Taste Engine plugin bundles these skills with the MCP connection for Claude and OpenAI.

In Claude Code:

```
/plugin install taste-engine --marketplace Taste-AI/skills
```

On Claude Code older than 2.1.275, add the marketplace first:

```
/plugin marketplace add Taste-AI/skills
/plugin install taste-engine@tastelabs
```

The plugin was called `brand-api` before version 0.3.0. Claude Code moves an existing install to the new name by itself (the marketplace's `renames` map). If it then reports the plugin as not cached, install it once under the new name:

```
/plugin install taste-engine@tastelabs
```

To try a local clone without installing, run `claude --plugin-dir .` from its root.

## Using the Skills

Extraction runs through `extract_website` and `get_extraction` (which polls and returns `result` and `artifacts` once completed). A brand guidelines PDF, the image of one finished marketing piece, or 1 to 12 of a brand's photos go through `extract_brand_kit`, `extract_brand_asset` or `extract_photography` instead, all polled and read with `get_extraction`. An extraction of any kind costs 2 credits, a fast search 1, a deep search 2, a fast adherence check 1 and a full one 3. Reading back a result you already paid for is free.

## Data sharing and local previews

MCP calls send source URLs, task-specific search queries and job parameters to [Taste Engine](https://mcp.tastelabs.com/mcp). Taste Engine fetches the referenced websites, PDFs or images and processes their content and visual assets for extraction, search or brand-adherence analysis. Use public references relevant to the task; share private sources only with the user's approval.

The adherence verifier fetches both pages from their URLs. Prefer an already deployed or approved preview URL. A localhost preview can be shared through the Taste Labs SSH tunnel, but this is optional: before starting a local server or tunnel for sharing, the agent must explain the preview folder, port, destination and content exposed, and obtain the user's approval for that scope. If the user declines, continue the local work and report that the remote check was skipped.

The SSH connection to `tunnel.tasting.dev` lets Taste Engine request the page content and assets served on the approved localhost port, not just the single URL submitted for a check. Serve only the intended preview output, with no repository root, secrets, private application routes or symlinks to files outside the approved folder. The [brand-adherence instructions](skills/brand-adherence/SKILL.md) use an explicit preview directory and bind the static server to loopback.

The printed `http://crawl-<uuid>` address is a private tunnel alias used by Taste Engine. Keep the tunnel open only during the approved analysis. On completion, failure or cancellation, stop SSH and any preview server started for this task; leave pre-existing user services running. The one-hour deadline is a fallback, not the cleanup step. Renewing the same tunnel for the same approved task is allowed; get fresh approval if the folder, port, destination or data being shared changes.

## Teams

OAuth sign-in always uses your Personal account. To spend Team credits, create an API key in the Team's dashboard and connect the server with it as a Bearer token; the [MCP docs](https://docs.tastelabs.com) show how.

## Support

For help with Taste Engine, its plugin, or these skills, email [support@tastelabs.com](mailto:support@tastelabs.com).

## Repository Contents

Maintain the skills and their supporting resources in this repository, together with the manifests and assets used to distribute them as a plugin. The MCP server implementation lives in Taste-AI/core.

| path | for |
|---|---|
| `skills/` | skill instructions and supporting resources |
| `.claude-plugin/plugin.json` | Claude plugin configuration |
| `.claude-plugin/marketplace.json` | `/plugin install` from this repo |
| `.codex-plugin/plugin.json` | Codex plugin configuration |
| `mcp.json` | Codex MCP configuration referenced by its manifest |
| ![Taste Engine logo](.claude-plugin/icon.png) | the directory listings |

## Development Checks

Validate the complete plugin package with:

```bash
claude plugin validate . --strict --profile directory
```
