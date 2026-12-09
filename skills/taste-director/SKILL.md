---
name: taste-director
description: >-
  Design and build something new from Taste Engine references. Use whenever the user wants a website, a homepage, a landing page or another design made with the Taste Engine connected, even if they don't ask for references or a moodboard. It finds references with the taste-search skill (or uses the user's own), compares three directions on a moodboard, designs close to one layout source with three small, named transformations (mirror, stretch, round, smooth, translate, space out), takes exact colours and type from two other, separate sources that are made to work together, so the result is not a copy, then builds it and checks it. Not for recreating or matching an existing site (use brand-adherence for that); when the user only wants references, taste-search alone is enough.
---

# Taste Director

Do every step, in order. Every step is required: a page built without the moodboard, the extracted colours or the final check is not done.

Work in the project folder: every file path below is relative to it.

**What you need.** The Taste Engine MCP (`search`, `get_search_result`, `extract_website`, `extract_brand_asset`, `get_extraction`), a shell with Python and Pillow, and a browser or screenshot tool. Where one is missing, use the fallback the step gives, or skip only that part and say so when you deliver. Run your first Taste Engine call alone so it returns a `session_id`, then pass that `session_id` into every later call of the task that accepts one — do not fire two initial searches in parallel before you have a `session_id`, or the run splits into two sessions.

## 1. Read the request

- **Fill the gaps yourself.** Infer missing context about the client and note the assumptions that matter. Don't settle on a look before you have seen references.
- **The request wins.** Carry every explicit requirement and prohibition through to the build. Where the request and a reference disagree, follow the request.
- **The client's own material is their identity, not a reference.** A logo, a brand book, their photos or their current site are used as given. If it fixes their colours or their fonts, those are the palette or the fonts, and you skip that part of step 4. References decide only what that material leaves open.
- **Supplied references replace the search.** If the user gave you references (image files, screenshots, links, or a folder of them), use exactly those: open every one (take a screenshot of each link) and keep them all. Search only for a source they cannot fill: the layout, the colour and the type each come from a different reference. If the user said which reference is for what (the layout of one, the colours of another), follow that and skip the three directions.

## 2. Find the references

Read the `taste-search` skill and follow it, carrying the `session_id` from the first call into every later call:

- **Websites:** `top_k: 3`, at least three queries in sequence — start with the first website query alone (`depth: "deep"`), then run follow-ups each with a different `filters.layout` (unless the user required a specific layout). Open and inspect every screenshot before the next query.
- **Graphic pieces:** `top_k: 6`, at least two queries after the first website search. Anchor at least one to a kept website result via `result_id` with `media_type="graphic_asset"` (optionally steered with a flat piece kind such as `"poster"`), and keep the other broader or anchored to a different direction so the moodboard keeps distinct palettes and typefaces. Inspect the previews.

If the user supplied the references, skip this step, or search only for the source they left open.

## 3. Moodboard and three directions

Before any code, create `moodboard.html`. At the top, put all kept references side by side in a compact grid, uncropped, with source labels and links. Save every kept screenshot and graphic at a stable path in `research/refs/`.

Under the grid, form three visually distinct directions from the references (skip the three directions if the user already assigned which reference is for layout, colour and type). Compare their composition, typography, palette and imagery side by side. If the directions look alike, regroup the references along a different visible feature before choosing (or, if you searched, make another short query about it).

## 4. Three sources: layout, colour, type

The design comes from three decisions: layout, colour and type. **Each comes from a different reference: no reference gives more than one of the three.** Don't fall back on your own habits for any of them. Three separate sources still have to make one design: colour and type are chosen to work together, for reading and for the look (see "Put colour and type together" below).

Choose all three sources first, and start the colour and type extractions at once so they run while you study the layout. Then do the parts below in order, using each source exactly as its part describes. What they tell you to write down goes in `research/decisions.json`.

**How an extraction runs.** Call `extract_website(url, sections=[...])` with the website's page URL, or `extract_brand_asset(url)` with the graphic search result's `image_url` (it must be a direct HTTPS image file, not a webpage). Both return an extraction `id`. Poll and read with `get_extraction(extraction_id)` — check only the ids that are not finished yet, between other work and not in a loop, until `status` is `"completed"`. Once `"completed"`, the same response returns `result` and `artifacts`. An extraction has failed if it errors, is refused, has `status: "failed"`, is still running when the rest of step 4 is done, or returns something that is not the reference you chose (an error page, a cookie wall). Then use the fallback its part gives.

