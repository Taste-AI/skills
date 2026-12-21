# Taste Director: redesign of an existing page

Read this together with the playbook when the user has a page and wants it redesigned: they gave its URL, its HTML or screenshots of it. A redesign keeps what the page says, what it does and the brand it shows, and changes everything else: the layout, the components and anything that isn't clearly the brand. Follow the playbook as usual, with the additions below.

## Before the search: list what the page has

- Save full-page screenshots of the current page at 1440 and 390 px wide in `research/before/`. With only a URL, the client extraction from step 1 of `SKILL.md` already returns the captured page in its `artifacts` (`html`, `full_page_screenshot`): use those, or take the screenshots with a browser as the playbook does for a layout source.
- Write the keep list, `research/keep.json`, from the page's HTML and screenshots: one entry for each thing a visitor can read or use, with an `id`, its `kind` and its `topic`. The topic is what the item is about (the offer, one product or module, prices, proof, questions, ways to get in touch), not the section it sat in. Add its `page` when the request covers several pages. Include:
  - each section and its heading;
  - the copy, word for word: headlines, paragraphs, labels, button text;
  - the facts: names, prices, dates, opening hours, addresses, phone numbers, emails, menu items, products, people, reviews;
  - what a visitor can use: navigation links and where they go, buttons, forms and their fields, search, filters, booking, maps, video, social links;
  - the client's own images: their products, dishes, rooms, work, team or premises, and the logo.
- Mark each item `keep`, or `cut` with the reason when it is broken, empty or out of date (a dead link, a placeholder, an offer that has ended). Take items from the page itself: an extraction's summary of the sections can include copy the page doesn't have.

## Sort the page into identity and look

Extract the current page itself: `extract_website(<its URL>, sections=["colors", "typography", "brand_assets"])`, the step 1 extraction when the page is the homepage. Take the brand's colours, fonts, logo and assets from its values and files, not from the screenshots. Then record two lists in `research/decisions.json`:

- `identity`, what stays: the logo; the brand colours (those in the logo and those that carry the page, not every neutral); the typeface when it is clearly the brand's (in the logo, or on every headline and unlike a default); the client's own photos (their products, dishes, premises, work, team) and their style; the page's concept and tone (what it says the business is and how it talks); any motif the brand repeats (a script tagline, a badge, a pattern, a drawing style).
- `old_look`, what changes: the layout and composition, the hierarchy, the spacing, the components (cards, bands, carousels), the secondary type, the neutral colours, the structure of the opening screen, and any stock or generic imagery.

When you can't tell, it is identity if a regular customer would miss it or sees it elsewhere too (sign, menu, packaging, social).

The `identity` list is the client identity of step 1 of `SKILL.md`. Its colours and type fix those roles, so the colour and type sources fill only the roles it leaves open. Put its imagery and motifs on the moodboard with the brand, and use them on the page. The search then goes to what changes: find the layout source and the components (navigation, menus, product grids, galleries, forms) in sites for the same kind of business.

## Decide how far to go

Check the before screenshots against "Avoid AI tells" in the playbook, and record `depth` in `research/decisions.json` with the tells you found:

- `heavy`, when the page is a template: the default opening screen, a gradient hero, grids of icon cards, the hero, features, testimonials and pricing sequence, stock photos. Keep only the `identity` items and the keep list. How the old page uses even the brand colours (gradients, glows, tints) is old look, and so is its structure. Search for the layout with the direction words and the audience's world (an operations board, an annual report, a timetable), not the product's category: sites in the same category share the same template. Cross out layout candidates whose page runs that sequence (a row of customer logos, a feature grid, testimonials, pricing cards, an FAQ). For a heavy page, a layout source only needs places for the client's kinds of content, not the same kind of business.
- `light`, when the page has a look of its own and a few tells: its style joins `identity`, you fix each tell, and the layout still comes from the layout source.
- `none`, when the user asks only for a polish or the page shows no tells: the current page is the layout source; skip the search and fix what the check finds.

