---
name: taste-search
description: >-
  Find great design references in the Taste Engine: tasteful websites and graphic design for inspiration or building websites, posters, flyers, slides, covers or other visual pieces. Read it before the first `search` call, whenever the user wants references or inspiration, or wants something designed or built with the Taste Engine connected. It covers what each media type returns, how to write website and graphic queries, searching from an existing reference across media, and the website search options. It only finds references: designing and building from them is the taste-director skill.
---

# Taste Search

Work in the project folder: every file path below is relative to it.

Use the Taste Engine `search` tool. It searches a hand-picked library of great design and tasteful references, and it returns different things for different media.

## What you can search and what comes back

Pass `media_type` when you know which shelf you want (`"website"` or `"graphic_asset"`): that skips routing and keeps every result in that medium. Omit `media_type` to let the engine choose from your words, or to search across both shelves at once when starting from a reference or image. Each card carries its `media_type`.

- **`website`:** pages of well-designed sites. One result is one page, so a site's homepage and its inner pages come back as separate results. Each card carries its `id` (the page URL), `url`, `brand_name`, `identity_paragraph`, `tags`, `palette`, `typography`, and `screenshot_url` (a preview of the first screen). Use websites for layout, navigation and how a page is paced. To inspect the whole page or extract exact colours and typography, run `extract_website(url)` and read it with `get_extraction`.
- **`graphic_asset`:** graphic design as images — posters, book and album covers, flyers, lettering, patterns, illustrations, editorial layouts, labels and logos (no photos, sites or app screens). Each card carries its `id` (`sha256:…`), `image_url` (736 px copy), `width`, `height`, and `source_url` (where the original lives — credit it). The response also attaches inline 384 px previews (up to 12 per call); if more results came back, call `get_search_result(search_id, previews_from=<n>)` for free to see the next batch. Use graphic pieces for colour, typography and lettering, texture and motif — and for layout too when designing a poster, flyer, slide, cover or social graphic.

A design taken from only one reference looks like something that already exists. Match your media type to what you are making — websites and graphic pieces for web pages, graphic pieces for posters, flyers, covers and slides — and cross-search the other medium when you want fresh palette, typography or compositional contrast (unless the user already supplied all the references).

## How to write a query

- **Never narrow the search more than the user did.** The first query says what the user asked for and nothing else: rewrite only to make it clear. "A homepage for a high-end restaurant" becomes `query: "high-end restaurant"`, not `"quiet, dark fine dining restaurant"`; "an architecture practice" becomes `"architecture practice"`, not `"architecture studio portfolio"`. Every word you add decides something the references were supposed to decide.
- **Keep it short:** a general theme, or one specific feature. One idea per query.
- **Use the user's words** for a style, a movement or a technique they named.
- **Look before you ask again.** Inspect every kept result, then base the next query on something visible in one of them, not on the business category. For websites, describe how a page is organised (how the screen is divided, how dense it is, how type and image share the space), not a one-off trick: `"narrow label column beside a wide list"`, not `"giant initials in the corners"`. A trick finds the one site that owns it. For graphic pieces, a motif or a way of setting type is fine.
- **Don't assume a category has a mood.** If a result seems unrelated to the project or off-brand, try to use it anyway: say one concrete way it could work before deciding whether to keep it.

## Website search options

Website searches take options under `website`. Use them like this:

