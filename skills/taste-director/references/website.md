# Taste Director — Web Page Playbook

Use this playbook for websites, homepages, landing pages, shops, portfolios and other scrolling, responsive web pages. Start here right after step 1 in `taste-director`'s `SKILL.md`.

## 2. Find the references

Read the `taste-search` skill and follow it, carrying the `session_id` from the first call into every later call:

- **Websites:** start with the first website query alone (`depth: "deep"`, `top_k: 3`), then go deeper from its results (see "Go deeper from a website result" in `taste-search`): cross out the results that fail the layout tests ("Layout list" in step 4), choose two seeds by chance, search from each (`top_k: 6`), and go one level deeper from each branch. Open and inspect every screenshot before the next query. The first query returns the same sites to everyone who asks for this kind of client; they stay candidates like any other, and the choice by chance in step 4 keeps them from winning every time.
- **Graphic pieces:** `top_k: 6`, at least two queries after the first website search (unless a resolved client identity already fixes both colours and type — see below). Anchor at least one to a kept result from a deeper website search (not the first query) via `result_id` with `media_type="graphic_asset"`, and keep the other broader or anchored to a different result so the moodboard keeps distinct palettes and typefaces. The obvious kind of piece for this client (a book cover for a publisher, a menu for a restaurant) returns the same pieces to every run that asks: ask for it at most once, and make the other query a kind of piece from another field. Inspect the previews.

If the user supplied the references, skip this step, or search only for the source they left open.

**With a resolved client identity** (step 1 in `SKILL.md`), **search only for layout, visual direction, and any roles the identity leaves open.** When the brand fixes both colours and type, skip the two `graphic_asset` queries above (run at most one only if you still need a visual idea or motif) and judge website results by structure and pacing. When a partial identity leaves colour or type open, keep the `graphic_asset` queries for the open role(s).

## 3. Moodboard

Before any code, create `moodboard.html` (you will append the extracted swatches and type-on-colour test block to it in step 4). At the top, put all kept references side by side in a compact grid, uncropped, with source labels and links. Save every kept screenshot and graphic at a stable path in `research/refs/`.

With a resolved client identity, the brand goes first on the moodboard, above the references: its swatches with their roles, its typefaces, its logo, and any brand assets its extraction captured (saved in `research/brand/`).

Don't choose the design here: step 4 crosses out the references that don't suit this client and chooses among the rest by chance. Once the layout, colour and type sources are chosen, put them at the top of the moodboard, labelled with their role.

## 4. Three sources: layout, colour, type

The design comes from three decisions: layout, colour and type. **For every role the client's own material leaves open, take it from a different reference: no reference gives more than one of the three.** When a resolved client identity (step 1 in `SKILL.md`) fixes colours or type, record the brand as that source, skip the corresponding "Colour" or "Type" extraction section below, and apply the separate-reference rule only to the remaining open roles (still run "Put colour and type together" with the brand's values). Don't fall back on your own habits for any of them.

**How to choose: cross out, then choose by chance.** Agents given the same brief choose the same references, and then every client gets the same page. So for each open role, in this order (layout, colour, type), cross out the references that don't suit, then choose among the rest by chance (see "Choosing by chance" in `taste-search`), all from the latest search's id: the layout takes its last two characters, colour the two before those, type the two before those. Judge from the images, not from descriptions or tags. If the user said which reference is for which role, use it and skip the choice for that role.

**Layout list.** Every result that could carry the page (websites, and any graphic piece whose composition is strong enough), from every query, the first one included. Cross out a candidate if any of these is true:
- **Its content is not like the client's.** A layout source shows the same kind of things the client has to show (objects for sale, books, a service and how to book it, built projects, a guide to read), so the client's content can take its sections (see "Fit the client's content to it" below). A design studio's portfolio of project tiles is not a shop, a clinic or a guide. Check it on the first screen: its main action is one the client's own visitors would take (book, buy, call, read), not one for job seekers, investors or business customers (careers, a demo, partner with us).
- **A visitor who skims could not read it.** Each screen needs one thing that is clearly biggest and seen first, one order to read in, and one main action. A mosaic of tiles that each carry their own headline fails.
- **Its first screen is the default opening screen:** a headline, a short paragraph and two buttons side by side, beside or over a photo (see "Avoid AI tells").
- **Nothing good is left once its one trick is removed** (see "Layout" below).

