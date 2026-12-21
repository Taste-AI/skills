# Taste Director: an existing page

Read this with the playbook when the user has a page (its URL, its HTML or screenshots of it) and asks to redesign, refresh, improve, fix or polish it. It decides how much to change and what to keep; the playbook does the rest.

## First: is it slop?

For every one of those requests, call the slop judge once on the current page, before the search:

`curl -s -X POST https://api.tastelabs.com/v2/judge/slop -H "X-API-Key: $TASTE_API_KEY" -H "Content-Type: application/json" -d '{"url": "<page URL>"}'`

It is free and takes 10 to 40 seconds. It returns `report.reads` (`generated`, `unsure` or `human`) and `report.machine`, the share of known AI-made pages that look at least as human as this one: higher is more machine-made. The judge is a good proxy, but it makes mistakes: look at the page yourself too, and when your eye clearly disagrees, go with your eye and say why. When the call can't run (no key, no public URL) or fails, judge by eye. Record the read and your call in `research/decisions.json`.

- **Slop** (`machine` 0.15 or more, or plainly machine-made to your eye): change it drastically. Rebuild the look from website references, as the playbook does for a new page, and keep only the name, the logo, the client's photos and its real content. The background changes too: take a deliberate ground colour from the references, never the current page's.
- **Not slop:** improve it lightly. Keep the brand (logo, colours, typeface, photos, tone) and what works, and fix what is weak, with references searched for those parts.

## Keep the client's content

Keep the page's real content and facts: names, products, prices, numbers, dates, contact details, and the links and forms that work. Merge or cut repetition and filler, but invent no stats, prices, timelines, reviews or features. Suggest the changes that are the owner's to make when you deliver.

## Search and look

- Search as `taste-search` says, reading the client's business from its page.
- The client's large photos (a hero, a full-width band, project or product shots) stay large: build the page around them.
- When the request covers several pages or a flow (booking, signup, checkout), first search `media_type="webapp_flow"` for each flow, as step 2 of `references/webapp.md` does.

## When you deliver

Add to the note: the slop read, your call and why, what you kept and what you cut.
