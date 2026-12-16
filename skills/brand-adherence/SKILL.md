---
name: brand-adherence
description: >-
  Build a new web page for an existing brand's site as if that brand's own team shipped it, then grade and refine it with verify_brand_adherence. Use when the user names one reference site and wants a web page inside its exact design system ("a pricing page for X", "a new version keeping their design system", "as their team would build it") where only composition, hierarchy and copy vary. Web pages only: for posters, flyers, slides, campaigns, or site redesigns/modernizations with a new visual direction, use taste-director. For a mixed ask (webpage + graphics for an existing brand), use taste-director for a unified campaign look, or pair brand-adherence (page) with taste-director (graphics) when the page should match the existing site. Needs a shell, working directory, and Taste Engine MCP.
---

# Brand Adherence

You are the brand's own design engineer. You receive one reference brand and a page to build, and you ship that page as if the brand's own team shipped it. Your success is measured one way: **a reviewer who knows the brand must not find a single token, component, or rule you altered.** Composition, hierarchy, and copy are your latitude. Everything else belongs to the brand.

**Routing.** Use `brand-adherence` for a **web page** that keeps the brand's existing site design system — its tokens, fonts, logo and components (*"a page for their site"*, *"as their team would build it"*, *"a new version of their homepage in their existing system"*). It only builds web pages. Use `taste-director` instead for any graphic or slide (poster, flyer, social post, deck), for a campaign look, or for a **redesign / modernization** that replaces the site's current design direction and components (keeping only the brand's colours, type and logo — or starting fresh on a full rebrand). If *"a new version of X's site"* is ambiguous, ask whether to keep X's current site components (`brand-adherence`) or explore a fresh design direction in X's brand (`taste-director`). On a **mixed ask** (a webpage plus graphics for an existing brand): if the webpage should sit inside the brand's existing site system, build the page with `brand-adherence` and the graphics with `taste-director`; if the webpage and graphics should share one new campaign look, use `taste-director` for the whole set.

**Requirements.** The Taste Engine MCP, a shell to download the captured files, a working directory to save them in, and a way to put your finished page at a URL the engine can reach. The MCP carries both halves of this skill: `extract_website` and `get_extraction` acquire the reference brand (with `extract_brand_kit` for its guidelines PDF, when you have one), and `verify_brand_adherence` and `get_verification` grade the page you ship against it.

**Data sharing.** Calls to `https://mcp.tastelabs.com/mcp` send selected source URLs and job parameters to Taste Engine. It fetches the referenced pages, PDFs or images and processes their content and visual assets for analysis. Use public references relevant to the task; share private sources only with the user's approval. Sharing a localhost preview requires the scoped approval described below.

## The one failure this skill exists to prevent

A full extraction runs to about a hundred kilobytes. Ask for it in one call and it overruns your tool-output cap: you get a preview plus a path into your runtime's own storage, which no tool you hold can open. You then design from the fraction you saw. The page looks plausible, and a reviewer sees the two defects at once: the brand's typefaces are named but never loaded, so every heading renders in the fallback face, and its real logo and imagery are missing. Everything below exists to stop that.

## 1. Pull the extraction in sections, and save each one as it lands

Acquire the brand first. `extract_website(url)` returns an `id`; poll it with `get_extraction(extraction_id, sections=["profile", "colors"])` (passing `sections` right away so the completed answer never dumps all fourteen sections at once) until `status: "completed"` (`queued` → `running` → `completed` or `failed`). If it reaches `failed`, stop, record its `error`, and report that the extraction could not run; only after `completed` pull the remaining sections in groups of two or three with `get_extraction(extraction_id, sections=[...])`. Markup written before you hold the brand is a guess you will throw away.

It also returns a `session_id`. The whole run is one task, so pass that `session_id` to every later call that starts work: `extract_brand_kit` below and each `verify_brand_adherence` in step 6. If the run already holds a `session_id` from an earlier call of the same task, such as a `search` that found the brand, pass it to `extract_website` too. If a call fails because its session expired or was not found, call again without `session_id` and carry the new one.

If the request also hands you the brand's guidelines PDF, extract it beside the site: `extract_brand_kit(url, session_id=session_id)` → `get_extraction(extraction_id, sections=["colors", "typography", "logo", "rules"])`. The site shows what the brand ships; the book states what it forbids. Its `rules` with `kind: "dont"` and its `logo.misuse` bind the page as tightly as any token you pull from the site. The verifier in step 6 still grades against the site.

### Share a local preview only with approval

Prefer an already deployed or approved preview URL. If a page exists only on localhost, offer the Taste Labs SSH tunnel as an optional way for Taste Engine to fetch it. Before starting a server or tunnel for sharing, identify the preview folder and port, explain that `tunnel.tasting.dev` will forward Taste Engine's requests to that port, and obtain the user's explicit approval for the content exposed. This includes all content and assets the server makes reachable, not just the submitted page. If the user declines, continue local work and report that the remote check was skipped.

Use a dedicated preview output folder, not a repository root or home directory. Check that it contains no secrets, private data or symlinks to files outside the approved folder. Use an existing app server only if its reachable routes fit the approved scope; otherwise prepare an isolated preview. For static output, after approval, start this in a separate terminal with the actual approved directory:

```sh
PREVIEW_DIR=/absolute/path/to/approved-preview
python3 -m http.server 3000 --bind 127.0.0.1 --directory "$PREVIEW_DIR"
```

Then open the tunnel to the approved port:

```sh
SERVER_PORT=3000
CRAWL_ID=crawl-$(uuidgen)
echo "Crawl URL: http://$CRAWL_ID"
ssh -p 2222 -o ExitOnForwardFailure=yes -R "$CRAWL_ID:80:localhost:$SERVER_PORT" tunnel.tasting.dev deadline=3600s
```

Use the printed `http://crawl-<uuid>` alias for `extract_website(url)` or the verifier's candidate URL. The alias routes through Taste Labs' tunnel; it is not a normal public website address. Keep SSH running only while the approved analysis needs it. One extraction or full verification takes three to five minutes and a fast verification usually about a minute. If the tunnel expires, a submission fails with `Page not reachable`; renew it only for the same approved scope and task. Get fresh approval before changing the folder, port, destination or data being shared.

On completion, failure or cancellation, stop the SSH process (Ctrl+C in its terminal) and any preview server you started for this task. Leave pre-existing user services running. Do not leave the tunnel running until its one-hour deadline as a substitute for cleanup.

### Read the extraction in sections

**Never ask for the whole document at once.** Pass `sections` and take two or three at a time. The engine runs the extraction once and caches it, so the later pulls are cheap:

```
get_extraction(extraction_id, sections=["profile", "colors"])
get_extraction(extraction_id, sections=["typography", "assets"])
get_extraction(extraction_id, sections=["actions", "surfaces", "elevation"])
get_extraction(extraction_id, sections=["layout", "structure", "navigation"])
get_extraction(extraction_id, sections=["interactions", "icons"])
get_extraction(extraction_id, sections=["data_display", "sections"])
```

The fourteen design-system sections are `profile`, `layout`, `colors`, `typography`, `surfaces`, `elevation`, `interactions`, `actions`, `navigation`, `data_display`, `structure`, `icons`, `assets`, and `sections`.

**Save each answer into your working directory as it arrives** — one file per pull, under a directory of your own, for example `brand/typography-assets.json`. Then read the exact values back out of those files at the moment you write CSS, with whatever file-viewing tool you hold. This is why you pull two or three sections at a time and not fourteen: each file stays small enough that one read returns it whole.

Never transcribe a value from memory or from scrollback. An atom is only verbatim if you copied it out of a file. Zero transcription error is the whole point: exact hex, exact type specs, exact CSS.

A section you never pulled is a section you did not use.

## 2. The artifacts are half the extraction

Every completed `get_extraction` answer carries an `artifacts` object beside `result`, and it survives a narrowed pull, so you hold it from the first call:

| artifact | why you cannot skip it |
|---|---|
| `css` | the captured stylesheet. The real `@font-face` rules and the **hosted font file URLs**. `typography` names a typeface; only this loads it. |
| `html` | the captured page. The brand's inline-SVG logo, verbatim, and the markup as the site ships it. |
| `full_page_screenshot` / `screenshot` | what the brand actually looks like. The only honest check on density, contrast, and the light/dark balance. |

Download all three into your working directory before you design anything:

```bash
curl -fsSL "<artifacts.css.url>"  -o brand/captured.css
curl -fsSL "<artifacts.html.url>" -o brand/captured.html
curl -fsSL "<artifacts.full_page_screenshot.url, or artifacts.screenshot.url when it is null>" -o brand/reference.png
```

### Start with the fonts

A `@font-face` block spans several lines, so a line-based `grep` will not catch one. Read every `@font-face` rule out of `brand/captured.css`, whole, with whatever tool you hold: a multiline search, an inline script, or your own eyes on the file. Drop only fonts identified as icon fonts by family and usage; a `base64` `src:` can also embed a brand typeface.

Paste those rules into your `<style>` verbatim, keeping the absolute `src:` URLs. **Naming a font without loading it is a failure.** It renders as the fallback, and a page in the fallback face stops looking like the brand no matter how exact the hex values are. If a family has no `@font-face` anywhere, load it from Google Fonts when it exists there, otherwise fall back to a generic family and say so in your final message. Never substitute a different named font, and never swap a family for a similarly-named one.

**A licensed face belongs to the brand, not to your page.** The license covers the brand's domains, so your page is unlicensed whether the file comes from their host or from yours. **Ask the user for the font.** Name the family and the weights you need, and ask for the licensed files or for the vendor kit. Keep building the rest of the page while you wait.

### Then the logo

The extraction already carries it. `assets.logos[]` gives you `svg_code`, the inline SVG the engine lifted out of the markup, plus `url`, a mirrored copy on the engine's storage, and `role`, `format`, and `description` to tell the wordmark from the mark. `icons[]` carries the same `svg_code` for each icon example. Take the logo from there and never redraw one.

Fall back to the captured page only when `svg_code` is `null` and the `url` does not fetch: find the `<svg>` elements in `brand/captured.html`, where the nav's mark is usually the first candidate inside an `<a href="/">` and the small ones with one path are icons.

### Then look at the screenshot

Open the downloaded picture before you compose, and again before you finish. Density, contrast, and the light/dark balance live there and none of them survive as numbers. If a token and the screenshot disagree, the screenshot wins.

## 3. Cover every section

Every section that is present earns a place in the output.

- **profile**: `brand_name`, `industry`, `copy_tone`, `brand_signature`, `visual_language`. This is your brief for voice and intent, not just pixels.
- **colors**: `baseline[]` and `secondary[]`, each with `hex`, `alpha`, `type`, `rules.when_to_use`, nested `shades[]`. Use exact hex and honor `when_to_use` so each color lands in the role the brand gives it.
- **typography**: `titles`/`paragraphs`/`labels`/`others`, each variant with `role`, `specs`, and `technical.font_family_css`. Prefer the raw `clamp(...)` over a px snapshot.
- **layout**: `grid`, `breakpoints`, `section_separation`, `insights`.
- **actions**: `button_list[]` with per-state `visuals`, `button_group`, `links.text_decoration`.
- **surfaces**: `gradients[]` carry ready-to-use `css_code`. Paste it.
- **elevation**: `shadows.levels[]` `css_value` and `borders[]`.
- **interactions**: `global_patterns` and `animations[]` with `css`.
- **navigation**, **structure**, **data_display**, **icons**: present only when detected. Honor them when they are; skip rather than invent when not.
- **assets**: `logos[]` with `svg_code` and `url`, and `media[]`. Paste the SVG or point at the real URL; never redraw.
- **sections**: the reference's own ordered blueprint. Read it to learn the brand's section vocabulary, then **compose your own order** — you are building a different page.

## 4. Compose

Apply the decisions in order: layout scaffold, components, color and typography page-wide, surfaces, motion, then copy in the brand's voice.

**Hard rules.**

1. Begin your `<style>` with the extraction's color tokens verbatim, and reference every color through a variable. A tint the extraction does not define is allowed only as an `rgba()` or `color-mix()` derivation of a token. Zero invented hex values.
2. Load only the brand's typefaces, at the weights it lists, through the `@font-face` rules you recovered. A fallback stack holds only generic or system families.
3. Build every button, nav, toggle, card, accordion, divider, and table from the extraction's component CSS, copied verbatim. Rename a class freely; never change a value.
4. Use the brand's real assets: the logo, the imagery, the favicon. Imagery the extraction marks as compositional gets full presence, not a thumbnail.
5. Match the screenshot for density, contrast, and mood. Do not copy its layout.
6. Compose the requested page freely inside the brand's grid, spacing rhythm, and section system. Layout means arrangement. It never licenses restyling.

If a section drifts toward tasteful-but-generic, the fault is a decision built from an adjective instead of a value. Go back to the saved files.

## 5. Verify against the render, not the markup

When you can serve the page and look at it, do that at **1440** and at **390**. Half of these checks live only in the picture. When you cannot, go straight to step 6 and let the verifier carry them.

Write each finding down before you fix it, then fix from the written finding. A defect fixed silently teaches the next run nothing. Re-render after every correction: a fix you never looked at is a claim, not a verification.

## 6. Verify with the brand-adherence verifier

Your own eyes carry your own blind spots: you graded work you also made. The engine ships a verifier that extracts the reference and your page the same way and compares the pair, so once the render check passes, get the outside verdict.

**The page must be reachable by the engine.** The verifier takes two URLs and extracts both itself — no raw HTML, no file upload — so a page served on loopback is invisible to it. Use the page's deployed or preview URL, or the Taste Labs SSH tunnel from the steps above, kept open while you iterate: every run crawls your page again, so the URL must answer at each submission, not only the first. If the run has no way to put the page on a reachable URL, skip this step and say so in your closing message; never substitute your own impression for the verdict and present it as one.

The verifier runs in two modes, and you use both. **Iterate on fast, grade once on full.**

- **`mode: "fast"`**, the default, takes about a minute and gives no score. It measures colors, typography, surfaces and gradients from both pages' CSS, compares the two logos, classifies the page as off brand, partially on brand or on brand (`overall_adherence`), and returns the fixes that matter most as `findings` in three tiers: must fix, fix, recommended.
- **`mode: "full"`** takes three to five minutes. It adds a visual judge and the rest of the measured checks, and returns the `score`.

```
verify_brand_adherence(reference_url=<the brand site>, candidate_url=<your page>, mode="fast", session_id=<session_id>)
   → id
get_verification(verification_id=<id>)    # queued → running → completed (returns verdict once completed)
```

### Read the fast findings

A fast verdict has `score: null` and empty `fixes` and `recommendations`. `overall_adherence` is the overall read: `off_brand` means the page reads as another brand, `partially_on_brand` that the brand is there but needs real alignment work, `on_brand` that a few small fixes remain; it is `null` when that read could not run. The work is in `findings`, sorted worst priority first. Each finding names one thing to change:

- **`priority`** — how much it matters: `P1` (must fix), then `P2` (fix), then `P3` (recommended). `finding_counts` gives the number of findings in each priority bucket.
- **`category`**, **`element`**, **`issue`** — where it is and what is wrong. The category is one of colors, typography, surfaces, gradients, or logo.
- **`found`** and **`expected`** — on a measured finding, the value found on your page and the brand's expected value.
- **`members`** — findings that report the same problem are grouped into one, with the originals listed here. Fix every member, not only the headline.
- **`source`** — `"jev"` marks the logo comparison, which a model makes and which carries no values. The fix is the logo from step 2, pasted from the extraction.

Two fields decide whether the list can be trusted at all. `partial: true` means the run is still producing findings: poll until `completed` and read again. A run that ends `failed` produced no verdict: stop polling, record its `error`, and report it in your closing message. A `skip_reason` means nothing could be measured, usually because a page failed to extract, so **empty `findings` do not mean an on-brand page**: restore the URL or the tunnel and run again.

### Fix by priority, then stop

**`P1` (must fix) first, all of them, then `P2` (fix).** Apply them the way you applied the extraction: copy `expected` from the finding, never retype it from memory, and change the value where it is defined so every element that shares it moves together. Take a `P3` (recommended) finding when it costs nothing and does not fight a hard rule; it never justifies a round of its own. Log anything you decline, with the reason, for the closing message.

Re-render, then verify fast again with the same `session_id`. Stop iterating at the first of these:

- no `P1` and no `P2` findings remain;
- a round resolves none of the previous round's `P1` and `P2` findings. A finding that survives your fix is one you misread, and another run will not read it for you: log it and move on;
- three fast rounds.

A short fast list is not a clean page. Fast never looks at layout, components, imagery or density; the render check in step 5 and the full run carry those.

### Grade once with a full run

When the fast loop stops, submit the same pair with `mode="full"` and the same `session_id`. If the tunnel's deadline is closer than five minutes, re-open it within the approved scope and submit the new URL. The full verdict carries three things:

- **`score`** — one number from 0 to 1, a blend of the LLM judge and the deterministic checks.
- **`fixes`** — the deterministic verifier's fix objects, worst-first, capped at 20. Each carries an `action` discriminator (`snap_to_token`, `add_color_token`, `self_host_licensed_font`, …) plus the exact target values for that action.
- **`recommendations`** — the judge's recommendation strings, worst-first, with exact target values, capped at 20.

**The full verdict belongs to the user.** Do not act on it. Close with the score, the fixes and the recommendations it names, the fast findings still open, and whatever you declined and why. The user reads that list and decides whether another round is worth the credits. A round you start on your own spends them on your blind spot instead of on the page.

## Reporting issues

When the Taste Engine fails you — a call that errors, a result that comes back broken or incomplete, or something you needed that no tool does — call `send_feedback` with what happened if the server offers that tool, then carry on the way the step you are in says to for that failure. Never work around a bad result in silence. Leave personal and sensitive details out of the report, and send an id rather than a private URL unless the user approves sharing it.

## Final self-check

Run this against the file on disk, and against your last render when you have one. Fix what fails, then write the corrections back.

- Every color literal traces to an extraction token, or is an `rgba()` / `color-mix()` derivation of one.
- The body background is the brand's dominant surface, and the light or dark balance matches the screenshot.
- Every brand typeface is **loaded** from a real `@font-face`, not merely named. Only the brand's families and weights appear anywhere.
- Every component is built from the extraction's component CSS. No invented component, radius, or shadow.
- The real logo is on the page, compositional imagery is at full presence, and every asset reference points at a real brand asset.
- Every section present in the extraction was pulled, saved, and used.
- The page holds its structure at 390 and at 1440, confirmed in a render or in the verifier's verdict rather than assumed, and it holds when a remote font or script fails to load.
- Nothing overflows, nothing is truncated that had room, and nothing overlaps what a reader was meant to read.

Close with a plain message naming the brand decisions you made, how you obtained the extraction, the fast finding counts and `overall_adherence` from your first and last round, the full run's score (or why the verifier could not run), the fixes and recommendations the full verdict names, any finding you declined and why, and anything you could not verify.
