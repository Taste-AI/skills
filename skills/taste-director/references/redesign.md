# Taste Director: redesign of an existing page

Read this together with the playbook when the user has a page and wants it redesigned: they gave its URL, its HTML or screenshots of it. A redesign gives the page a new look and keeps what it says and does. Follow the playbook as usual, with the additions below.

When the user asks only for a polish or a refresh of a page that has a look of its own, the current page is the layout source and its colours and type are the identity: skip the search and fix what the check and "Avoid AI tells" find. Everything else here still applies.

## Before the search: list what the page has

- Save full-page screenshots of the current page at 1440 and 390 px wide in `research/before/`. With only a URL, the client extraction from step 1 of `SKILL.md` already returns the captured page in its `artifacts` (`html`, `full_page_screenshot`): use those, or take the screenshots with a browser as the playbook does for a layout source.
- Write the keep list, `research/keep.json`, from the page's HTML and screenshots: everything a visitor can read or use, in page order, one entry per item with an `id`, its `kind` and its `section`:
  - each section and its heading;
  - the copy, word for word: headlines, paragraphs, labels, button text;
  - the facts: names, prices, dates, opening hours, addresses, phone numbers, emails, menu items, products, people, reviews;
  - what a visitor can use: navigation links and where they go, buttons, forms and their fields, search, filters, booking, maps, video, social links;
  - the client's own images: their products, dishes, rooms, work, team or premises, and the logo.
- Mark each item `keep`, or `cut` with the reason when it is broken, empty or out of date (a dead link, a placeholder, an offer that has ended). Take items from the page itself: an extraction's summary of the sections can include copy the page doesn't have.
- Write down the old look in `research/decisions.json` as `old_look`: its ground colour, its type, its main visual and the pattern of its opening screen. The logo, the brand colours, the brand fonts and the client's photos are identity (step 1 of `SKILL.md`) and stay; the rest is the old look.

## Move away from the old look

- The new page differs from the old look in its ground colour, its type, its main visual and the pattern of its opening screen, except where the identity fixes one of them. In "Three sources", cross out layout candidates whose opening screen has the same pattern as the current page.
- Take what the page includes from the keep list, and its sections, their order and the opening screen from the layout source. Don't rebuild the old page section by section in new colours.
- When the user is in the conversation, show them the direction before you build: the before screenshot, the moodboard with the chosen sources and the next candidate on each list. Ask them to approve or swap a source (a swap counts as a supplied reference for that role), and wait. When nobody can answer, carry on and list the next candidates when you deliver.

## Take the content from the keep list

- Wherever the playbook says the content comes from the request, it comes from the keep list, plus anything the request adds.
- Never change a fact, and add no proof the page doesn't have: no new numbers, reviews, client logos, awards or features.
- Put every item on the page, but not all in the same space. Give the opening screen what the layout source gives it (often the name, one main action and one idea), and put secondary items in the compact forms the source already uses: a list, a table, a row of links, a toggle, the footer. Copy can be shortened to fit a section when every fact in it stays.
- Photos of the client's own things (products, dishes, rooms, projects, team, premises) come from the client: the current page first, then the pages of their site it links to. A stock photo never stands in for one of them; where you have no photo of the client's thing, design that spot without one. Image search (step 7 of the playbook) is for backdrops and textures only.
- Don't rename the business or a product, change a price or an offer, remove a page from the navigation, drop a form or reword legal text unless the request asks for it. Suggest those changes when you deliver.
- When you fit the content to the layout source, give every `keep` item a section, and record it in `research/decisions.json` as `keep_map` (item id to section). A layout source with no place for a group of items (a whole menu, a timeline, a price table) fails "Its content is not like the client's": take the next one on the layout list.

## In the check: confirm each item survived

After the playbook's check, go through `research/keep.json` on the built page, item by item, and mark each one:

- `kept`: it is on the page, with the same facts;
- `works`: a link goes where it went, a form has the same fields, a control responds;
- `dropped` or `changed`: fix it in the correction pass.

Then list what the new page says that is on neither the keep list nor the request (a claim, a number, a section) and remove it. Put the before and after screenshots side by side at both widths: the after should read as the same business with a new look, not the old page recoloured.

## When you deliver

Add to the note: how many items the page kept out of the total, what you cut and why, the changes you suggest that are the owner's to make, and what you could not test (a form with nowhere to submit, a booking widget).