Keep at least two; if fewer are left, search again.

**Colour list.** Every kept reference except the layout source, website or graphic piece. Cross out a candidate if any of these is true:
- Its colours are not visibly different from the layout source's own colours.
- It is a warm off-white ground with one earthy accent: generated pages keep falling into it.
- It has no dark and light colour that could carry text with strong contrast.

**Type list.** Every kept reference except the layout and colour sources. Cross out a candidate if any of these is true:
- Its lettering is too small or too unclear to compare fonts against.
- It is a soft serif headline over a plain grotesk with small monospaced labels: generated pages keep falling into it.


When a later step finds that a chosen source doesn't work, take the next one on its list (after the last, go back to 0). Write each list in `decisions.json`: every candidate, crossed out with its reason or kept, then the id, the characters used and the choice.

Three separate sources still have to make one design: colour and type are chosen to work together, for reading and for the look (see "Put colour and type together" below).

Choose the sources for all open roles first, and start the colour and type extractions at once only for roles the client identity leaves open (using the extraction flow in `SKILL.md`) so they run while you study the layout. Then do the parts below in order, using each source exactly as its part describes. What they tell you to write down goes in `research/decisions.json`.

### Layout: one source, kept close

The layout source is the one chosen by chance above. It must be good without its one trick: describe it leaving out the single idea people would remember it by (giant initials in the corners, a headline stepped like a staircase, the name running across a photo). If what is left is still a good layout, use it, and write the trick down: it must not come back on your page. If nothing is left, it is not a layout source: keep it for colour or type and take the next one on the layout list.

Open its image at full size and work from what you see, not from an extraction or a written description of it. If it shows text half hidden or elements overlapping, that is probably one frame of an animation: read the settled state.

**If the layout source is a website, inspect its whole page** (not just the opening-screen preview).

- **Use the search card's `full_page_screenshot_url` first:** download it straight to `research/refs/layout-full.png` (for example `curl -fsSL "<full_page_screenshot_url>" -o research/refs/layout-full.png`) without opening the live site.
- **Fallbacks** (when the site was user-supplied, `full_page_screenshot_url` is `null`, or the downloaded capture shows an error page, a cookie wall, or blank or missing sections): take a full-page screenshot at 1440 px wide with whatever browser or screenshot tool your environment already has, or — with no browser tool or if the live site also fails — run `extract_website(url, sections=["colors"])` solely for its screenshot artifact (`artifacts.full_page_screenshot.url`, or `artifacts.screenshot.url` when null) from `get_extraction(extraction_id)`, ignoring the extraction data.
- Cut the tall image into screen-height pieces and look at each one, for example with Pillow: `im.crop((0, y, im.width, y + 900))`.
- If none gives a usable full page, take the next one on the layout list. If none works, go on with the opening screen alone and say so in `decisions.json`.

**Take its components and parts from its extraction.** If the layout source is a website, run `extract_website(url, sections=["actions", "elevation", "surfaces", "navigation", "structure", "data_display", "sections"])` as soon as you choose it, read it with `get_extraction(extraction_id)`, save the result to `research/components/extraction.json` and check it against the screenshot. In `decisions.json`, under `components`, record:
- its buttons (corner radius, fill or outline, border width, padding, letter case and weight), and its cards and other surfaces (corner radius, border, shadow or flat fill);
- its header, from `navigation` and the navigation entry in `sections`: where the logo sits, which links and buttons it holds, its height and background, and whether it stays on screen;
- its footer, from the footer entry in `sections` when there is one and from the bottom of the full-page screenshot: its columns and what each holds, a newsletter form or a large logo, and its background against the page;
- the tables, tiles, accordions, tabs and dividers in `structure` and `data_display`, and its form fields (box, underline or pill) from the page's own HTML and CSS (the extraction's `artifacts.html` and `artifacts.css`, or the live page).

