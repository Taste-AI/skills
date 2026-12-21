# Taste Director: an existing page

Read this with the playbook when the user has a page (its URL, its code or HTML, screenshots of it, or a page in the project) and asks to redesign, refresh, improve, fix or polish it. It decides how much to change and what to keep. When the user names what to change (one section, a bug), change just that, and fix it as the improve steps below fix one target; the slop judge sets the scope only when the request leaves it open.

## First: is it slop?

When the request leaves the scope open, call the slop judge once on the current page, before the search. Send it only a public page; a private or preview URL needs the user's approval first.

`curl -fsS --max-time 60 -X POST https://api.tastelabs.com/v2/judge/slop -H "X-API-Key: $TASTE_API_KEY" -H "Content-Type: application/json" -d '{"url": "<page URL>"}'`

It is free and takes 10 to 40 seconds. It returns `report.reads` (`generated`, `unsure` or `human`) and `report.machine`, the share of known AI-made pages that look at least as human as this one: higher is more machine-made. The judge is a good proxy, but it makes mistakes: look at the page yourself too, and when your eye clearly disagrees, go with your eye and say why. When the call can't run (no key, no public URL) or fails (a 404 means the account doesn't have the judge), judge by eye. Record the read and your call in `research/decisions.json`.

- **Slop** (`machine` 0.15 or more, or plainly machine-made to your eye): change it drastically. Rebuild the look from website references, as the playbook does for a new page, and keep only the name, the logo, the client's photos and its real content. The colours and type of the page being rebuilt are not a fixed identity here, even when SKILL.md's step 1 extracted them from it or a saved brand was made from it; other brand material the user supplies (a logo file, a brand book, named colours) still is. The current ground is usually part of the slop look, so choose a calm, deliberate ground from the references that sits well with the product's own screenshots, not a loud colour picked only to be different.
- **Not slop:** improve it. The page is the base: follow "Improve a page that isn't slop" below instead of the playbook's reference flow.

## Keep the client's content

Keep the page's real content and facts: names, products, prices, numbers, dates, contact details, and the links and forms that work. Facts stay word for word, and new words only restate what the page says. Merge or cut repetition and filler, but invent no stats, prices, timelines, reviews or features. Suggest the changes that are the owner's to make when you deliver.

## Improve a page that isn't slop

1. **Read the page.** Screenshot it at 1440 and 390 px. Its colours, typefaces, logo, photos and corner shapes stay, and so do its sections and their order unless one is a target.
2. **List what holds it back** in `research/decisions.json` as `improve_targets`: at most six, the ones that matter most to a visitor deciding to get in touch or buy, each with the section, the problem and what a fix must achieve. Look for what the page fails to do for its kind of page (on a homepage: on the first screen, can a visitor tell what the company does, for whom, and the next step; is the proof where a buyer looks; do the sections follow a buyer's questions; is a section filler) and for what is broken or rough (placeholders, typos, a main action that is hard to find, cramped spacing, text that is hard to read, a section that fails on a phone). "Looks dated" is not a problem.
3. **Search one target at a time:** fix typos and other plain defects directly, and run a website search (`media_type="website"`, `top_k: 6`) for each target that needs a design answer, whose query names the client's kind of business and what the section has to do ("pricing table for accounting software"). When the page is public, also pass a small screenshot of that section (a JPEG at most 600 px wide) as `image_b64`. Open the results and keep, on purpose, the one that best solves the problem in a way that fits the page. Skip the playbook's moodboard, its layout, colour and type sources and its transformations: the page is the source.
4. **Fix each target fully,** the way its reference solves it: rewrite a vague headline, reorder sections, merge filler, add a section the page needs from content it already has, rebuild a section's layout. Sections that are not targets keep their look. Build and check as the playbook's build and check steps do, with the current page in place of the layout source and the moodboard, and with the client's own images; skip the checks that measure the page against a layout source or its transformations. Instead, compare old and new section by section: every target visibly fixed, the brand unchanged, every fact still there. Deliver without a moodboard.

## Search and look

- On a rebuild, search by the client's business, not its topic: read what it sells and to whom from its page.
- The client's large photos (a hero, a full-width band, project or product shots) stay large: build the page around them.
- When the request covers several pages or a flow (booking, signup, checkout), first search `media_type="webapp_flow"` for each flow, as step 2 of `references/webapp.md` does.

## When you deliver

Add to the note: the slop read, your call and why, what you kept and what you cut, and on an improvement, each target, what changed and which reference it came from.
