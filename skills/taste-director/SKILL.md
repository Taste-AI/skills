---
name: taste-director
description: >-
  Design and build something new from Taste Engine references — web pages (references/website.md), web app screens and flows (references/webapp.md: onboarding, settings, dashboards, any product UI) or fixed-canvas graphics and slides (references/graphic.md: posters, flyers, decks, covers, social posts). Use for any new creative direction, site redesign/modernization, campaign, or graphic/slide, even if the user doesn't ask for references or a moodboard. When the client has an existing brand, it resolves that identity first to lock colours, type and logo while taking layout and visual concept from outside references (not copying existing site components). For a web page inside an existing site's exact design system ("a page for their site", "as their team would build it"), use brand-adherence. For a mixed ask (webpage + graphics), use taste-director for one campaign look or pair both skills when the page matches the site. References only: taste-search.
---

# Taste Director

Do every step, in order. Every step is required: a design built without references, a moodboard, extracted colours or a final visual check is not done.

**Routing.** Use `taste-director` when you are creating something **new** — with no existing brand, for a campaign/graphic/slide, or for a **redesign / modernization** of an existing website that replaces its current design direction and components (keeping only the brand's colours, type and logo via step 1 — or starting completely fresh on a full rebrand). If the user asks for a **web page** that keeps an existing brand's site design system (*"a pricing page for X"*, *"as their team would build it"*, *"a new version of their homepage in their existing system"*), hand off to `brand-adherence` instead — it reuses the brand's exact site components and verifies against the live site. If *"a new version of X's site"* is ambiguous, ask whether to keep X's current site components (`brand-adherence`) or explore a fresh design direction in X's brand (`taste-director`). On a **mixed ask** (a webpage plus graphics for an existing brand): use `taste-director` for the whole set when they should share one unified campaign look; if the webpage must match the brand's existing site system, build the webpage with `brand-adherence` and the graphics here.

Work in the project folder: every file path below is relative to it.

## What you need

The Taste Engine MCP (`search`, `get_search_result`, `get_deck_slides`, `get_webapp_flow_steps`, `extract_website`, `extract_brand_asset`, `extract_brand_kit`, `get_extraction`, `list_brands`, `get_brand_foundation`, `send_feedback`, `get_skill` — including `taste-search`), plus optionally a browser or screenshot tool (for visual checks) and Python + Pillow (for `scripts/find_images.py` and slicing/sampling images). None of those local tools are hard requirements: where one is missing or scripts cannot be run, use the fallback the playbook gives, or skip only that part and say so when you deliver.

**Sessions.** Run your first Taste Engine call alone so it returns a `session_id`, then pass that `session_id` into every later call of the task that accepts one — do not fire two initial searches in parallel before you have a `session_id`, or the run splits into two sessions.

## 1. Read the request, resolve the client's identity and pick the playbook

- **Fill the gaps yourself.** Infer missing context about the client and note the assumptions that matter. Don't settle on a look before you have seen references.
- **The request wins.** Carry every explicit requirement and prohibition through to the build. Where the request and a reference disagree, follow the request.
- **The client's own material is their identity, not a reference.** A logo, a brand book, their photos or their current site are used as given. If it fixes their colours or their fonts, those are the palette or the fonts, and you skip extracting that part from a reference. References decide only what that material leaves open.
- **Supplied references replace the search.** If the user gave you references (image files, screenshots, links, or a folder of them), use exactly those: open every one (take a screenshot of each link) and keep them all. Search only for a source they cannot fill. If the user said which reference is for what, follow that and skip comparing three directions.
- **"Make it look like X."** When the user names a site, a brand or a style for the piece to resemble, X is the target, not one reference among many. Record it in `research/decisions.json` as `look_like` (`{"x": ..., "kind": "site"}` or `"style"`).
  - **A site** (a URL, or a brand whose site you can name with confidence): it is a supplied reference that gives layout, colour and type. Extract it with `extract_website(url, sections=["colors", "typography"])` and build from its full-page screenshot. Skip the choice by chance, the one-source-per-role rule, the bans on the source's own colours and its trick, and the transformations: change only what the client's content needs. Search only for what X can't give (images, or a role the user assigned elsewhere).
  - **A style** (Swiss editorial, brutalist, a modern developer-tool site): keep the style's words in every query, the deeper ones included. Cross out results that don't show the style; a result that shows it may give more than one of layout, colour and type. The playbook's cross-out lists, its transformations and "Avoid AI tells" give way to anything the style itself uses (a black-and-white palette, numbered sections, a centred headline over two buttons).
  - **"Like X, but …"**: X sets every part the user doesn't change. List each change in `look_like.but` (`[{"part": "colour", "asked": "warm and light"}]`); a part can be colour, type, layout, mood, imagery, density or anything else they name. A part they changed takes nothing from X. If they gave an exact value (a hex, a font, "black and white"), use it. Otherwise search for that part alone, as the playbook searches for its role, in their words for the change (`"warm light palette"`), and pick the result that sits best with the rest of X, not one by chance. Apply only as much as they asked: "a colour" is one accent on X's colours, not a new palette. Where the change and X conflict, the change wins. The final check confirms both: the change shows, and the rest still reads as X.

### Resolve the client's identity before any search

Name the client: the company, product or person the piece speaks for. A piece about a company's feature, launch or event belongs to that company ("slides for Acme's new search feature": the client is Acme, not search). Then take the **first** of these that applies, and record it in `research/decisions.json` as `client_identity` (`"supplied"`, `"saved_brand"`, `"extracted"` or `"none"`, with the brand id or extraction id, or the reason for `"none"`):

1. **Supplied.** The user gave you brand material (a logo, colours, fonts, a brand book, their site): use it as given. To read exact values from a supplied site or brand-book PDF, run `extract_website(url, sections=["colors", "typography", "brand_assets"])` or `extract_brand_kit(url)`.
2. **Saved brand.** Call `list_brands` (free) and look for the client by name. If it is there, read it with `get_brand_foundation(brand_id)`. An empty list only means no brand has been saved in this account yet: it never means the client has no brand.
3. **Extracted.** The client is a real company or product with a website (named in the request, or one you can identify with confidence; never guess a URL): run `extract_website(<their homepage>, sections=["colors", "typography", "brand_assets"])` and read it with `get_extraction`. This can be your first Taste Engine call: carry its `session_id` on.
4. **None.** The client is invented, unnamed or brand new, or the user asks for a new look. References decide everything.

If a case-3 client extraction fails or returns something that is not their site (an error page, a cookie wall), ask the user for brand material if you can ask; otherwise continue as `"none"` with that reason, and say so plainly when you deliver. If extraction of supplied material (case 1) fails, keep every role the user directly supplied, record which roles could not be extracted, and fill only those open roles from references (or ask the user).

**What a resolved identity fixes** (cases 1 to 3 — track each role separately and fix only the roles the identity actually provides; e.g. a logo-only upload fixes the logo while colours and type stay open):

- **Colours (when fixed by the identity):** the brand's colours, hex values unchanged, in the brand's own roles and proportions (its most-used ground stays the ground, its accent stays the accent). A site's extracted colours are its interface colours and can miss the brand's signature colour when that lives only in the logo: look at the logo and brand assets, and take that colour from them. Skip the playbook's colour source.
- **Type (when fixed by the identity):** the brand's typefaces. If one is not an open font you can load and the user has not supplied its files, use the stand-in the extraction names or the closest open font, and record both names: never hotlink a commercial font. Skip the playbook's typography source.
- **Logo (when present):** the brand's own logo file, as given: never redrawn, recoloured or typed out in a look-alike font, and only on a background its rules allow.
- **Brand assets sit beside the references.** Put the logos and any finished pieces the extraction captured (social cards, posters, billboards) on the moodboard next to the search results. If one of them is a finished marketing piece with a direct image URL, you may run `extract_brand_asset` on it to see how the brand itself sets type and places its logo.
- **References decide everything the identity leaves open** — always layout or composition and the piece's one visual idea, plus colour or typography whenever the identity did not fix them. Choose references for those open roles alone, and ignore reference palettes or fonts for roles the brand fixes. Wherever a playbook says the client "supplied" brand colours or fonts, or mentions the client's own brand material, a resolved identity from any of cases 1 to 3 counts for the roles it fixes.

Now read **one** playbook below and follow it completely. If the skill is installed locally, the file is next to this `SKILL.md`; if you read the skill through the Taste Engine MCP, fetch it with `get_skill(name="taste-director", path="<path>")`:

- **Web page** (website, homepage, landing page, shop, portfolio, marketing page): read **`references/website.md`**.
- **Web app** (the screens inside a product: onboarding, settings, a dashboard, a checkout, any task flow): read **`references/webapp.md`**.
- **Single-frame graphic or slide** (poster, flyer, slide, cover, social post, invitation, card — any fixed-size canvas with no scroll): read **`references/graphic.md`**.

## How extractions run (shared)

The playbooks extract real colour and typography values with the Taste Engine rather than guessing by eye (from the client's own brand when step 1 resolved one, from references otherwise):

- Call `extract_website(url, sections=[...])` with a website's page URL, or `extract_brand_asset(url)` with a graphic search result's `image_url` or an individual slide's `image_url` / `cover_url` / `best_slide_url` (it must be a single direct HTTPS image file — never a webpage or a deck's `overview_url` contact sheet). Both return an extraction `id`. If a brand asset extraction fails with `error.code` `NOT_A_BRAND_ASSET`, don't send that image again: use another result.
- Poll and read with `get_extraction(extraction_id)` — check only the ids that are not finished yet, between other work and not in a loop, until `status` is `"completed"`. Once `"completed"`, the same response returns `result` and `artifacts`.
- An extraction has failed if it errors, is refused, has `status: "failed"`, is still running when the rest of the planning step is done, or returns something that is not the reference you chose (an error page, a cookie wall). Then use the fallback the playbook gives.

## Reporting issues

When the Taste Engine fails you — a call that errors, a result that comes back broken or incomplete, or something you needed that no tool does — call `send_feedback` with what happened if the server offers that tool, then carry on with the fallback the playbook gives. Never work around a bad result in silence. Leave personal and sensitive details out of the report, and send an id rather than a private URL unless the user approves sharing it.
