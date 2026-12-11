---
name: taste-director
description: >-
  Design and build something new from Taste Engine references. Use whenever the user wants a website, homepage, landing page, poster, flyer, slide, social post, cover, invitation, card or any other visual design made with the Taste Engine connected, even if they don't ask for references or a moodboard. It routes to a format-specific playbook (web pages in references/website.md, single-frame graphics and slides in references/graphic.md), finds references with taste-search (or uses the user's own), builds a moodboard, extracts real colours and typography from separate references, designs and builds the piece, and checks the rendered result. Not for recreating or matching an existing site (use brand-adherence for that); when the user only wants references, taste-search alone is enough.
---

# Taste Director

Do every step, in order. Every step is required: a design built without references, a moodboard, extracted colours or a final visual check is not done.

Work in the project folder: every file path below is relative to it.

## What you need

The Taste Engine MCP (`search`, `get_search_result`, `get_deck_slides`, `extract_website`, `extract_brand_asset`, `get_extraction`, `get_skill` — including `taste-search`), plus optionally a browser or screenshot tool (for visual checks) and Python + Pillow (for `scripts/find_images.py` and slicing/sampling images). None of those local tools are hard requirements: where one is missing or scripts cannot be run, use the fallback the playbook gives, or skip only that part and say so when you deliver.

**Sessions.** Run your first Taste Engine call alone so it returns a `session_id`, then pass that `session_id` into every later call of the task that accepts one — do not fire two initial searches in parallel before you have a `session_id`, or the run splits into two sessions.

## 1. Read the request and pick the playbook

- **Fill the gaps yourself.** Infer missing context about the client and note the assumptions that matter. Don't settle on a look before you have seen references.
- **The request wins.** Carry every explicit requirement and prohibition through to the build. Where the request and a reference disagree, follow the request.
- **The client's own material is their identity, not a reference.** A logo, a brand book, their photos or their current site are used as given. If it fixes their colours or their fonts, those are the palette or the fonts, and you skip extracting that part. References decide only what that material leaves open.
- **Supplied references replace the search.** If the user gave you references (image files, screenshots, links, or a folder of them), use exactly those: open every one (take a screenshot of each link) and keep them all. Search only for a source they cannot fill. If the user said which reference is for what, follow that and skip comparing three directions.

Now read **one** playbook below and follow it completely. If the skill is installed locally, the file is next to this `SKILL.md`; if you read the skill through the Taste Engine MCP, fetch it with `get_skill(name="taste-director", path="<path>")`:

- **Web page** (website, homepage, landing page, shop, portfolio, marketing page): read **`references/website.md`**.
- **Single-frame graphic or slide** (poster, flyer, slide, cover, social post, invitation, card — any fixed-size canvas with no scroll): read **`references/graphic.md`**.

## How extractions run (shared)

Both playbooks extract real colour and typography values with the Taste Engine rather than guessing by eye:

- Call `extract_website(url, sections=[...])` with a website's page URL, or `extract_brand_asset(url)` with a graphic search result's `image_url` or an individual slide's `image_url` / `cover_url` / `best_slide_url` (it must be a single direct HTTPS image file — never a webpage or a deck's `overview_url` contact sheet). Both return an extraction `id`.
- Poll and read with `get_extraction(extraction_id)` — check only the ids that are not finished yet, between other work and not in a loop, until `status` is `"completed"`. Once `"completed"`, the same response returns `result` and `artifacts`.
- An extraction has failed if it errors, is refused, has `status: "failed"`, is still running when the rest of the planning step is done, or returns something that is not the reference you chose (an error page, a cookie wall). Then use the fallback the playbook gives.
