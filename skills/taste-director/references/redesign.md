# Taste Director: redesign of an existing page

Read this with the playbook when the user has a page and wants it redesigned, improved, fixed or polished: they gave its URL, its HTML or screenshots of it. Work as the playbook does for a new page: search website references and improve the page from them. This file adds what an existing page changes: how much of it to keep, and what counts as its brand.

## First: how much to keep

Before the search, when the page has a public URL and you have a Taste API key (`TASTE_API_KEY`), call the slop judge once on it:

`curl -s -X POST https://api.tastelabs.com/v2/judge/slop -H "X-API-Key: $TASTE_API_KEY" -H "Content-Type: application/json" -d '{"url": "<page URL>"}'`

It is free and takes 10 to 40 seconds. It returns `report.reads` (`generated`, `unsure` or `human`) and `report.machine`, the share of known AI-made pages that look as human as this one or more: higher is more machine-made. Use it only on the current page, never on your redesign. When it can't run (no key, no public URL) or fails, look at the page and judge it yourself. Record the read and the depth in `research/decisions.json`:

- `rebuild` (`machine` 0.15 or more): build it mostly from scratch. Keep the name, the logo, the real content and the client's photos; the brand's colours and type can go, and every look role comes from the references.
- `heavy` (`unsure`, or `generated` under 0.15): keep the `identity` below and rework the rest. How the old page uses even the brand colours (gradients, glows, tints) is not identity.
- `light` (`human`): someone thought it through. Keep the `identity`, the page's own style and the parts that work, and improve the rest. When the user asks only for a polish, the current page is the layout source: skip the search and fix what the check finds.

## The brand

Save screenshots of the current page at 1440 and 390 px wide in `research/before/` (the client extraction of step 1 in `SKILL.md` returns the captured page in its `artifacts`). Extract the page itself: `extract_website(<its URL>, sections=["colors", "typography", "brand_assets"])`, the step 1 extraction when the page is the homepage, and take the brand's colours, fonts, logo and assets from its values and files, not from the screenshots. Record `identity` in `research/decisions.json`:

- the logo;
- the brand colours (those in the logo and those that carry the page, not every neutral);
- the typeface when it is clearly the brand's (in the logo, or on every headline and unlike a default);
- the client's own photos (their products, dishes, premises, work, team) and their style;
- the page's concept and tone (what it says the business is and how it talks);
- any motif the brand repeats (a script tagline, a badge, a pattern, a drawing style).

When you can't tell, it is identity if a regular customer would miss it or sees it elsewhere too (sign, menu, packaging, social). The `identity` is the client identity of step 1: its colours and type fix those roles, and the references fill the rest (on a `rebuild`, all of them). In a redesign, take layout, colour and type from website references, not graphic pieces: you can skip the playbook's graphic searches.

## The content

Note in `research/keep.json` what the page says and what a visitor can do there: its facts (names, prices, products, dates, opening hours, contact details), its messages, and the links, forms and controls that work. Keep the real facts and messages, and decide what to merge, shorten or cut: repetition and filler can go. Where the playbook takes content from the request, take it from the page, plus anything the request adds. Don't invent facts, numbers, reviews or features, and don't rename the business or a product, change a price or drop a form unless the request asks for it: suggest such changes when you deliver.

## The look

- The client's large photos (a hero, a full-width band, project or product shots) stay large: build the page around them, and cross out layout candidates that would shrink them into thumbnails or cards.
- When the user is in the conversation, show them the before screenshot, the identity and the moodboard, and wait for their approval before you build. When nobody can answer, carry on.

## More than one page

When the request covers several pages or a flow (booking, ordering, signup, checkout, onboarding), you can redesign the structure too: the navigation, which pages exist and the steps of each flow. Before you choose the layout source, run a search with `media_type="webapp_flow"` for each flow the site has and one for its navigation, as step 2 of `references/webapp.md` does, read the steps around the moment you need with `get_webapp_flow_steps`, and record the old and the new structure in `research/decisions.json` as `structure`. Every link should still reach what it reached and each step still ask for what it asked, unless the request says otherwise.

## When you deliver

Add to the note: the slop read and the depth it set, what you kept and what you cut, the Taste Engine calls you made and what each one gave the page, and the changes you suggest that are the owner's to make.