- **`depth: "deep"` on your first word-based website query, once.** A model looks at every screenshot before ranking, and each card comes back with a `match` and a `reason`. It takes up to a minute. Later queries stay on the default depth (`depth: "deep"` requires words and does not apply to `result_id`-only queries).
- **`discovery: true` on every website query.** The response then has one more site in a separate `discovery` field, outside the ranking. Inspect it like any other result.
- **`filters.page_type` on every website query when you are building a web page:** the type of page you are building (`homepage` for a home page; the others are `landing_page`, `about`, `pricing`, `product`, `portfolio`, `services`, `team`, `blog`, `case_study`, `features`, `collections`, `solutions`, `customer_stories`, `careers`). For a business or brand "landing page" brief, `homepage` (or mixing `homepage` and `landing_page`) often surfaces stronger full-page references than locking strictly to `landing_page`. A result that turns out to be another kind of page is not a layout source. Skip `page_type` when building a poster, flyer, slide or other non-web graphic.
- **`filters.layout` on follow-up queries:** `grid_based_strict`, `asymmetric_broken_grid`, `generous_whitespace`, `dense_packed`, `centered_symmetric`, `left_aligned_flush`, `card_based` or `overlapping_layered`. Unless the user specified a layout, pick a different value on each follow-up so the directions do not start from the same skeleton. If the user asked for a specific layout, keep that `filters.layout` on every query.
- **What the user stated as a requirement goes in a filter.** If they asked to stay in a sector, pass `filters.industry`; if they named a colour, `filters.hue`; if they named a kind of page, `filters.page_type`; if they asked for a layout, `filters.layout`. Don't pass an `industry` or `hue` filter for something you only assume.
- **If a filtered search returns fewer than three results,** drop a `layout` filter that you chose and search again. Never drop a filter — including `layout` — that carries the user's own requirement.

Example follow-up: `search(query="narrow label column beside a wide list", media_type="website", website={"discovery": true, "filters": {"page_type": "homepage", "layout": "asymmetric_broken_grid"}})`.

The response's `query_tags` show how the engine read your words (industry, page type, hue, aesthetic, style). They do not narrow anything. If it read a colour or a sector you did not mean, reword the query.

## Graphic asset search

Graphic searches take no medium-specific options (`website` options do not apply; general search options such as `top_k`, `result_id` and `image_b64` still apply).

- **Don't decide the look in the query.** Name a kind of piece, a subject or a form (such as `"exhibition poster"`, `"book cover"`, `"editorial lettering"`), and leave out colours, paper and print technique unless the user asked for them: take the colours and type that come back.
- **Inspect the previews** before running another query, and use follow-ups to explore a motif, type treatment or visual feel you saw. If your client does not display inline preview images, download each result's `image_url` to `research/refs/` and open it.

## Search from a reference and across media

You can search from the look of a previous search result or your own image, within the same medium or across media:

- **From a previous result:** pass any card's `id` (a website's page URL or a graphic asset's `sha256:…`) as `result_id`. It keeps the visual look and drops the subject — a coffee roaster's site can bring back an architectural site or a poster with the same type and palette.
- **From your own image:** pass a base64-encoded image as `image_b64` (not combined with `result_id`).
- **Steer with words:** add an optional `query` alongside `result_id` or `image_b64` to pull that look toward a subject or piece kind (for example, `result_id=<website_url>, media_type="graphic_asset", query="poster"`).
- **Cross-media retrieval:** you can move in any direction — start from a website `result_id` with `media_type="graphic_asset"` to find graphic pieces that pair with its look, start from a graphic `result_id` with `media_type="website"` to find sites that share a poster's feel, or omit `media_type` with a `result_id` or `image_b64` to get both websites and graphic assets back together, best fit first.

## Session and pacing

- **Start with one search call alone.** Do not run two initial searches in parallel: the first call mints the task's `session_id`, which every later Taste Engine call must pass so one run stays in one session.
- **Work sequentially:** open and inspect the returned screenshots or previews before writing your next query, and keep searching until you have enough distinct, useful references for the request.

## What to do with the references

**If the user only wanted references,** make `references.html`: every kept reference uncropped, with its link (for graphic pieces the `source_url`), grouped by what it is useful for, and under each one a sentence naming the specific, visible thing worth taking from it. List the queries you ran. Save the images in `research/refs/`. Deliver that and stop.

**If something is to be designed or built from them,** save the kept images in `research/refs/`.
