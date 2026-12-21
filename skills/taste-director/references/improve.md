# Taste Director — Improve an Existing Page

Use this playbook when the user already has a page and asks to improve it: make it better, fix it, polish it, clean it up, or "improve my homepage". Start here right after step 1 in `taste-director`'s `SKILL.md`. If they ask for a new look, a redesign or a rebrand instead, use `references/website.md`.

The page is the client's work, and most of it already works. Your job is to find what is weak and fix that, using references only for the weak parts. A page that looks different but has lost what worked is a worse page.

## 2. Read the page as it is

- Open the page at 1440 and 390 px and take full-page screenshots. If you only have its files, serve them locally first.
- Its colours, typefaces, logo, photos, corner shapes and copy are the client's identity (step 1, case 1): they stay. So do its sections and their order, unless one of them is on the list below.
- List every fact the copy states: names, numbers, places, clients, prices, terms, contact details. Each one stays word for word, and you add none the page does not state.

## 3. List what holds it back

Write `research/decisions.json` with `improve_targets`: at most six, the ones that matter most to a visitor deciding whether to get in touch or buy. Each names the section, the problem and what a fix must achieve. Look for two kinds:

- **What the page fails to do as a homepage.** On the first screen, can a visitor tell what the company does and for whom, and see one clear next step? Is the proof (clients, numbers, quotes, examples) where a buyer looks for it? Do the sections come in the order a buyer asks their questions? Is a section filler that says nothing specific?
- **What is broken or rough.** Placeholders, typos, a main action that is hard to find, cramped or uneven spacing, text that is hard to read, parts that don't match each other, a section that fails on a phone.

"Looks dated" or "could be more modern" is not a problem. A section with no problem is not on the list.

## 4. References for the weak sections only

Follow `taste-search`, with one search per target, all `media_type: "website"`, `top_k: 6`:

- **The query names the client's kind of business and what the section has to do**, for example `"hero with a quote request form for an event planning company"` or `"pricing table for accounting software"`. No style words.
- **Add the page's look when you can:** pass a small screenshot of that section of the client's page (a JPEG at most 600 px wide) as `image_b64`, so the results are close to the page in look as well as in business.
- **Choose on purpose, not by chance:** open the results and keep the one that best solves that target's problem in a way that fits the page. Write down what it does that the page doesn't.

Skip the moodboard, the layout, colour and type sources, and the transformations of `website.md`: the page is the source.

## 5. Fix what the list names

- **Fix each target fully,** the way its reference solves it: rewrite a headline that doesn't say what the company does, reorder sections, merge filler into one strong section, add a section the page needs (how it works, proof, a contact form), or rebuild a section's layout. A fix the visitor wouldn't notice is not a fix.
- **Keep the brand:** its colours, typefaces, logo, corner shapes and photos, so the page is still clearly the client's. Sections that are not targets keep their look.
- **Copy:** new words may only restate what the page already says, in clearer terms. Never drop a fact from the list in step 2 and never invent one (prices, terms, response times, stats, client names, quotes).

Build it as `website.md` step 6 asks (a real responsive page, with `index.html` and `style.css`), with the client's own images.

## 6. Check and deliver

Check at 390, 768, 1024, 1280 and 1440 px, as in `website.md` step 8 (overflow, clipped text, broken images, fonts loaded, contrast), with at most one correction pass. Then put the new page next to the old one, section by section:

- every target is fixed, visibly;
- the brand is unchanged and the sections that were not targets keep their look;
- every fact from step 2 is on the page.

Deliver the page, `research/decisions.json` and a short note: each target, what changed and which reference it came from.