## Write the creative direction

Before the search, write `direction` in `research/decisions.json`: three character words for what the business is, who it serves and what it sells, and one bold move that nothing else on the page competes with. A restaurant or an architect might be calm, formal, crafted; a hardware store or a developer tool bold, direct, practical. Never "modern", "clean" or "sleek". Look for the words in the audience's own world, in what they already read and trust (a trade catalogue, a menu card, a monograph, a terminal), not in other websites. Every search query and reference choice must fit the three words: cross out candidates that don't. When the current style doesn't fit them, change it, keeping only the `identity`.

## Change the look

- The client's large photos (a hero, a full-width band, project or product shots) stay large: build the page around them, and cross out layout candidates that would shrink them into thumbnails or cards.
- Take the sections, their order and the opening screen from the layout source, with the keep list as what the page carries. In "Three sources", cross out layout candidates whose opening screen has the same pattern as the current page. Don't rebuild the old page section by section.
- When the user is in the conversation, show them the before screenshot, the lists, the direction and the moodboard, and wait for their approval before you build. When nobody can answer, carry on.

## When the request covers more than one page

When the request covers several pages or a flow (booking, ordering, signup, checkout, onboarding), redesign the structure as well as the pages: the navigation, which pages exist and in what order, and the steps of each flow. Before you choose the layout source, run a search with `media_type="webapp_flow"` for each flow the site has and one for its navigation, as step 2 of `references/webapp.md` does, read the steps around the moment you need with `get_webapp_flow_steps`, and decide the structure from what you saw. Record the old and the new structure in `research/decisions.json` as `structure`, with the id of the flow each change comes from. Pages can merge or split, but every keep-list item still has a place, every link still reaches what it reached, and each step still asks for what it asked, unless the request says otherwise.

## Take the content from the keep list

- Wherever the playbook says the content comes from the request, it comes from the keep list, plus anything the request adds.
- Never change a fact, and add no proof the page doesn't have: no new numbers, reviews, client logos, awards or features.
- Put every item on the page, but not all in the same space. Give the opening screen what the layout source gives it (often the name, one main action and one idea), and put secondary items in the compact forms the source already uses: a list, a table, a row of links, a toggle, the footer. Copy can be shortened to fit a section when every fact in it stays.
- Keep the client's own photos, from the current page first, then the pages of their site it links to. Where the page has no photos, or only stock or generic ones, you may add or replace images with image search (step 7 of the playbook), but never as the client's own thing: a landscape is never one of the architect's houses, a stock plate never one of the restaurant's dishes. Where only the client's own photo would do and you have none, design that spot without one.
- Don't rename the business or a product, change a price or an offer, remove a page from the navigation, drop a form or reword legal text unless the request asks for it. Suggest those changes when you deliver.
- The old page's sections are not units. When you fit the content to the layout source, give each topic the kind of section from the source that suits it: topics can merge, split or shrink to one line, and their order comes from the source. Give every `keep` item a section, and record it in `research/decisions.json` as `keep_map` (item id to section). A layout source with no place for a group of items (a whole menu, a timeline, a price table) fails "Its content is not like the client's": take the next one on the layout list.

## In the check: confirm each item survived

After the playbook's check, go through `research/keep.json` on the built page, item by item, and mark each one:

- `kept`: it is on the page, with the same facts;
- `works`: a link goes where it went, a form has the same fields, a control responds;
- `dropped` or `changed`: fix it in the correction pass.

Then list what the new page says that is on neither the keep list nor the request (a claim, a number, a section) and remove it. Put the before and after screenshots side by side at both widths: every `identity` item should be there, and the layout should be new.

## When you deliver

Add to the note: how many items the page kept out of the total, what you cut and why, the Taste Engine calls you made and what each one gave the page, the changes you suggest that are the owner's to make, and what you could not test (a form with nowhere to submit, a booking widget).