Your buttons, cards, header, footer, form fields and any of those parts your page needs take these shapes and arrangements, in the colours and type of the other two sources. Which sections your page has, and their words and pictures, still come from your plan and the request: never copy the source's text. When the layout source is a graphic piece, write down the components you see in it the same way.

**Draw its wireframe.** If the layout source is a website, draw its page as boxes from the full-page screenshot with `scripts/wireframe.py`: its bands and the blocks in each, sized at 1440 px, in page order, with no text or colour (needs Python with Pillow, which `pip install pillow` adds if it is missing; it does not open the site). When you read the skill through the MCP, fetch it with `get_skill(name="taste-director", path="scripts/wireframe.py")` and save it to `scripts/wireframe.py`. Run, from the project folder:

```
python3 scripts/wireframe.py research/refs/layout-full.png --out research/components/wireframe
```

It writes `wireframe.svg`, `wireframe.txt` (the same boxes as an indented list, one numbered band for each stretch of one background) and `wireframe-check.png` (the screenshot with the bands and boxes outlined on it). Open the check image. If it shows the capture blank or cut off below the opening screen, take a new one with the fallbacks above and draw again; where the outlines miss what the screenshot shows (often on illustrated pages and over full-bleed pictures), go by the screenshot there. The boxes have no names: name each band from the extraction's `sections`, in order (header, opening screen, product grid, footer), and record the named bands under `wireframe` in `decisions.json`. Use it for the layout: the order of the sections and the size and place of the blocks in each. If it still fails (no Python, or Pillow cannot be installed), go on from the full-page screenshot and say so in `decisions.json`.

**Stay close to it.** The layout source is what you build: its composition and its look, in the colours and type of the other two sources, with three small, named transformations (see "Transform it" below). A page that moves far from its layout source falls back on your own habits and loses the source's taste. For now, write down the source and fit the client's content to it, and note the source's own background, text and accent colours: none of them may appear on your page (unless one is also the client's own brand colour).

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

   Each section has one job and one thing the visitor should notice first. If the client's content has no good place in this source's sections, take the next one on the layout list now.

### Colour: a different source, with extracted values

Take the palette from the colour source chosen above: a website or a graphic piece. Extract its colours with the Taste Engine. Do not pick colours by eye and do not invent any.

- **A website:** `extract_website(url, sections=["colors"])`, read with `get_extraction(extraction_id)`.
- **A graphic piece:** `extract_brand_asset(url)` with its `image_url`, read with `get_extraction(extraction_id)`. Its `colors` are measured from the pixels of flat areas only: photographs are left out. Check the palette against the image. When the colour you chose the piece for lives in a photograph (a blue sky, a red coat), the extracted palette holds only the paper and panels around it, often an off-white: sample the photograph's main colours too (as below), give them their share of the piece, and record which hex values were sampled. If the extraction fails with `NOT_A_BRAND_ASSET`, don't send the image again: use another result.
- **If the extraction failed,** sample the reference image instead: solid areas at exact pixel coordinates, with Pillow: `python3 -c "from PIL import Image; im=Image.open('IMAGE').convert('RGB'); print(['#%02X%02X%02X' % im.getpixel(p) for p in [(X,Y),(X,Y)]])"`. Sample straight away, without calling the engine, a board of several pieces (it refuses those) and any image you have only as a file.

Use the extracted hex values unchanged. Where a subtle tint, muted label, hover state, focus ring or scrim behind text on a photo is needed, derive it from a palette colour with `rgba()` or `color-mix()` rather than inventing a new hex. Give each one the role it has in the source (background, text, accent, large colour areas) and keep the source's proportions, judged from its image: a colour that covers a third of a poster covers about a third of the page. The palette needs a text colour and a background with a contrast of at least 4.5:1; without such a pair, take the next one on the colour list. Append the swatches with their roles and shares to `moodboard.html`.

### Type: a third source

Take the typography from the type source chosen above, not from your defaults.

