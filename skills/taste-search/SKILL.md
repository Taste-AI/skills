---
name: taste-search
description: >-
  Find design references in the Taste Engine: websites and graphic design from a curated corpus. Read it before the first `search` call, whenever the user wants references or inspiration, or wants something designed or built with the Taste Engine connected. It covers what can be searched, how to write a query, the website search options and how much to search. It only finds references: designing and building from them is the taste-director skill.
---

# Taste Search

Work in the project folder: every file path below is relative to it.

Use the Taste Engine `search` tool. It searches a curated corpus of good design, and it returns different things for different media.

## What you can search

Always pass `media_type`. Each type is its own shelf, good for different decisions.

- **`website`:** pages of well-designed sites. One result is one page, so a site's homepage and its inner pages come back as separate results. Each card has the page URL, a paragraph describing its identity, tags, a palette, typography, and a screenshot of the first screen. Use websites for layout, navigation and how a page is paced.
- **`graphic_asset`:** graphic design as images: posters, book and album covers, flyers, lettering, patterns, labels. Each card has an `image_url`, the image's size and a `source_url` (credit it). Use graphic pieces for colour, typography and lettering, texture and motif.
- **Other types.** The engine is adding media types. The `search` tool's own description lists the ones available now. Treat each new type the same way: pass its `media_type`, learn what its cards carry, and look at the results before you query again.

A design taken only from websites looks like a website that already exists. Search both websites and graphic pieces whenever the references are for something that will be built.

## How to write a query

- **Never narrow the search more than the user did.** The first query says what the user asked for and nothing else: rewrite only to make it clear. "A homepage for a high-end restaurant" becomes `query: "high-end restaurant"`, not `"quiet, dark fine dining restaurant"`; "an architecture practice" becomes `"architecture practice"`, not `"architecture studio portfolio"`. Every word you add decides something the references were supposed to decide.
- **Keep it short:** a general theme, or one specific feature. One idea per query.
- **Use the user's words** for a style, a movement or a technique they named.
- **Look before you ask again.** Inspect every kept result, then base the next query on something visible in one of them, not on the business category. For websites, describe how a page is organised (how the screen is divided, how dense it is, how type and image share the space), not a one-off trick: `"narrow label column beside a wide list"`, not `"giant initials in the corners"`. A trick finds the one site that owns it. For graphic pieces, a motif or a way of setting type is fine.
- **Don't decide the look in the query.** In graphic queries, name a kind of piece, a subject or a form, and leave out colours, paper and print technique unless the user asked for them: take the colours that come back.
- **Don't assume a category has a mood.** If a result seems unrelated to the project or off-brand, try to use it anyway: say one concrete way it could work before deciding whether to keep it.
- **More like one you found:** pass a card's `id` as `result_id`, or your own image as `image_b64`, to get designs with that look.

## Website search options

Website searches take options under `website`. Graphic searches have none. Use them like this:

- **`depth: "deep"` on your first website query, once.** A model looks at every screenshot before ranking, and each card comes back with a `match` and a `reason`. It takes up to a minute. Later queries stay on the default depth.
- **`discovery: true` on every website query.** The response then has one more site in a separate `discovery` field, outside the ranking. Inspect it like any other result.
- **`filters.page_type` on every website query when you are building a page:** the type of page you are building (`homepage` for a home page; the others are `landing_page`, `about`, `pricing`, `product`, `portfolio`, `services`, `team`, `blog`, `case_study`, `features`, `collections`, `solutions`, `customer_stories`, `careers`). A result that turns out to be another kind of page is not a layout source.
- **`filters.layout` on each follow-up query, a different value each time:** `grid_based_strict`, `asymmetric_broken_grid`, `generous_whitespace`, `dense_packed`, `centered_symmetric`, `left_aligned_flush`, `card_based` or `overlapping_layered`. Pick the patterns that would give this project structurally different pages, so the three directions do not start from the same skeleton.
- **What the user stated as a requirement goes in a filter.** If they asked to stay in a sector, pass `filters.industry`; if they named a colour, `filters.hue`; if they named a kind of page, `filters.page_type`. Don't pass an `industry` or `hue` filter for something you only assume.
- **If a filtered search returns fewer than three results,** drop the `layout` filter and search again. The `layout` filter is yours to drop. Never drop a filter that carries the user's own requirement.

Example follow-up: `search(query="narrow label column beside a wide list", media_type="website", top_k=3, website={"discovery": true, "filters": {"page_type": "homepage", "layout": "asymmetric_broken_grid"}})`.

The response's `query_tags` show how the engine read your words (industry, page type, hue, aesthetic, style). They do not narrow anything. If it read a colour or a sector you did not mean, reword the query.

## How much to search

- **Websites:** `top_k: 3`. When building, at least three queries in sequence: the first deep, the follow-ups each with a different `layout` filter. Open and inspect every screenshot before the next query, and base the follow-up's words on how one of the results is organised. You decide which results to keep.
- **Graphic pieces:** `top_k: 6`. When building, at least two queries. Inspect the previews.
- **When only finding references:** as many queries as the request needs, with the same rules.

## What to do with the references

**If the user only wanted references,** make `references.html`: every kept reference uncropped, with its link (for graphic pieces the `source_url`), grouped by what it is useful for, and under each one a sentence naming the specific, visible thing worth taking from it. List the queries you ran. Save the images in `research/refs/`. Deliver that and stop.

**If something is to be designed or built from them,** save the kept images in `research/refs/` and continue with the `taste-director` skill.
