# Taste Engine for Grok Bot

How the Taste Engine plugin is packaged for the Grok marketplace, how to test it in Grok Bot, and what to put in the submission form.

## Package

| Setting | Value |
| --- | --- |
| Display name | Taste Engine |
| Plugin identifier | `taste-engine` |
| Version | `0.4.3` |
| Publisher | Taste Labs |
| Website | <https://engine.tastelabs.com> |
| Logo | `.claude-plugin/icon.png` |
| Skills | `taste-search`, `taste-director`, `brand-adherence` |
| MCP server | `taste-engine` at <https://mcp.tastelabs.com/mcp> (streamable HTTP, OAuth sign-in) |

The package is three files in `.cursor-plugin/`, the manifest folder Grok reads:

| File | What it does |
| --- | --- |
| `plugin.json` | Name, description, logo, the `skills/` folder and the MCP config to use. |
| `mcp.json` | The one MCP server, named `taste-engine`. |
| `marketplace.json` | Lists the plugin and points to the repository root. |

The manifest names its own MCP config, which replaces Grok's default discovery of the root `mcp.json`. That root file keeps the `brand-api` name the OpenAI package depends on, so it stays as it is and Grok still creates a single connection called `taste-engine`.

The skills are not listed one by one. The manifest points to `skills/`, so the package always ships the skills on `main`.

Format reference: [Grok plugin reference](https://docs.grok.com/build/agents-window/reference/plugins).

## Test in Grok Bot

### The MCP connection

1. Open **Connect apps → Add a custom connector**. Name it **Taste Engine** and use `https://mcp.tastelabs.com/mcp` as the server URL. Reuse an existing connection to this URL instead of adding a second one.
2. Sign in to your Taste Engine account when the browser opens.
3. Confirm the connection shows **Connected** with its tools enabled.
4. In a new Bot, ask it to use only that connection and run these three calls. None of them spends credits.

| Call | Expected |
| --- | --- |
| `list_skills` with no arguments | The skills the server publishes. |
| `get_skill` with `{"name":"taste-director"}` | The taste-director instructions. |
| `lookup_slop` with `{"query":"purple gradient SaaS landing page"}` | Ranked design guidance. |

See [Grok Bot custom connectors](https://docs.grok.com/grok-bot/computer-and-apps).

### The whole package

A custom connector tests the tools only. It does not install the three skill folders. Once the package can be installed in Grok Bot, check that:

- the plugin shows the name **Taste Engine** and its logo;
- `taste-search`, `taste-director` and `brand-adherence` appear as skills;
- only one Taste Engine MCP connection is created.

## Submit

Submit through [Submit a plugin](https://grok.com/marketplace/submit-a-plugin). Every submission is reviewed before it is listed.

| Field | Value |
| --- | --- |
| Organization | Taste Labs |
| Organization handle | `tastelabs` |
| MCP server URL or public GitHub repository | `https://github.com/Taste-AI/skills` |
| Logo URL | `https://raw.githubusercontent.com/Taste-AI/skills/main/.claude-plugin/icon.png` |
| Website | `https://engine.tastelabs.com` |
| Where should it be listed? | Grok Bot |

**What it does**

```
Taste Engine gives agents design taste. Search expert-curated design references (websites, graphic assets and presentation decks), design something new from them, extract a brand from a website, a brand guidelines PDF, a marketing piece or a set of photos, and check how closely a page follows a brand. The plugin bundles the Taste Engine MCP server and three skills: taste-search, taste-director and brand-adherence.
```

**How to test it**

```
1. Install the plugin from https://github.com/Taste-AI/skills. It adds one MCP connection, "taste-engine" (https://mcp.tastelabs.com/mcp, streamable HTTP), and three skills: taste-search, taste-director and brand-adherence.

2. Sign in when the browser opens. Any new Taste Engine account works and starts with 20 free credits, enough for every step below.

3. Free check, no credits spent: ask "List the Taste Engine skills." It should call list_skills and return the skill names.

4. Search (1 credit): "Find brand websites with a warm pastel skincare look."
   Expected: a ranked list of real brand websites that match, each with its URL.

5. Extract (2 credits): "Extract the brand system of stripe.com."
   Expected: it starts an extraction, waits for it to complete, and summarizes colors, typography, layout and components.

6. Brand adherence (1 credit): "How closely does https://stripe.com/payments follow the brand of https://stripe.com? Use a fast check."
   Expected: tiered findings on where the page departs from the brand.

7. Should not trigger the plugin: "Write a Python function that reverses a string."
   Expected: a normal answer with no Taste Engine tool calls.

Docs: https://docs.tastelabs.com
Support: support@tastelabs.com
```

## Status

| Check | Result |
| --- | --- |
| `cursor/plugin-template` validator | Passed. Its only note is that there is no `hooks/hooks.json`; this plugin has no hooks. |
| `claude plugin validate . --strict --profile directory` | Passed. This is a local check, not a Claude submission. |
| Files changed outside `.cursor-plugin/` and this guide | None. The Claude and Codex manifests, the skills and the README are untouched. |
| MCP connection in Grok Bot 1.3.0, as a custom connector | Connected with 27 tools; the three free calls above succeeded. |
| Installing the whole package in Grok Bot | Not tested yet. |
| Sign-in with a brand new account | Not tested yet. |
| Paid search, extraction and adherence runs in Grok Bot | Not tested yet. |

The form asks you to confirm the plugin was tested locally and in the app. Finish the three untested rows before ticking it.

## Release hold

Keep this branch out of `main` while the Claude appeal is pending, and do not refresh or resubmit the Claude plugin as part of this work. Submit the form only after the appeal is resolved and the package has been installed and tested in Grok Bot.
