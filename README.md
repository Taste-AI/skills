# Taste Labs Skills

Agent skills for the [Taste Engine](https://engine.tastelabs.com): search for design references, build a new page inside a brand that already exists, then grade the result against the reference.

Skills use the open [`SKILL.md`](https://github.com/vercel-labs/skills) standard, so the same folders work across Claude Code, Codex, Cursor, OpenCode, Gemini CLI, and other agents that support it. They are also available together as the Taste Engine plugin, which bundles the skills with their MCP connection configuration.

## Skills

| skill | use it to |
|---|---|
| [`brand-search`](skills/brand-search/SKILL.md) | find real design references by described aesthetic (`search_brands`) or by visual similarity to an extracted site (`search_similar_brands`) |
| [`taste-director`](skills/taste-director/SKILL.md) | direct a whole page from ranked references: lock the evidence, extract it, record every value with its source in `BRAND.json`, build from that file, then check the page beside its sources. Needs `brand-search` and a browser it can drive |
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
npx skills add github.com/Taste-AI/skills/tree/main/skills/taste-director
npx skills add github.com/Taste-AI/skills/tree/main/skills/brand-adherence
```

## Connect the MCP

`npx skills add` installs the instructions, not the tools, so connect the MCP server too:

```bash
# Claude Code
claude mcp add --transport http taste-engine https://mcp.tastelabs.com/mcp
```

For Codex add an `[mcp_servers.taste-engine]` entry in `~/.codex/config.toml`; for Cursor and others add the same HTTP server in the client's MCP config. Full setup per client: [MCP docs](https://docs.tastelabs.com).

The server uses streamable HTTP. Add its URL and complete the browser sign-in to your Taste Engine account. A new account starts with 20 credits.

## Install as a Plugin

The Taste Engine plugin bundles these skills and the MCP connection configuration for Claude (Claude Code, claude.ai, Cowork) and OpenAI (ChatGPT, Codex).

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

Extraction runs through `extract_website`, `poll_brand_extraction` and `get_website_result`. A brand guidelines PDF, the image of one finished marketing piece, or 1 to 12 of a brand's photos go through `extract_brand_kit`, `extract_brand_asset` or `extract_photography` instead, each read with its own result tool. An extraction of any kind costs 2 credits, a fast search 1, a deep search 2, a similar-brands search 1, a fast adherence check 1 and a full one 3. Reading back a result you already paid for is free.

The adherence verifier extracts both pages from their URLs, so each page must be reachable by Taste Engine. Use a deployed URL or the Taste Labs SSH tunnel for a localhost page.

The tunnel connects to `tunnel.tasting.dev` and forwards requests to the configured localhost port (3000 in the provided command), making the page content and assets served there available to Taste Labs for crawling. The printed `http://crawl-<uuid>` address is a private tunnel alias. Keep SSH running during extraction and adherence checks: the tunnel closes when SSH exits or its deadline expires (one hour in the provided command).

## Teams

OAuth sign-in always uses your Personal account. To spend Team credits, create an API key in the Team's dashboard and connect the server with it as a Bearer token; the [MCP docs](https://docs.tastelabs.com) show how.

## Support

For help with Taste Engine, its plugin, or these skills, email [support@tastelabs.com](mailto:support@tastelabs.com).

## Repository Contents

Maintain the skills and their supporting resources in this repository, together with the manifests and assets used to distribute them as a plugin. The MCP server implementation lives in Taste-AI/core.

| path | for |
|---|---|
| `skills/` | skill instructions and supporting resources |
| `.claude-plugin/plugin.json`, `.mcp.json` | Claude plugin and MCP configuration |
| `.claude-plugin/marketplace.json` | `/plugin install` from this repo |
| `plugin.json`, `mcp.json` | OpenAI plugin and MCP configuration |
| [assets/taste-icon.png](assets/taste-icon.png) | the directory listings |

## Development Checks

### OpenAI directory updates

The existing OpenAI listing uses `brand-api` as its package name and MCP key.
Keep those internal identifiers in `plugin.json` and `mcp.json`: OpenAI rejects
an update whose package name differs from the existing listing
([submission errors](https://developers.openai.com/plugins/deploy/submission-errors#zip-upload-errors-and-warnings)).
The public name remains **Taste Engine** through
`extensions.com.openai.interface.displayName`. Claude's separate manifests
continue to use `taste-engine`.

From the committed release, build the OpenAI ZIP with all three skills and the
listing assets:

```bash
git archive --format=zip --output=/tmp/taste-engine-openai.zip HEAD \
  plugin.json mcp.json skills assets README.md LICENSE
```

Upload it to the existing OpenAI plugin, then complete its checks, review, and
publication. Packaging does not publish anything or replace the review process.
The manifest includes the required five positive and three negative review
scenarios. Run them with the dedicated reviewer account before submitting, add
an accessible demo-recording URL to `extensions.com.openai.review`, and enter
reviewer credentials separately in the portal. Keep credentials out of the ZIP.

### Claude directory validation

Validate the complete plugin package with:

```bash
claude plugin validate . --strict --profile directory
```
