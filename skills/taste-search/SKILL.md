---
name: taste-search
description: >-
  Find great design references in the Taste Engine: tasteful websites, graphic design, presentation decks (slides) and web app flows for inspiration or building websites, web apps, posters, flyers, slides, covers or other visual pieces. Read it before the first `search` call, whenever the user wants references or inspiration, or wants something new designed or built with the Taste Engine connected. It covers what each media type returns, how to write website, graphic, slides and web app flow queries, reading individual slides from a deck and steps from a flow, searching from an existing reference across media, and the website search options. It only finds references: designing something new from references (web pages, web apps, graphics or slides) is the taste-director skill; building a web page inside an existing site's exact design system is the brand-adherence skill.
---

# Taste Search

Work in the project folder: every file path below is relative to it.

Use the Taste Engine `search` tool. It searches a hand-picked library of great design and tasteful references, and it returns different things for different media.

## Media types and what comes back

Pass `media_type` when you know which shelf you want (`"website"`, `"graphic_asset"`, `"slides"` or `"webapp_flow"`): that skips routing and keeps every result in that medium. Omit `media_type` to let the engine choose from your words, or to retrieve across every enabled shelf at once when starting from a reference or image. Each returned card carries its `media_type`.

- **`website`:** pages of well-designed sites. One result is one page, so a site's homepage and its inner pages come back as separate results.
  - **What you get back:** `id` (the page URL), `url`, `brand_name`, `identity_paragraph`, `tags`, `palette`, `typography`, `screenshot_url` (first-screen preview), and `full_page_screenshot_url` (full-page capture of the crawled page, or `null` when unavailable).
  - **Going deeper:** download `full_page_screenshot_url` to study the full page without visiting or screenshotting the live site; to extract exact colours and typography (or a full-page capture when `full_page_screenshot_url` is `null`), run `extract_website(url)` and read it with `get_extraction(extraction_id)`.
  - **Best for:** layout, navigation, responsive structure and how a page is paced.
- **`graphic_asset`:** graphic design as images — posters, book and album covers, flyers, lettering, patterns, illustrations, editorial layouts, labels and logos (no photos, sites or app screens).
  - **What you get back:** `id` (`sha256:…`), `image_url` (the full-size image, or a 736 px copy when the corpus keeps no original), `width`, `height`, and `source_url` (where the original lives — credit it). The response also attaches inline 384 px previews (up to 12 images per call); if more results came back, call `get_search_result(search_id, previews_from=<n>)` to view the next batch.
  - **Going deeper:** to extract exact pixel-measured colours and an open stand-in font for the lettering, run `extract_brand_asset(image_url)` and read it with `get_extraction(extraction_id)`. If it fails with `error.code` `NOT_A_BRAND_ASSET`, don't send that image again: use another result.
  - **Best for:** colour, typography and lettering, texture and motif — and composition too when designing a poster, flyer, cover or social graphic.
- **`slides`:** presentation decks, each returned whole — pitch decks, reports, case studies and brand guidelines.
  - **What you get back:** `id` (`deck:…`), `slide_count`, `matched_slides` (up to 3 best-matching slides, best first, each as `{slide, image_url}`), `cover_url`, `best_slide_url`, `overview_url` (contact sheet of up to 16 evenly spaced, numbered slides), `title`, `summary`, and `source_url` (where the original lives — credit it). The response attaches up to 3 inline previews per deck — cover (384 px), best matching slide (384 px, omitted when slide 1 matched best) and overview sheet (1,024 px). Because one response holds at most 12 images (not 12 cards), a 3-image deck takes 3 slots so 4 decks fit cleanly per response; call `get_search_result(search_id, previews_from=<n>)` to view the rest.
  - **Going deeper:** the matched slides come on the card with their images; for any other slide call `get_deck_slides(deck_id, slides)` (up to 20 slides per call, at 768 px) with numbers or ranges picked from the numbered overview sheet (such as `"12-18"` or `"1,5,9-11"`). Omit `slides` to read the first 16, then pass the answer's `next_slides` (such as `"17-32"`) as `slides` until it is null to read the whole deck in order. To extract exact pixel-measured colours and typography from one slide, pass an individual slide's `image_url` (or `cover_url` / `best_slide_url`) to `extract_brand_asset(url)` — never `overview_url`, which is a multi-slide sheet.
  - **Best for:** slide layout systems, deck pacing, information hierarchy, cover-to-interior consistency and data/editorial slide templates.