- **A website:** `extract_website(url, sections=["typography"])`; `get_extraction(extraction_id)` returns the fonts with sizes, weights, line heights and `licensing`. Use an extracted font directly only when it is freely licensed and loadable (for example, on Google Fonts). **Never hotlink or copy a reference site's proprietary or self-hosted commercial font files** (`licensing.is_proprietary` or self-hosted commercial fonts): find an open stand-in by comparison (below), and record both names in `decisions.json`.
- **A graphic piece:** `extract_brand_asset(url)` with its `image_url`; `get_extraction(extraction_id)` measures the lettering (case, weight, size) and, when font matching answers, names an open Google Fonts `stand_in` with `alternatives`. Often it names none: `not_measured` then says "font matching did not answer" or "letterforms too small or soft to identify". Find the font by comparison (below), starting from `stand_in` and its `alternatives` when there are any, and record both names. If the extraction fails with `NOT_A_BRAND_ASSET`, don't send the image again: use another result.

**Find a stand-in by comparison, not from memory.** Fonts picked from memory are the same few faces on every page, whatever the reference: very different source fonts all became Fraunces, and most paragraphs became Hanken Grotesk. Whenever the extraction did not give you an open font to use as it is:
1. Crop the reference's lettering (the headline, and its small text if it can be read) into `research/refs/`.
2. Shortlist four Google Fonts of the same kind (serif or sans, width, contrast, how the strokes end): the extraction's `stand_in` and `alternatives` when it gave them (skipping any on the list below), the rest from the Google Fonts catalogue (`https://fonts.google.com/metadata/fonts`, by `category`), not from memory. Keep families with at least four weights, or a variable weight axis.
3. On `moodboard.html`, set a few of the reference's own words in each candidate at its case and weight, under the crop. Take a screenshot and pick the one closest in width, contrast, stroke endings and x-height. Record the shortlist and why the winner won.

Never shortlist Hanken Grotesk, Fraunces, Newsreader, Figtree, Italiana, IBM Plex Mono or Space Mono: generated pages already use them everywhere. Use one only when the extraction names it as the reference's own font, or when it is the client's own font.

From the reference's image, take how the letters are set: the case, weight and width, the tracking, and how tightly the lines are stacked. The sizes come from the layout source, and the line breaks from the client's words.

**Body text must stay easy to read.** If the source gives only a display face, as most posters do, use that family's own text weights when they read well at 16–18 px. Otherwise choose one text face by the same comparison: with the source's small text, or, when that is too small to read, with the headline's kind (a sans for a sans, a serif for a serif). Record the fonts and their settings.

### Put colour and type together

The palette and the fonts come from two different references, so check that they make one design before you build. On `moodboard.html`, append a sample headline, a paragraph, a label and a button set in the chosen fonts and settings, in the palette's colours on its backgrounds, at the sizes the page will use.

- **Reading.** Give each kind of text one palette colour on each background it sits on: paragraphs and labels at least 4.5:1, large headlines at least 3:1. Thin and light weights read fainter than their contrast says, so at small sizes use a heavier weight of the same font or the stronger text colour. Keep the accent for large type, buttons and marks unless it passes as text.
- **The look.** Put the samples next to the colour source and the type source and ask whether the letters and the colours belong to the same client. If they fight, first change which palette colour each kind of text gets and which weights you use. If they still fight, take the next one on the type list, not your own default.

Record each pair (kind of text, font and weight, text colour, background, contrast) in `decisions.json`.

### Responsive grid: plan before transforming

Before deciding your layout transformations, plan the page on Material Design's responsive layout grid (measures in CSS px):

| Screen width | Margin | Body | Columns | Default gutter |
|---|---|---|---|---|
| 0–599 (phone) | 16 | scales | 4 | 16 |
| 600–904 (tablet) | 32 | scales | 8 | 24 |
| 905–1239 (tablet) | scales | 840, fixed | 12 | 24 |
| 1240–1439 (laptop) | 200 | scales | 12 | 24 |
| 1440+ (desktop) | scales | 1040, fixed | 12 | 24 |