### Layout: one source, kept close

Commit to one direction and one reference for the layout: a website, or a graphic piece whose composition is strong enough to carry a page. Choose one that is good without its one trick: describe it leaving out the single idea people would remember it by (giant initials in the corners, a headline stepped like a staircase, the name running across a photo). If what is left is still a good layout, use it, and write the trick down: it must not come back on your page. If nothing is left, it is not a layout source: keep it for colour or type and choose another.

Open its image at full size and work from what you see, not from an extraction or a written description of it. If it shows text half hidden or elements overlapping, that is probably one frame of an animation: read the settled state.

**If the layout source is a website, get its whole page.** A search result shows only the opening screen.

- Take a full-page screenshot at 1440 px wide with your browser or screenshot tool, for example `npx playwright screenshot --full-page --viewport-size=1440,900 URL research/refs/layout-full.png`.
- With no such tool, or if the image shows an error page, a cookie wall, or blank or missing sections, take the engine's capture instead: `extract_website(url, sections=["colors"])`, then read `get_extraction(extraction_id)` and use `artifacts.full_page_screenshot.url` (or `artifacts.screenshot.url` when that is null).
- Cut the tall image into screen-height pieces and look at each one, for example with Pillow: `im.crop((0, y, im.width, y + 900))`.
- If neither gives a usable page, choose another layout website. If none works, go on with the opening screen alone and say so in `decisions.json`.

**Stay close to it.** The layout source is what you build: its composition and its look, in the colours and type of the other two sources, with three small, named transformations (see "Transform it" below). A page that moves far from its layout source falls back on your own habits and loses the source's taste. For now, write down the source and fit the client's content to it, and note the source's own background, text and accent colours: none of them may appear on your page.

1. **Its composition.** Write it down in terms you could measure:
   - **the pattern** of the opening screen, by name: one column, split screen, card grid, type as the whole screen, magazine (one lead item and smaller ones), or asymmetric;
   - **the division:** how many of twelve columns each part takes, or the split as a ratio (a third to two thirds, 40 to 60);
   - **the sizes:** what is largest, second and smallest, and roughly how many times larger the largest is than the smallest;
   - **the empty space:** about how much of the screen has nothing on it, and where;
   - **the path of the eye:** across the top and down the left side, or from top left to bottom right, or straight down the centre;
   - **the navigation:** where it sits and how its items are arranged;
   - **the pacing,** from the whole-page image: the kinds of section the page uses, in order, where it is dense and where it is open, and how it ends.

2. **Its look.** Write down how it looks apart from its colours and type, because your page keeps this too:
   - **how sections are told apart:** by space alone, by a change of background, by a rule, or not at all;
   - **lines and boxes:** whether it uses rules, borders, boxes or frames, and where (many good pages use few or none);
   - **corners:** square or rounded, and how round, for images, cards, buttons and fields;
   - **spacing:** the space between sections, between items and around text, measured against the screen height;
   - **images:** their sizes and crops, and whether they run to the edge;
   - **components:** how its buttons, links, lists, cards, footer and navigation look.

3. **Fit the client's content to it.** The content decides whether this source fits, and which of its kinds of section each item gets. List what the page has to carry (from the request), and give each item to the kind of section from the source's page that suits its length:
   - a few words: its largest, sparsest kind;
   - a short paragraph with an image: a kind that pairs text with an image;
   - long text: several sections with their own headings, never one wall;
   - a group of like things (dishes, projects, products, people): its repeating kind, with a small change from item to item.

   Each section has one job and one thing the visitor should notice first. If the client's content has no good place in this source's sections, choose another layout source now.

### Colour: a different source, with extracted values

Take the palette from a different source (often from another direction): a website or a graphic piece. It must be visibly different from the layout source's own colours. Extract its colours with the Taste Engine. Do not pick colours by eye and do not invent any.

