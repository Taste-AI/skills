---
name: taste-treg
metadata:
  internal: true
description: >-
  Use Taste Labs design tools through treg: search curated websites, graphic assets, slide decks and web app flows for design references, extract a website's design system, and check how closely a page follows a brand. Use when the Taste Labs tools reach you through treg (tool ids that start with `tastelabs.`) and you are finding design references, designing something new from them, or building a page inside an existing brand. With the Taste Engine MCP connected, use taste-search, taste-director or brand-adherence directly instead.
---

# Taste Labs on treg

treg already handles the account and the key, so skip every step in the playbooks about connecting the MCP, signing up or API keys.

## The tools

The playbooks below were written for the Taste Engine MCP. Where one names a tool from the last column, call the treg tool on its row.

| treg tool | HTTP API | name in the playbooks |
|---|---|---|
| `tastelabs.web.design.search` | `POST /v2/search` | `search` |
| `tastelabs.companies.brand.styleguide` | `POST /v2/extract/website` | `extract_website` |
| `tastelabs.companies.brand.styleguide.status` | `GET /v2/extractions/{id}` | `get_extraction` |
| `tastelabs.web.design.adherence` | `POST /v2/verify/brand-adherence` | `verify_brand_adherence` (fast) |
| `tastelabs.web.design.adherence.full` | `POST /v2/verify/brand-adherence` | `verify_brand_adherence` with `mode="full"` |
| `tastelabs.web.design.adherence.status` | `GET /v2/verifications/{id}` | `get_verification` |

Parameters are the same as the [HTTP API](https://docs.tastelabs.com). A few differ from the MCP calls in the playbooks:

- `search(result_id="<id>")`: send `"result": {"media_type": "<the card's media_type>", "id": "<id>"}`.
- `search(image_b64=...)`: send `"image": {"image_b64": "<base64 or data URL>"}`.
- `get_extraction(extraction_id, ...)` and `get_verification(verification_id)`: send the id as `id`, the path parameter. `sections` on an extraction is one comma-separated string (`"colors,typography"`).
- `session_id`: where a playbook passes it, send it as the `X-Taste-Session-Id` header (treg's `headers`). It only groups a task's calls; skip it if you can't set headers.
- Search results carry image links, not inline previews. Download an image to look at it.

Extractions and brand checks are jobs. The start call answers with an `id`; read it with the matching `.status` tool until `status` is `completed` or `failed`. A brand check on a page that can't be loaded ends `completed` with a `skip_reason` and no findings, and it is charged: check for `skip_reason` before you read an empty result as a pass. A job that ends `completed` with `error.code` `RESULT_UNAVAILABLE` has no result. Start an extraction again with `refresh: true`, since the plain call reuses the same cached one; report a brand check instead of paying for another.

## Pick the playbook and follow it

Read the playbooks from `GET https://api.tastelabs.com/v2/skills/<skill>/<path>`, the copy that matches the live API (free, no key):

- **References only** (inspiration, a moodboard): [taste-search](https://api.tastelabs.com/v2/skills/taste-search/SKILL.md).
- **Something new from references** (a web page, a web app screen, a poster, a slide, a redesign): [taste-director](https://api.tastelabs.com/v2/skills/taste-director/SKILL.md). It sends you on to one of its playbooks, such as `/v2/skills/taste-director/references/website.md`.
- **A web page inside an existing brand's site design system** ("a pricing page for X"): [brand-adherence](https://api.tastelabs.com/v2/skills/brand-adherence/SKILL.md).

Where a playbook says `get_skill(name, path)`, fetch `/v2/skills/<name>/<path>`. The same files are in [github.com/Taste-AI/skills](https://github.com/Taste-AI/skills/tree/main/skills).

## Tools that aren't on treg yet

`get_search_result`, `get_deck_slides`, `get_webapp_flow_steps`, `extract_brand_asset`, `extract_brand_kit`, `extract_photography`, `list_brands`, `get_brand_foundation` and `send_feedback`. When a playbook step needs one of them, take the fallback the playbook gives for that step, or skip only that step and say so when you deliver. For colour and type from a graphic result or a slide, use a website reference with `tastelabs.companies.brand.styleguide` instead.