- **Columns, gutters, margins:** column widths are percentages (or `fr` units) so content adapts smoothly; gutters stay fixed inside a breakpoint range (never as wide as a column — tighter gutters group items, wider gutters separate them); column count changes only at the breakpoints above.
- **Per-block spans:** for every block of the page, record in `research/decisions.json` which columns it spans in each of the five ranges — keep each block's visual idea on phone and tablet instead of blindly stacking everything into one column.
- **Default, not a ceiling:** if the layout source bleeds edge-to-edge or uses a different desktop body width, margin or gutter at `1440+`, keep that departure and note why in `research/decisions.json`. The phone and tablet ranges are where the table matters most.

### Transform it: three small, named changes

Write the client's headline first. Then choose three transformations from this list and apply them to the layout source. They are small on purpose: a designer who knows the source should recognise it in your page, and should also see that it was changed.

- **Mirror:** flip an arrangement left to right. The image column moves to the other side, and the text moves with it. The navigation is not mirrored.
- **Stretch:** change one proportion by one step. A split of half and half becomes 60 to 40, an image of 3:2 becomes 2:1 or 4:5, a column six twelfths wide becomes eight. The order of sizes stays the same.
- **Smooth:** soften the source's hard divisions everywhere that division kind appears. A rule between sections or columns becomes space or a change of background; a bordered box becomes a borderless area on a palette colour. Only where the source has rules or borders.
- **Translate:** move one element to another place on the same grid, by at least a quarter of the screen. The headline goes from the top of the opening screen to the bottom, the call to action from under the headline to beside it, the image from the side to across the top.
- **Space out** *(or **Tighten**)*: shift the whole page's spacing rhythm by one step. Make the space between sections and between items about one and a half times larger (or put one item fewer in each row: four cards become three) across every section; or, on an already open page, tighten spacing by about a third (or put one item more in each row) without crowding.

At least two of the three change the opening screen. If fewer than three moves fit the source (for example, a centred, borderless, single-column page), you may apply `Stretch` or `Translate` to a second, different element. **Apply every system-wide move (`Smooth`, `Space out`/`Tighten`, and any repeating `Mirror`/`Stretch` pattern) as one unified rule across the entire page** — from header through lower sections, forms, cards, images and footer — never just on the opening screen or one band. Write each move down with its scope: which elements or repeating patterns it governs, from what to what, and by how much.

**Nothing else in the layout or chrome changes.** Everything you did not transform stays as the layout source has it: no rules, borders, boxes or frames where it has none, no numbered labels such as "No. 01 —", no oversized numerals as decoration, no badges or stamps. These are habits, and they make every page look alike. (That constraint is about layout structure and visual chrome — not interactivity or motion; the reference screenshot is only one frozen frame of a live site.)

A transformation never changes the components and parts you recorded, and never breaks these: the navigation stays where a visitor expects it, the most important thing still has the most space, the way to act (reserve, buy, contact) is on the opening screen, and no text is cut off.

Then write down the opening screen as it will be after the transformations, the same way you wrote down the composition, with how it stacks at 390 px, and the list of sections below it with the kind of section each one uses. This is the plan you build, with the layout source's image open.

## 5. Details from the colour and type sources

The layout source gives the page its look; the colour and type sources give its colours and its letters. Besides those, you may take one or two details from the colour or type source that a web page carries naturally, such as a texture on a background, a motif or editorial illustration used once, or the way a small label is set, and only where it fits the layout source's look. Never take a rule, border, box or frame the layout source does not use. Taking none is fine.

A reference's words never transfer: the copy is the client's.