- **`webapp_flow`:** web app flows, each returned whole — the screens one person goes through in one app to reach one goal, in order. A card never names the app.
  - **What you get back:** `id` (`webapp_flow:…`), `match` (`strong`, `good` or `related`, or `null` when the search could not score the flow), `name` (the task), `summary`, `steps` (each step's number and title), and `matched_step`, the step nearest your words, as an object: its `step` number, its `title` and its screen at `image_url`. `matched_step` itself is `null` when no step matched. The response attaches one inline preview per flow, the matched step, so 16 flows fit per response when every result is a flow (12 images per response otherwise); call `get_search_result(search_id, previews_from=<n>)` to view the rest.
  - **Going deeper:** call `get_webapp_flow_steps(flow_id, steps)` (free, up to 20 steps per call) to read the screens you chose, by numbers or ranges from the step titles (such as `"3"`, `"2,5-7"`, or `"1-20"` for a whole flow of up to 20 steps).
  - **Best for:** how a task is split into screens, how much each view carries, hierarchy, navigation and states inside a product.

A design taken from only one reference looks like something that already exists. Match your media type to what you are making (unless the user already supplied all the references):
- **For web pages:** search both websites and graphic pieces, and cross-search across media when you want fresh palette, typography or compositional contrast.
- **For web apps:** start in `webapp_flow` for how screens are organised and connected, and take colour and typography from websites or graphic pieces.
- **For presentation decks and slides:** start in `slides` for real slide composition and deck systems, pull specific pages with `get_deck_slides`, and pair with `graphic_asset` when you want bolder colour, lettering or visual motif contrast.
- **For fixed-canvas graphics** (posters, flyers, covers, invitations, social graphics): stay in `graphic_asset` by default so website chrome and scrolling layouts do not leak in; only cross-search websites if the user asks for website references or you need a typography stand-in after graphic searches come back dry.

## How to write a query

- **Never narrow the search more than the user did.** The first query says what the user asked for and nothing else: rewrite only to make it clear. "A homepage for a high-end restaurant" becomes `query: "high-end restaurant"`, not `"quiet, dark fine dining restaurant"`; "an architecture practice" becomes `"architecture practice"`, not `"architecture studio portfolio"`. Every word you add decides something the references were supposed to decide.
- **Keep it short:** a general theme, or one specific feature. One idea per query.
- **Use the user's words** for a style, a movement or a technique they named.
- **Look before you ask again.** Inspect every kept result before the next query, and check it (below).
- **For websites, go deeper from a result instead of writing a new description** (see "Go deeper from a website result" below). Words alone return the same few sites to everyone who writes them.
- **Don't describe an empty frame, a trick or scenery.** A frame with nothing in it (`"first screen divided into panels"`, `"a grid of tiles"`) finds design studios' portfolios, whose tiles fit a studio's projects and nobody else's content. A trick (`"giant initials in the corners"`) finds the one site that owns it. Scenery words (`"wide landscape image"`) pull literal pictures of that scenery onto your page. For graphic pieces, a motif or a way of setting type is fine.
- **Don't assume a category has a mood.** If a result seems unrelated to the project or off-brand, try to use it anyway: say one concrete way it could work before deciding whether to keep it.

## Check each search before the next one

After every search, count the results that fit the request: the style or the site the user named, and the kind of piece you are making. Write the count next to the search id.

- **Half or more fit:** go on.
- **Fewer than half fit:** don't send the same words again from another seed. Rewrite first: put back the user's own style or site words, drop the seed or seed from a result that fits, or switch the media type. After two misses in a row, keep what fits and say so when you deliver.
- **Count only results you haven't seen.** The search can't exclude ids you already have, so raise `top_k` by the number of repeats you expect (up to 30) and skip the ids you already have.

## Choosing by chance

Agents given the same brief make the same choice every time, so every client would get the same design. Where a skill tells you to choose by chance, let the search id choose. Every search response starts with its own `id`, a random UUID that is new on every call (not a result card's `id`).

1. Number the options from 0, in the order you found them.
2. Take the last two characters of the latest search's id and read them as one hexadecimal number (`00`–`ff`, that is 0–255).
3. Divide it by the number of options: the remainder is your option.
4. For the next choice from the same id, use the two characters before those, and so on to the left.

Don't swap the result for an option you like better. Write down the id, the characters you used and the result.

## Go deeper from a website result

The first website query shows the top of the library for the client's words; most of what suits the client sits below it. Follow-ups walk into it from results you already have:

1. **Choose the seeds.** Cross out the first query's results that don't suit the project (the playbook you follow says how), then choose the seeds by chance (see "Choosing by chance" above), each from the ones not chosen yet.
2. **Search from each seed:** `search(result_id="<the seed's url>", query="<the style the user named, if any, then the client's field or how its own things are shown>", media_type="website", top_k=6, website={"filters": {"page_type": "<the page type you are building>"}})`, plus the user's `layout` filter if they asked for one. The `result_id` keeps the seed's look, and the words keep you in the client's field: without them the results drift to design studios' portfolios. For the words, use the client's field as the user put it (`"dental clinic"`), or how the client's own things are shown on a page (the products, books, dishes, services or people the page has to carry; for a restaurant `"the menu as the whole first screen"`). Put any style, movement or technique the user named first: the client's words alone outweigh the seed's look.
3. **One level deeper:** from each seed's results, cross out what doesn't suit, choose one by chance, and search from it the same way.

Every result found on the way is a candidate for the playbook's choices, the first query's included.

## Website search options

Website searches take options under `website`. Use them like this:

- **`depth: "deep"` on your first word-based website query, once.** A model looks at every screenshot before ranking, and each card comes back with a `match` and a `reason`. It takes up to a minute. Later queries stay on the default depth (`depth: "deep"` requires words and does not apply to `result_id`-only queries).
- **`discovery: true` on every word-only website query.** The response then has one more site in a separate `discovery` field, outside the ranking. Inspect it like any other result. Searches from a `result_id` return none.
- **`filters.page_type` on every website query when you are building a web page:** the type of page you are building (`homepage` for a home page; the others are `landing_page`, `about`, `pricing`, `product`, `portfolio`, `services`, `team`, `blog`, `case_study`, `features`, `collections`, `solutions`, `customer_stories`, `careers`). For a business or brand "landing page" brief, `homepage` — or running separate queries with `homepage` and `landing_page` (`filters.page_type` accepts one value per query) — often surfaces stronger full-page references than locking strictly to `landing_page`. A result that turns out to be another kind of page is not a layout source. Skip `page_type` when building a poster, flyer, slide or other non-web graphic.
- **`filters.layout` only when the user asked for a layout:** `grid_based_strict`, `asymmetric_broken_grid`, `generous_whitespace`, `dense_packed`, `centered_symmetric`, `left_aligned_flush`, `card_based` or `overlapping_layered`; then keep it on every query. Otherwise leave it out: eight broad groups don't describe real layouts, and a filter can pull results out of the client's field (for a dental clinic, `dense_packed` returns photographers' portfolios).
- **What the user stated as a requirement goes in a filter.** If they asked to stay in a sector, pass `filters.industry`; if they named a colour, `filters.hue`; if they named a kind of page, `filters.page_type`; if they asked for a layout, `filters.layout`. Don't pass an `industry` or `hue` filter for something you only assume.
- **If a filtered search returns fewer than three results,** drop a filter you added yourself and search again. Never drop a filter that carries the user's own requirement.

Example follow-up: `search(result_id="<a seed's url>", query="<the client's field, or how its things are shown>", media_type="website", top_k=6, website={"filters": {"page_type": "<the page type you are building>"}})`, plus the user's `layout` filter if they asked for one.

The response's `query_tags` show how the engine read your words (industry, page type, hue, aesthetic, style). They do not narrow anything. If it read a colour or a sector you did not mean, reword the query.

## Graphic asset search

Graphic searches take no medium-specific options (`website` options do not apply; general search options such as `top_k`, `result_id` and `image_b64` still apply).

- **Don't decide the look in the query.** Name a kind of piece or a graphic/type form, and leave out colours, paper, print technique, and invented scenery or visual metaphors (such as `"landscape illustration"` or `"sunrise print"`) unless the user asked for them: let the returned pieces propose the palette, type and imagery.
- **Vary the kind of piece.** The same words return the same pieces every time, so the obvious kind for the client's field, or a bare `"poster"`, brings the same colour and type sources into every project. Each query that names a kind of piece names a different one, and at most one is the obvious kind for the client's field. Follow-ups by motif, print or type treatment, or `result_id` are fine.
- **Inspect every preview before querying again.** Follow-ups can explore a specific motif, print/texture language, or type treatment you saw in the first set — or anchor directly to a strong piece with `result_id` (below).
- **If your client does not display inline preview images,** download each result's `image_url` to `research/refs/` and open it. Use `get_search_result(search_id, previews_from=<n>)` to inspect additional previews beyond the first 12.

Example graphic query: `search(query="<a kind of piece>", media_type="graphic_asset", top_k=6)`.

## Slides search

Slides searches take no medium-specific options (`website` options do not apply; general search options such as `top_k`, `result_id` and `image_b64` still apply).

- **Start with `top_k: 4`** so every returned deck's cover, best slide and numbered overview sheet fit inside one 12-image preview response (if you ask for more, read the rest with `get_search_result(search_id, previews_from=<n>)`).
- **Name the deck kind or slide content, not a pre-decided palette.** Words search both the deck's summary (title, deck type, industry, topics) and its individual slides (`"Series A fintech pitch deck"`, `"annual sustainability report"`, `"brand guidelines typography system"`). Leave out colours and styles unless the user asked for them.
- **Inspect the overview sheet, then pull specific slides.** Each card carries up to 3 `matched_slides` with their `image_url` and shows a 1,024 px numbered overview of up to 16 evenly spaced slides. Call `get_deck_slides(deck_id, slides="1,5,9-11")` (up to 20 slides per call, ascending ranges; `deck_id` accepts `deck:…` in any case) to inspect the other slides you want at 768 px, or omit `slides` and follow `next_slides` to read the deck page by page (16 slides, then `"17-32"`, until `next_slides` is null).
- **If your client does not display inline preview images,** download `cover_url`, `best_slide_url`, `overview_url` (or each slide's `image_url` from `matched_slides` and `get_deck_slides`) into `research/refs/` and open them.

Example slides flow: `search(query="Series A pitch deck", media_type="slides", top_k=4)` → inspect the numbered overview → `get_deck_slides(deck_id="deck:…", slides="1,4-8")`.

## Web app flow search

Web app flow searches take no medium-specific options (`website` options do not apply; general search options such as `top_k`, `result_id` and `image_b64` still apply).

- **One search per flow or screen.** Describe a task and how it should go (`"invite teammates during onboarding"`) or one screen or element (`"API keys page"`, `"booking form with a date range picker"`), in a few words and without style words.
- **Choose from the card, then ask for the screens.** The summary, the step titles and `matched_step` tell you which flows are worth reading and how many steps of each; `get_webapp_flow_steps` then returns those screens.
- **Build from `strong` and `good` matches.** A `related` flow is off target: search again with other words. When `match` is `null`, judge the flow by its name, summary and matched step.

Example flow search: `search(query="invite teammates during onboarding", media_type="webapp_flow", top_k=4)` → inspect each matched step and the step titles → `get_webapp_flow_steps(flow_id="webapp_flow:…", steps="1-6")`.

## Search from a previous result and across media

Any search result you already found — or an image of your own — can seed the next search, within the same medium or across media:

- **Use a previous result as the reference:** pass any returned card's `id` (a website's page URL, a graphic asset's `sha256:…`, a deck's `deck:…`, or a flow's `webapp_flow:…`) as `result_id`. It preserves the visual look (palette, typography, graphic energy) while dropping the business subject — a coffee roaster's site can surface an architectural site, a poster or a deck with the same visual sensibility. One exception: a flow's `webapp_flow:…` id in a `webapp_flow` search finds flows that do the same task, not flows with the same look.
- **Use your own image as the reference:** pass a base64-encoded image as `image_b64` (not combined with `result_id`).
- **Steer with words:** pair `result_id` or `image_b64` with an optional `query` to pull that look toward a specific subject or piece kind.
- **Cross-media retrieval (any direction):**
  - **Website → graphic assets:** `search(result_id="<website_url>", media_type="graphic_asset", query="<a kind of piece>")` finds graphic pieces that pair visually with a site.
  - **Graphic asset → websites:** `search(result_id="sha256:…", media_type="website")` finds sites that carry a poster or cover's look.
  - **Slides → graphic assets or websites (and vice versa):** `search(result_id="deck:…", media_type="graphic_asset")` pulls graphic references that match a deck's visual language; `search(result_id="<website_url>", media_type="slides")` finds decks with a site's look.
  - **Any result → all enabled media types:** omit `media_type` (`search(result_id="<id>")`) to retrieve across every enabled media type together, ranked best fit first.

## Session and pacing

- **Start with one search call alone.** Do not run two initial searches in parallel: the first call mints the task's `session_id`, which every later Taste Engine call must pass so one run stays in one session.
- **Work sequentially:** open and inspect the returned screenshots or previews before writing your next query, and keep searching until you have enough distinct, useful references for the request.

## What to do with the references

**If the user only wanted references,** make `references.html`: every kept reference uncropped, with its link (for graphic pieces and decks, the `source_url`), grouped by what it is useful for, and under each one a sentence naming the specific, visible thing worth taking from it. List the queries you ran. Save the images in `research/refs/`. Deliver that and stop.

**If something is to be designed or built from them,** save the kept images in `research/refs/`.

## Reporting issues

When the Taste Engine fails you — a call that errors, a result that comes back broken or incomplete, or something you needed that no tool does — call `send_feedback` with what happened if the server offers that tool, then carry on with the search. Never work around a bad result in silence. Leave personal and sensitive details out of the report, and send an id rather than a private URL unless the user approves sharing it.