- **A website:** `extract_website(url, sections=["colors"])`, read with `get_extraction(extraction_id)`.
- **A graphic piece:** `extract_brand_asset(url)` with its `image_url`, read with `get_extraction(extraction_id)`. Its `colors` are measured from the pixels.
- **If the extraction failed,** sample the reference image instead: solid areas at exact pixel coordinates, with Pillow: `python3 -c "from PIL import Image; im=Image.open('IMAGE').convert('RGB'); print(['#%02X%02X%02X' % im.getpixel(p) for p in [(X,Y),(X,Y)]])"`. Sample straight away, without calling the engine, a board of several pieces (it refuses those) and any image you have only as a file.

Use the extracted hex values unchanged. Where a subtle tint, muted label, hover state, focus ring or scrim behind text on a photo is needed, derive it from a palette colour with `rgba()` or `color-mix()` rather than inventing a new hex. Give each one the role it has in the source (background, text, accent, large colour areas) and keep the source's proportions, judged from its image: a colour that covers a third of a poster covers about a third of the page. The palette needs a text colour and a background with a contrast of at least 4.5:1; without such a pair, choose another colour source. Show the swatches with their roles and shares on the moodboard.

### Type: a third source

Take the typography from a website or a graphic piece that is neither the layout source nor the colour source, and not from your defaults. Choose the reference whose type is most distinctive.

- **A website:** `extract_website(url, sections=["typography"])`; `get_extraction(extraction_id)` returns the fonts with sizes, weights and line heights.
- **A graphic piece:** `extract_brand_asset(url)` with its `image_url`; `get_extraction(extraction_id)` names an open stand-in font for the lettering.

Use those fonts. If a font cannot be loaded, or the extraction fails, use the closest freely available font, chosen by looking at the reference, and record both names. From the reference's image, take how the letters are set: the case, weight and width, the tracking, and how tightly the lines are stacked. The sizes come from the layout source, and the line breaks from the client's words.

**Body text must stay easy to read.** If the source gives only a display face, as most posters do, keep it for headlines, and set paragraphs and labels in one plain text face: the one the source uses for its own small text, or the closest free font to it. Record the fonts and their settings.

### Put colour and type together

The palette and the fonts come from two different references, so check that they make one design before you build. On the moodboard, set a sample headline, a paragraph, a label and a button in the chosen fonts and settings, in the palette's colours on its backgrounds, at the sizes the page will use.

- **Reading.** Give each kind of text one palette colour on each background it sits on: paragraphs and labels at least 4.5:1, large headlines at least 3:1. Thin and light weights read fainter than their contrast says, so at small sizes use a heavier weight of the same font or the stronger text colour. Keep the accent for large type, buttons and marks unless it passes as text.
- **The look.** Put the samples next to the colour source and the type source and ask whether the letters and the colours belong to the same client. If they fight, first change which palette colour each kind of text gets and which weights you use. If they still fight, choose another type source, not your own default.

Record each pair (kind of text, font and weight, text colour, background, contrast) in `decisions.json`.

### Transform it: three small, named changes

Write the client's headline first. Then choose three transformations from this list and apply them to the layout source. They are small on purpose: a designer who knows the source should recognise it in your page, and should also see that it was changed.

- **Mirror:** flip an arrangement left to right. The image column moves to the other side, and the text moves with it. The navigation is not mirrored.
- **Stretch:** change one proportion by one step. A split of half and half becomes 60 to 40, an image of 3:2 becomes 2:1 or 4:5, a column six twelfths wide becomes eight. The order of sizes stays the same.
- **Round** *(or **Square off**)*: where the source's corners are square, give one kind of element (images, cards, buttons or fields) rounded corners between 6 and 24 px, or make the buttons pills, everywhere that kind appears. Where the source's corners are rounded, make one kind of element square instead.
- **Smooth:** soften the source's hard divisions. A rule between sections or columns becomes space or a change of background; a bordered box becomes an area without a border on a palette colour. Only where the source has rules or borders.
- **Translate:** move one element to another place on the same grid, by at least a quarter of the screen. The headline goes from the top of the opening screen to the bottom, the call to action from under the headline to beside it, the image from the side to across the top.
- **Space out** *(or **Tighten**)*: change the page's room by one step. Make the space between sections and between items about one and a half times larger (or put one item fewer in each row: four cards become three); or, on an already open page, tighten spacing by about a third (or put one item more in each row) without crowding.