Before coding, check that `research/decisions.json` holds all of this: `client_identity` (its source, the brand or extraction id, and the brand's colours with roles, typefaces and logo file when resolved; or the reason for `"none"`), the references (supplied, or the queries and the results), the seeds and branches of the deeper searches, the layout, colour and type lists with the search id and the choices, the layout source with its link, local image, components, header, footer, wireframe, trick, own colours, its composition, its look and the content fitted to its sections, the colour source with its extraction id (or pixel sampling coordinates / client-brand note when extraction fell back or was skipped), hex values, roles and shares, the type source with its extraction id (or fallback / client-brand note), the font shortlist and why the winner won (when you compared stand-ins), fonts and settings, the colour and type pairs, the responsive grid spec (all five ranges, per-block column spans, and any desktop departure from the Material Design table), the headline, the three transformations (scope, from what to what, by how much), the planned opening screen and list of sections, and any detail from the colour or type source with where it is in the reference.

## 6. Build

Build what the request asks for (`index.html` and `style.css`, with `script.js` when the page needs behavior) as a real, live website — not a static screenshot. Build with the layout source's image and the moodboard open, and follow these without exception:

- **Encode the responsive grid and system-wide transformations as shared `:root` CSS tokens first.** Implement column widths as percentages or `fr` units with fixed gutters per range and column-count changes only at the five responsive grid breakpoints above, and define variables for the layout source's components from `components` in `decisions.json` (`--radius-button`, `--radius-card`, button borders and padding, card shadows) and for every page-wide move (`--section-gap`, `--split-ratio`, etc.) at the top of `style.css` so every matching element from header to footer shares them — never hard-code conflicting one-off values in lower sections.
- **Opening screen first.** Build the opening screen you planned: the layout source's composition and look with your three transformations, in the colours and type of the other two sources. Keep the layout source's proportions, its spacing and its scale of type against space.
- **Then the sections below and the footer,** from your list of sections. Follow the layout source's sections in its order, with its spacing and its way of telling sections apart, fitted to the client's content: leave out a kind of section the client has nothing for, and use its list or grid kind for a group of like things. Carry your transformations through. The footer follows the layout source's footer.
- **Only the palette,** in its roles and proportions: the extracted values (or the client's own colours), plus `rgba()` or `color-mix()` derivations where a tint, state or scrim is needed.
- **Only the chosen fonts,** set the way the type source sets them (or the client's own typefaces when a brand identity was resolved).
- **The client's logo, when the identity has one:** the brand's own file, unaltered, on a background its rules allow, at a size that reads. Never redraw it or set the name in a look-alike font.
- **Any detail from the colour or type source appears on the page,** recognisably.
- **Grey blocks while you build; the images go in at step 7.** Wherever the page needs a photograph or an illustration, put a plain grey block with `data-image-slot="<slot>"` at the size and crop the layout needs, with a note in the code of what it will show: mid grey `#BDBDBD`, or dark grey `#4D4D4D` where light text sits on it. The blocks are placeholders only: none is left in the finished page. Simple geometric shapes or patterns that the layout source uses can be built in CSS in palette colours, but only fall back to drawing custom SVGs if there is no other alternative. If the user supplied their own images, use those.
- **Realistic copy,** written for this client. Follow the scope of the request: one page if it asks for one page.
- **Live interactivity and motion.** Make the page feel alive in a way that fits this client and the reference's visual character: working controls and flows (filters, drawers, modals, tabs, booking or pricing interactions), smooth state transitions on buttons, inputs and panels (never stiff snaps or dead hovers), and one or two authored motion moments that direct attention and reflect the brand's character rather than scattered decorative effects or identical section fades. Do not hide sections at `opacity: 0` waiting for scroll (content must stay visible on load and in full-page captures), and respect `prefers-reduced-motion`.

The common layouts are a centred headline with a button under it, text on one side and an image on the other, a row of three equal cards, image and text swapping sides down the page, and a main column with a sidebar. Use one only where the layout source's own page uses it. If you catch yourself building one from habit, stop and go back to the layout source.

### Avoid AI tells

Unless the brief explicitly requires one, keep every one of these off the page:

- **Headings & typography:** never mix italic and upright styles or mix two fonts inside any heading or header text (especially the "sans + one italic serif word" trick), even if the type source does it. Never use predictable AI-default font pairings (`Inter` paired with `Space Grotesk`, `Instrument Serif`, or a plain system sans fallback), even if extracted from a type source (unless it is the client's own brand typeface): choose a more distinctive type source or open alternative instead. Keep body lines to a comfortable reading measure (~65–75 characters), never put washed-out grey text on coloured backgrounds (derive from the surface or ink colour instead), and give small-caps labels breathing room.
- **Arrows, icons & imagery:** never use diagonal/inclined arrows (`↗`, `↘`, `↙`, `↖`) in buttons, links, pills or headings, and don't tack an arrow (`→`, `↓`) onto a button label unless the layout source's buttons carry one. Never use emojis as feature icons, floating abstract 3D blobs, or crude hand-coded SVG illustrations in place of real photography.
- **Cards, chrome & filler:** no decorative gradients on buttons or text, no frosted glassmorphism cards, no thick one-sided accent stripes on cards, no nested cards inside cards, no uniform identical border-radius/padding/card-height slapped blindly across every element (vary scale and spacing intentionally for hierarchy), no decorative background grids or radial glow halos, no random/pulsing status dots, no uppercase "eyebrow" kicker labels above headings, and no useless numbering (`01`, `02`, `03`, `"No. 01"`).
- **The default opening screen:** a 2–3-line headline ending in a full stop, then two or three sentences of paragraph, then a filled button and an outline button side by side (often pills), stacked in one column beside a photo or over a darkened one. Build the opening screen from the layout source's own parts instead: how many buttons it has (often one, or a text link), whether it has a paragraph at all, where the words sit and how its buttons are shaped. Don't turn the brief's own reasoning into the headline (a brief about seeing a laptop before paying for it became "…before you pay." on page after page): write it from something specific to this client.
- **Scaffolds & copy:** no cookie-cutter 3- or 6-card SaaS grids with identical short blurbs, no fake round-number stat bars (`"99.9% uptime"`, `"10M+ users"`), no placeholder-feeling testimonials, no vague aspirational slogans (*"Build the future"*, *"Your all-in-one platform"*, *"Scale without limits"*, *"Seamlessly empowering..."*), no hedged or superlative marketing copy (*"may help you"*, *"best-in-class"*, *"cutting-edge"*), no scattered mid-sentence bolding for emphasis, and **no em dashes (`—`)** in page copy. Write specific, concrete headlines and descriptions that sound like a real founder or proprietor actually wrote them.

## 7. Images, last

Add images only once the layout, palette and type are set. Brief every grey block and source it as "How images are found" in `SKILL.md` says, in its order, then replace the block with the image or with the design that step 5 there gives it.

**Treat an image only where it is part of the page's style.**

- **Keep client-subject images untreated:** products, garments, buildings, dishes, rooms, people, listings, galleries and cards are cropped and resized only (no duotone, tint, overlay, B&W, grain or blend mode). User-supplied images stay untreated unless asked.
- **Design backdrops may be treated** when the direction calls for it (hero/footer backdrops, textures behind type), using palette-derived CSS or `--duotone "#DARK,#LIGHT"` / `--grain 0.05` with `--treat hero,footer` (or a separate `pick` call so untreated slots stay untouched). When in doubt, leave it untreated.

## 8. Check (at most one retry), with the images in

Inspect the built page (with all layout transformations and images in) using whatever browser or screenshot tool your environment provides (browser MCP, headless browser, or preview). If no browser or screenshot tool is available, run only the static CSS/HTML checks possible from source, mark runtime and rendered checks below as unverified, and say so when you deliver.

1. **Automated / DOM & viewport check (Pass 1 — when a browser tool is available):** open `index.html` across the five responsive widths (`390, 768, 1024, 1280, 1440` px) and verify:
   - zero horizontal overflow (`scrollWidth <= clientWidth`) and no text running outside the viewport,
   - content sits cleanly on the columns, margins and gutters of each breakpoint range,
   - zero clipped text (`text_clipping`), zero overlapping text (`text_collisions`), and zero unintended empty vertical bands,
   - zero broken images (`<img>` with `naturalWidth === 0`) and zero placeholders left (`document.querySelectorAll('[data-image-slot]').length === 0`),
   - every chosen web font is `loaded` in `document.fonts` (no silent fallback to system fonts). Only when the fonts cannot be downloaded at all (no internet, blocked egress), end each `font-family` with the system stack of the same kind (`ui-serif, Georgia, serif`, `ui-sans-serif, system-ui, sans-serif` or `ui-monospace, monospace`), check the page in those, and name the fonts that did not load when you deliver,
   - WCAG contrast ratios (≥4.5:1 body/labels, ≥3:1 large headings) and minimum sizes (body ≥16 px, labels ≥12 px).
2. **Visual & craft inspection:** take full-page screenshots at 1440 and 390 px wide (plus spot-check 768, 1024 and 1280 px), slice 1440 and 390 into 900 px screen-height pieces when inspecting tall pages, and check every slice and computed style:
   - **Layout:** put your full page next to the layout source's, at the same width, and ask two questions. Both must pass.
     - **Is it built from the source?** The composition, proportions, spacing, way of telling sections apart, corners, components, header and footer should be the source's, apart from your three transformations. Where the page drifted towards a standard layout, or has rules, borders, boxes, frames, numbered labels or decorative numerals the source does not have, change it back.
     - **Would a designer who knows the source say "this is that site with new words"?** Each transformation must be visible where you wrote it down; every system-wide move and recorded repeating pattern must apply consistently across every screen-height slice (no header or navigation, lower section, card, input, button or footer reverting to the source's untransformed borders, spacing or ratios), while local moves stay within their recorded scope, and the trick must be gone. If they would still say copied, take one transformation to the far end of its step, or add a fourth from the list.
   - **Colour:** are the rendered colours the palette's values, in their roles and shares? Remove any of the layout source's own colours that survived (unless shared with the client's brand) and any colour you added.
   - **Type:** are the fonts the chosen ones, set the way the type source sets them, in the colour pairs you chose for them? Is any of them on the never-shortlist list? That is only allowed if it is the client's own font, or the extraction names it as the reference's own font; otherwise compare again.
   - **Client identity (when resolved):** every colour on the page is a brand colour (or a tint of one) in the brand's proportions, the type is the brand's (or its recorded stand-in), the logo is the brand's own file on an allowed background, and no reference palette or font slipped in.
   - **Details from the colour or type source:** for each one, find it in the reference and on the page. Remove any that does not fit the layout source's look.
   - **Images:** is every grey block replaced by a picked image, or redesigned without one? Do the images look like one set and fit their crops, and are the images that show what the client offers untreated? Swap a pick from the candidates you already downloaded if one does not fit (no new search). No grey block is left on the page: a slot that still has no image is designed without one, as step 5 of "How images are found" says.
   - **Responsive widths (390, 768, 1024, 1280, 1440):** content sits on the columns of that range, nothing overflows sideways, navigation stays reachable, content order holds, and every block keeps its idea.
   - **Reading:** no clipped/covered text, no broken mid-word wraps, no low-contrast text, no body under 16 px or label under 12 px.
   - **Skimming:** on every screen-height slice, one thing is clearly biggest and seen first, there is one order to read in, and the opening screen has one main action. Where several blocks compete, each with its own headline, give one the lead and let the others step back (smaller type, no headline of their own), keeping the source's look.
   - **AI tells:** confirm none of the tells listed under "Avoid AI tells" slipped in (no default opening screen of headline, paragraph and two buttons, no arrow on button labels or pill buttons the source doesn't have, no mixed italic/font headings, no diagonal arrows `↗`/`↘`, no em dashes in copy, no eyebrow kickers or useless `01/02` numbering, no glassmorphism/nested cards/one-sided accent stripes, no decorative grids/halos/status dots, no emoji icons or crude SVGs).
3. **Single correction pass (exactly one retry — hard cap):**
   - If Pass 1 found no violations or visual issues, record the check results in `research/decisions.json` and **stop** (0 retries).
   - If Pass 1 found issues, fix every item in **one** targeted correction pass, then re-verify the affected viewports and screenshots **exactly once more** (Pass 2).
   - Record Pass 2's results in `research/decisions.json` and **stop — do not perform a second correction pass or any further retries beyond this single retry**, even if issues remain (list any remaining issues in step 9).

## 9. Deliver

Give the user the finished design, `moodboard.html`, `research/decisions.json` and, when images came from a web search or the image script, `research/images/credits.json`, with a short note: the client identity and where it came from (supplied, saved brand, extracted, or none and why), the three sources and their links (or the layout source alone when the brand fixed colour and type), your assumptions about the client, any font you replaced, any step that fell back or was skipped, and anything that still fails the check.

For a later change, work from the saved decisions and redo only the steps the request changes.
