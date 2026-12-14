# Taste Director — Graphic & Slide Playbook

Use this playbook for fixed-canvas visual pieces: posters, flyers, slides, covers, invitations, social graphics and cards. These are single-frame graphic works at exact pixel dimensions — never scrolling web pages. Start here right after step 1 in `taste-director`'s `SKILL.md`.

## 2. Find the references (graphic- and slide-first)

Read the `taste-search` skill and follow it, carrying the `session_id` from the first call into every later call. Only pass a `media_type` that the connected `search` tool lists in its schema. Fall back per medium only when that specific medium is disabled on the connected server, and branch on each returned card's `media_type` below (`website` cards carry `url`, `screenshot_url` and `full_page_screenshot_url` rather than `image_url`/`cover_url`/`source_url`, and are extracted with `extract_website(url)` instead of `extract_brand_asset` or `get_deck_slides`):

- **For slides and presentation decks:** start with `media_type="slides"` when enabled (`top_k: 4`, so every returned deck's cover, best slide and numbered overview sheet fit inside the 12-image preview budget). Run at least two queries in sequence, inspecting each deck's previews before querying again, and call `get_deck_slides(deck_id, slides)` (up to 20 slides at 768 px; only available when `"slides"` is enabled) on the strongest decks to inspect specific slide layouts. Add at least one `graphic_asset` query (when enabled; word-based or anchored to a deck via `result_id`) when you want bolder colour, typography or surface language than the decks alone offer. If `"slides"` is not enabled, use `"graphic_asset"` when enabled (or `"website"` when only `"website"` is enabled, for palette and typography only — never for slide composition).
- **For posters, flyers, covers, invitations, social graphics and cards (`graphic_asset`, `top_k: 6`, at least three queries in sequence; if `"graphic_asset"` is not enabled, fall back to `"website"` when enabled for palette, typography and surface language only — never use a scrolling web page as the composition source):**
  1. Start with the first graphic query alone, naming the piece kind and subject in the user's words (for example `"wine bar opening night flyer"`, `"design week talk poster"`, `"album cover"`), without adding colour or style words unless the user asked for them.
  2. Inspect every returned preview before the next query (if your client strips inline preview images, download each `image_url` for `graphic_asset` cards — or `screenshot_url` / `full_page_screenshot_url` for `website` fallback cards — into `research/refs/` and open it).
  3. Run at least two follow-up graphic queries that explore distinct graphic territories: one focused on a compositional structure or piece kind (for example `"swiss typographic event poster"`, `"illustrated exhibition flyer"`, `"horizontal print banner"`), and one focused on lettering, texture or motif — or anchored to a promising piece via `result_id` (note that `result_id` pulls palette along with style, so keep at least one query word-based for fresh colour range).

If the user supplied the references, skip this step, or search only for the source they left open.

**With a resolved client identity** (step 1 in `SKILL.md`), **search for composition and any roles the identity leaves open.** When the brand fixes both colours and type, judge every result by how its frame is organised, ignore its palette and fonts, and skip extra `graphic_asset` queries for colour or typography (run one only if you still need a composition or a graphic idea). When a partial identity leaves colour or type open (for example, only a logo was supplied), keep searching for the open role(s) as usual.

## 3. Moodboard and three visual directions

Before any code, create `moodboard.html` (you will append the extracted swatches and type-on-colour test block to it in step 4). Put all kept references side by side in a compact grid, uncropped, with source labels and links (`source_url` for `graphic_asset`/`slides` cards, `url` for `website` cards). Save every kept image at a stable path in `research/refs/`.

With a resolved client identity, the brand goes first on the moodboard, above the references: its swatches with their roles, its typefaces, its logo, and any brand assets its extraction captured (saved in `research/brand/`).

Under the grid, form three visually distinct directions from the references (skip the three directions if the user already assigned which reference is for what). Compare each direction's **visual concept, composition, lettering/type, palette, and graphic language** (texture, print marks, illustration, framing). If the directions look alike, regroup them along a different visible quality or run one more short graphic query. With a resolved client identity, all three directions use the brand's palette and type: they differ in composition and graphic idea only.

## 4. Three graphic sources: composition, visual world, typography

The design comes from three separate graphic references — **composition**, **colour & visual language**, and **typography** — so the result is never a one-poster clone.

**With a resolved client identity** (step 1 in `SKILL.md`: supplied, a saved brand, or extracted from their site), **composition is the only source you take from a reference.** The palette is the brand's colours and the type is the brand's typefaces, used as given: do not extract or borrow colours or fonts from any reference, and skip the "Colour & visual language" and "Typography" sources below except for a role the brand leaves open (for example, it fixes colours but names no typeface). Take the surface and graphic language from the brand's own assets when it has any, and place its logo as its rules say. Still do "Pair colour and type on the moodboard", with the brand's values.

**How to choose among your references** (with a client identity, this applies to composition and any roles the identity leaves open): do not pick the cleanest, safest or most minimalist reference. Pick the ones that look **hardest for a human designer to have crafted** — the most inventive composition, the richest colour and texture world, and the most expressive typography. Safe Swiss boxes come out flat; ambitious, high-craft graphic references produce posters and slides people actually stop to look at.

Choose all three sources first (or only the ones the client identity leaves open), and start the colour and typography extractions at once for any open roles (`extract_brand_asset(image_url)` for `graphic_asset` cards, `extract_brand_asset(...)` on an individual slide's `cover_url`/`best_slide_url` or a `get_deck_slides` `image_url` for `slides` cards — never `overview_url` — or `extract_website(url)` for `website` fallback cards → `get_extraction(extraction_id)`, using the flow in `SKILL.md`) while you study the composition — skip extraction for any role the client identity already fixes. Record every decision in `research/decisions.json`.

### Composition: one source of matching orientation

Pick one fixed-canvas reference (`graphic_asset`, `slides`, or user-supplied graphic) whose frame proportion fits the requested canvas (portrait for a 1080×1350 flyer or poster; landscape for a 1920×1080 slide or banner), open its image at full size, and study what you see below. Never use a `website` fallback screenshot as the composition source — if neither `graphic_asset` nor `slides` is enabled and the user supplied no graphic reference, skip image inspection and define the same focal hierarchy, grid, and graphic structure directly in a clean fixed-canvas grid plan built around the client-specific visual idea below (without borrowing scrolling web layout):

- **Focal hierarchy:** what hits the eye from across a room, what sits second, and what anchors the margins or corners.
- **Grid, division and negative space:** how the canvas is partitioned, where the breathing room sits, and whether elements sit inside clear margins or bleed past the edge.
- **Graphic structure:** any framing, rules, colour blocks, paper bands, ledger lines or typographic stacking the composition actually uses.
- **Forbidden source colours:** note the composition source's own colours — none of them may appear on your piece (unless one is also the client's own brand colour).

**Give the piece one original visual idea.** Unlike a multi-section website, a great poster, flyer or title slide lives on one unmistakable visual concept rooted in the client's world (for example, falling curved letters and climbing-hold shapes for a bouldering talk called *"Falling is the point"*, or red-pen proof marks and hand-circled copy on a flyer for a natural wine bar in a former print shop). Do not copy the composition source's gimmick verbatim — replace it with **one client-specific graphic idea** that earns its place inside the frame.

**Transform the composition with three named moves** so it is visibly new while keeping the source's balance:

- **Mirror:** flip the composition left to right.
- **Stretch:** shift one major zone's proportion by one step (for example 50:50 → 60:40, or widening a headline block by one column).
- **Round** *(or **Square off**)*: shift the piece's corner language consistently across all matching shapes, frames and blocks (6–24 px or pill where the source is square; squared off where the source is rounded) so sibling elements never clash.
- **Smooth:** replace hard borders or rules with open space or a colour-block edge everywhere that division kind appears, where the source has rules.
- **Translate:** move one major element along the grid by at least 20% of the canvas or to an opposite anchor edge.
- **Space out** *(or **Tighten**)*: shift margins and gaps consistently by ~1.5×, or tighten an airy layout by ~⅓ without crowding.

Apply every system-wide move (`Round`/`Square off`, `Smooth`, `Space out`/`Tighten`, and any repeating `Mirror`/`Stretch` geometry) through shared `:root` CSS tokens so every matching element on the canvas follows one coherent rule. Write down each move (its scope, from what to what, and by how much) and the exact pixel placement of every element inside the `width × height` frame. Never invent web chrome — no navigation bar, CTA button, card grid, footer or scroll.

### Colour & visual language: a second source

Take both the **palette** and the **surface/graphic language** from a second reference whose colours are visibly different from the composition source. Extract its colours according to its `media_type`: call `extract_brand_asset(image_url)` → `get_extraction(extraction_id)` for `graphic_asset` cards (or for `slides`, pass an individual slide's `image_url`, `cover_url` or `best_slide_url` — never `overview_url`), and call `extract_website(url)` → `get_extraction(extraction_id)` for `website` fallback cards. If extraction fails (or the reference is a multi-piece board or local file), sample solid areas at exact pixel coordinates with Pillow:
`python3 -c "from PIL import Image; im=Image.open('IMAGE').convert('RGB'); print(['#%02X%02X%02X' % im.getpixel(p) for p in [(X,Y),(X,Y)]])"`.

- Use the extracted hex values unchanged (derive subtle tints, shadows or paper noise with `rgba()` or `color-mix()` rather than inventing new hexes).
- Let the **composition source** govern figure-ground density / empty space, and let the **colour source** govern hue roles and relative balance among active surfaces and ink. Ensure at least one text-on-ground pair reaches 4.5:1 contrast for details (3:1 for giant display type).
- **Carry the source's visual language, not just flat hex codes:** if the colour source has tactile paper grain, risograph/overprint feel, cut-out shapes, geometric wedges, or print-ledger textures, translate 1–2 of those surface or framing qualities into CSS on your canvas (using palette colours only; only fall back to drawing custom SVGs if there is no other alternative). This is what keeps a poster or slide feeling designed rather than flat.

Append the extracted swatches, roles and carried visual-language notes to `moodboard.html`.

### Typography: a third source

Take the typography from a third reference (neither the composition source nor the colour source). Extract it according to its `media_type`:

- **For `graphic_asset` or `slides` cards:** run `extract_brand_asset(...)` (using `image_url` for `graphic_asset`, or an individual slide's `cover_url`/`best_slide_url` or `get_deck_slides` `image_url` for `slides`) → `get_extraction(extraction_id)` — its `typography` names an open Google Fonts `stand_in` (plus `alternatives`) for the lettering. Check `stand_in` against the reference image: if its stroke weight or width is off, try `stand_in.alternatives` first. If `stand_in` is missing or null, extraction fails, or no suggested font matches, never hotlink a commercial font — load the closest freely available **Google Font** (or other verified open font) by inspecting the reference's letterforms (matching classification, stroke weight, width, contrast and character).
- **For `website` fallback cards:** run `extract_website(url)` → `get_extraction(extraction_id)` and read its `typography` section. Use an extracted typeface directly when it is freely licensed and loadable (for example from Google Fonts); if it is commercial, unavailable, or extraction fails, never hotlink a commercial font — load the closest freely available **Google Font** by inspecting the reference's letterforms.

Record the chosen typeface and any fallback details in `decisions.json`.

From the reference's image, take how the lettering is set: case, weight, width, tracking, line-height tightness, and the contrast between giant display type and crisp small details. If the display face is very expressive, pair it with one plain, legible face for dates, times, venue and small metadata.

### Pair colour and type on the moodboard

Append sample text to `moodboard.html` for the actual roles your piece uses (display title, secondary details, small meta text — no web buttons) in the chosen fonts, sizes and palette colours. Verify reading contrast (≥4.5:1 small text, ≥3:1 display) and visual cohesion next to both references. Record every colour/type pair in `decisions.json`.

## 5. Check `research/decisions.json`

Before coding, confirm `research/decisions.json` records: exact pixel dimensions (`width × height`), `client_identity` (its source, the brand or extraction id, and the brand's colours with roles, typefaces and logo file when resolved; or the reason for `"none"`), queries and kept references, the three directions (when not skipped), the composition source with its link and local image path, the colour & visual-language source and typography source with their local image paths and extraction ids when extracted (or pixel sampling coordinates, font fallback details, or client-brand notes when extraction fell back or was skipped), the client-specific visual idea, the three named transformations, the carried visual-language details, the colour/type pairs with contrast ratios, and the exact canvas layout plan. A reference's words never transfer.

## 6. Build one exact fixed-canvas HTML file

Build a single self-contained HTML file (`index.html`, with inline CSS/SVG or a linked `style.css`) that renders **one exact `width × height` pixel frame (`overflow: hidden`) and nothing else** (unless the request asks for framing or controls):

- **Zero web chrome:** no navigation bar, no CTA button, no footer, no scrollbars, no responsive mobile layout.
- **Exact palette & fonts:** only the extracted palette hexes (plus `rgba()`/`color-mix()` derivations) and the chosen fonts, loaded cleanly. With a resolved client identity, that means the brand's colours in the brand's own proportions and the brand's typefaces, nothing borrowed from a reference.
- **The client's logo, when the identity has one:** the brand's own file, unaltered, on a background its rules allow, at a size that reads. Never redraw it or set the name in a look-alike font.
- **Commit to graphic craft:** carry geometric framing, typographic treatments (curved paths, tight display lockups, cropped edge type), rules and paper grain in CSS when the direction calls for them; implement `feTurbulence` paper grain with an inline SVG filter whose `x="0" y="0" width="100%" height="100%"` prevents filters from bleeding past edges. Only fall back to drawing custom SVG illustrations if there is no other alternative (no user art, no real photograph or graphic source, and pure typography/colour cannot carry the concept).
- **Copy:** carry every required fact from the brief (title, date, time, offer, speaker, venue) accurately and unmistakably, with crisp visual hierarchy.

## 7. Photography (only if the direction calls for it)

Most posters, flyers and title slides are stronger as pure typography, geometric framing and print texture — **skip this step unless your chosen direction genuinely calls for a photograph.**

If the piece does need photography: use the user's own images first, or follow their/project instructions or use an image-search or image-generation tool already connected in your environment. Only when you have no other image source or tool, use `scripts/find_images.py` (fetch via `get_skill(name="taste-director", path="scripts/find_images.py")` and save to `scripts/find_images.py` when reading through the MCP): write `research/images/slots.json` (`[{"slot": "hero", "query": "2 to 3 concrete subject words", "orientation": "any", "kind": "photo"}]` — prefer `orientation: "any"` when cropped with `object-fit: cover`), run `python3 scripts/find_images.py search research/images/slots.json`, open `research/images/sheet-*.png`, and apply picks with `python3 scripts/find_images.py pick hero=3 …` (adding `--duotone "#DARK,#LIGHT"` / `--grain 0.05` with `--treat hero` only on graphic backdrops, never on client products or people unless the poster direction explicitly treats them as editorial print art). If you cannot run Python scripts (or Pillow is unavailable), never invent unverified image URLs — lean on typography and colour, and only fall back to drawing custom SVGs if there is no other alternative.

## 8. Check once at exact canvas dimensions

Render a screenshot at the **exact requested pixel dimensions** (the canvas frame only, not a full-page capture) using whatever browser or screenshot tool your environment already provides, and inspect the rendered PNG at full view. If no browser or screenshot tool is available, run only the static CSS/HTML checks possible from source, mark browser- and render-dependent checks below as unverified, and say so when you deliver.

When a browser or screenshot tool is available, also verify programmatically:
- Exact canvas fit with zero overflow (`scrollWidth <= width`, `scrollHeight <= height`, rendered PNG is `width × height`).
- Every chosen font is `loaded` in `document.fonts` (no silent fallback).
- Zero accidental element overlaps and zero text clipped at the canvas edges.
- Exact WCAG contrast ratios match `decisions.json` (≥4.5:1 small details, ≥3:1 display).

Ask these design checks while looking at the rendered PNG next to your references (and next to the brand's own assets when there is a client identity):
1. **Does it read instantly as a real poster / flyer / slide?** Zero website-hero vibes, zero stray web UI, strong presence at viewing distance.
2. **Is the client-specific visual idea clear and unmistakable?** Does it carry the colour source's graphic/surface language rather than looking flat?
3. **Is it visibly grounded in the composition source yet clearly transformed?** All three moves visible and applied consistently across every matching element on the canvas (no stray mixed corners, borders or uneven spacing); none of the composition source's own colours present (unless shared with the client's own brand colour).
4. **Is every word crisp, unbroken and easy to read?** No clipped letters, no awkward mid-word wraps, no tiny unreadable details.
5. **With a client identity: would the client's own team take it for theirs?** Every colour on the canvas is a brand colour (or a tint of one) in roughly the brand's proportions, the type is the brand's (or its recorded stand-in), the logo is the brand's file on an allowed background, and nothing from a reference's palette or fonts slipped in. This check replaces the "colour source" half of check 2.

Record the checks in `decisions.json`. Fix what fails, re-screenshot once, then stop.

## 9. Deliver

Give the user `index.html` (plus any linked `style.css` and referenced `assets/` files), `moodboard.html`, `research/decisions.json` (and `research/images/credits.json` only if the image script was used), with a short note: the client identity and where it came from (supplied, saved brand, extracted, or none and why), the three sources and their links (or the composition source alone when the brand fixed colour and type), the visual concept and three transformations, any font stand-in, any step that fell back or was skipped, and anything that still fails the check.

For a later change, work from the saved decisions and redo only the steps the request changes.