At least two of the three change the opening screen. If fewer than three moves fit the source (for example, a centred, borderless, single-column page), you may apply `Stretch` or `Translate` to a second, different element. Apply each one consistently: a kind of element you rounded or squared off changes everywhere, and an arrangement you mirrored or stretched is mirrored or stretched wherever it comes back. Write each one down: which element, from what to what, and by how much.

**Nothing else changes.** Everything you did not transform stays as the layout source has it. Your page adds nothing the source does not have: no rules, borders, boxes or frames where it has none, no numbered labels such as "No. 01 —", no oversized numerals as decoration, no badges or stamps. These are habits, and they make every page look alike.

A transformation never breaks these: the navigation stays where a visitor expects it, the most important thing still has the most space, the way to act (reserve, buy, contact) is on the opening screen, and no text is cut off.

Then write down the opening screen as it will be after the transformations, the same way you wrote down the composition, with how it stacks at 390 px, and the list of sections below it with the kind of section each one uses. This is the plan you build, with the layout source's image open.

## 5. Details from the colour and type sources

The layout source gives the page its look; the colour and type sources give its colours and its letters. Besides those, you may take one or two details from the colour or type source that a web page carries naturally, such as a texture on a background, a motif used once, or the way a small label is set, and only where it fits the layout source's look. Never take a rule, border, box or frame the layout source does not use. Taking none is fine.

A reference's words never transfer: the copy is the client's.

Before coding, check that `research/decisions.json` holds all of this: the references (supplied, or the queries and the results), the three directions, the layout source with its link, local image, trick, own colours, its composition, its look and the content fitted to its sections, the colour source with its extraction id, hex values, roles and shares, the type source with its fonts and settings, the colour and type pairs, the headline, the three transformations (which element, from what to what, by how much), the planned opening screen and list of sections, and any detail from the colour or type source with where it is in the reference.

## 6. Build

Build what the request asks for. For a web page that is `index.html` and `style.css`, with `script.js` only if the page needs behaviour. Build with the layout source's image and the moodboard open, and follow these without exception:

- **Opening screen first.** Build the opening screen you planned: the layout source's composition and look with your three transformations, in the colours and type of the other two sources. Keep the layout source's proportions, its spacing and its scale of type against space.
- **Then the sections below and the footer,** from your list of sections. Follow the layout source's sections in its order, with its spacing and its way of telling sections apart, fitted to the client's content: leave out a kind of section the client has nothing for, and use its list or grid kind for a group of like things. Carry your transformations through. The footer follows the layout source's footer.
- **Only the palette,** in its roles and proportions: the extracted values (or the client's own colours), plus `rgba()` or `color-mix()` derivations where a tint, state or scrim is needed.
- **Only the chosen fonts,** set the way the type source sets them.
- **Any detail from the colour or type source appears on the page,** recognisably.
- **Grey blocks while you build; the images go in at step 7.** Wherever the page needs a photograph or an illustration, put a plain grey block at the size and crop the layout needs, with a note in the code of what it will show: mid grey `#BDBDBD`, or dark grey `#4D4D4D` where light text sits on it. The blocks are placeholders only: none is left in the finished page. Shapes and patterns that the layout source itself uses are not images: draw them in CSS or inline SVG, in palette colours. If the user supplied their own images, use those.
- **Realistic copy,** written for this client. Follow the scope of the request: one page if it asks for one page.

The common layouts are a centred headline with a button under it, text on one side and an image on the other, a row of three equal cards, image and text swapping sides down the page, and a main column with a sidebar. Use one only where the layout source's own page uses it. If you catch yourself building one from habit, stop and go back to the layout source.

## 7. Images, last

Add images only once the layout, palette and type are set, in this order:

1. **The user's own images:** use them as given.
2. **The user's or project's instructions:** follow them if they specify a source or tool.
3. **Otherwise, use `scripts/find_images.py`** (needs Python with Pillow; fetch it via `get_skill(name="taste-director", path="scripts/find_images.py")` and save it to `scripts/find_images.py` when reading through the MCP). Do not search in a browser or on stock sites.
   - Write `research/images/slots.json`: `[{"slot": "hero", "query": "potter hands clay wheel", "orientation": "wide", "kind": "photo"}, …]`. Use 2 to 4 concrete subject words (never style words like "moody" or "minimal"); `orientation` is `wide`, `tall`, `square` or `any`, `kind` is `photo` or `illustration`.
   - Run `python3 scripts/find_images.py search research/images/slots.json` to search Wikimedia Commons and Openverse and generate numbered contact sheets (`research/images/sheet-*.png`).
   - Open every sheet and pick cohesive, well-cropped candidates. For misses, re-run once with revised queries for only those slots (two searches at most); redesign any slot that still has nothing without a photo.
   - Apply with `python3 scripts/find_images.py pick hero=3 studio=1 …` to write `assets/<slot>.jpg` and `research/images/credits.json`, then replace each grey block.

**Treat an image only where it is part of the page's style.**

- **Keep client-subject images untreated:** products, garments, buildings, dishes, rooms, people, listings, galleries and cards are cropped and resized only (no duotone, tint, overlay, B&W, grain or blend mode). User-supplied images stay untreated unless asked.
- **Design backdrops may be treated** when the direction calls for it (hero/footer backdrops, textures behind type), using palette-derived CSS or `--duotone "#DARK,#LIGHT"` / `--grain 0.05` with `--treat hero,footer` (or a separate `pick` call so untreated slots stay untouched). When in doubt, leave it untreated.

## 8. Check once, with the images in

Take full-page screenshots of the built page at 1440 and 390 px wide (with your browser or screenshot tool; if you have none, `npx playwright screenshot --full-page --viewport-size=1440,900 file://$PWD/index.html shot-1440.png`, and again with `390,844`). Cut both into screen-height pieces, as you did with the layout source's page, and look at every piece: a tall screenshot seen whole is too small to read. Also measure what eyes miss (in the browser or a short Playwright/Python check): `document.documentElement.scrollWidth <= window.innerWidth` at both widths, the chosen fonts loaded in `document.fonts` rather than fallen back, body text at least 16 px and no label under 12 px, and exact WCAG contrast ratios for every colour pair in `decisions.json`.

- **Layout:** put your full page next to the layout source's, at the same width, and ask two questions. Both must pass.
  - **Is it built from the source?** The composition, proportions, spacing, way of telling sections apart, corners and components should be the source's, apart from your three transformations. Where the page drifted towards a standard layout, or has rules, borders, boxes, frames, numbered labels or decorative numerals the source does not have, change it back.
  - **Would a designer who knows the source say "this is that site with new words"?** Each transformation must be visible where you wrote it down, and the trick must be gone. If they would still say copied, take one transformation to the far end of its step, or add a fourth from the list.
- **Colour:** are the rendered colours the palette's values, in their roles and shares? Remove any of the layout source's own colours that survived and any colour you added.
- **Type:** are the fonts the chosen ones, set the way the type source sets them, in the colour pairs you chose for them?
- **Details from the colour or type source:** for each one, find it in the reference and on the page. Remove any that does not fit the layout source's look.
- **Images:** is every grey block replaced by a picked image, or redesigned without one? Do the images look like one set and fit their crops, and are the images that show what the client offers untreated? Swap a pick from the contact sheets if one does not fit (no new search). No grey block is left on the page.
- **Phone:** at 390 px, does nothing stick out sideways (the page must not scroll sideways), can the navigation be reached, and does the content come in the right order?
- **Reading:** read every piece of text in the screenshots as a visitor would, and fix all of these:
  - text that is cut off, clipped by its container, or covered by an image or another element;
  - a word broken across two lines in the middle;
  - text that is hard to tell from what is behind it, on a colour or on an image. Body text needs a contrast of at least 4.5:1 with its background, and large headings 3:1. Fix it by giving the text another colour from the palette (or a subtle palette-derived scrim over an image), never by changing a palette hex;
  - text too small to read: body text under 16 px, or any label under 12 px.

Record the checks in `decisions.json`. Fix what fails, check once more, then stop.

## 9. Deliver

Give the user the finished design, `moodboard.html`, `research/decisions.json` and, when the image script was used, `research/images/credits.json`, with a short note: the three sources and their links, your assumptions about the client, any font you replaced, any step that fell back or was skipped, and anything that still fails the check.

For a later change, work from the saved decisions and redo only the steps the request changes.
