# Taste Director — Web App Playbook

For product UI: the screens inside an app (onboarding, settings, a dashboard, a checkout, any task a signed-in person does). A landing or marketing page is a web page: use `references/website.md`. Start here right after step 1 in `taste-director`'s `SKILL.md`.

- **Build the whole product,** not only the task the request names: how a person gets in, what they see the first time, where their things are kept, their account.
- **It is a desktop web app:** a browser window on a laptop or desktop, pointer and keyboard, often for a long while. Build no phone version. From flows that come from phone apps take the content and its order, never the layout or the interaction.
- **Ideas come from the flow library.** Searching is cheap: whenever you are about to decide something from memory, look first at how three or four real apps did it. A whole product usually takes twenty searches or more.
- **Until step 5 read references as wireframes:** what is on the screen, where, how much room it takes, how a person moves. Ignore how it looks.

## 2. Search the topic and plan the app

Read the `taste-search` skill and follow it, carrying the first call's `session_id` into every later call. Searches in steps 2 and 3 use `media_type="webapp_flow"`.

**Who is at the screen.** Write first in `research/decisions.json`: who opens the app and who else uses it, on whose device and where, how often and for how long, what they were just doing and what they do when they leave; what they want to see when it opens, what they may do next, what they do only once in a while. (A recipe app: someone in a kitchen at the end of the day, laptop on the counter, who wants one answer for tonight and not a library to browse.) Search for apps made for a similar situation. Then write, for each fact, one thing it changes: something an ordinary app of this kind has and this one does not need, or the reverse. Look at the first screen first.

**Then search the app itself:** four or five broad searches in plain words without style words, two or three on the topic (`"cooking"`, `"meal planner"`) and the rest on what surrounds it (`"sign up"`, `"onboarding"`, `"account settings"`).

- Ask for four to six flows in every search (`top_k`), here and in step 3.
- Look at each result's `matched_step.image_url`, `name`, `summary` and step titles, and no more: do not open overviews or call `get_webapp_flow_steps`, except as step 3 says.
- Keep what surprises you in a good way: an app organised differently from what you would have built.
- Read for architecture: main areas, the home screen (the app's first screen, not a landing page), ways to move around, the flows and sections these apps offer, and what comes before and after the main task (sign-in, first run, empty states, saved items, account).

**After each search and before the next,** add it to `searches` in `research/decisions.json`: the query and every flow returned, with its `id`, marked `kept` (what its picture shows that you will use, and why this one) or `passed` (a few words on why). This covers steps 2 and 3.

**Draft the plan** in the same file:

- the content the app needs; its sections, what each shows and leaves to the others;
- the flows, start to end: for each step, what is already chosen on arrival, the one decision it is for, and what is left for later;
- for each flow, section and surrounding part: what an ordinary app does there, and what this one does given who is at the screen (the same, changed, or nothing), with the reason. "An ordinary app has it" is no reason to keep it; "it is only a demo" is no reason to drop it. Sign-in is one way to begin among several.

If the user supplied references, plan from those and search only for what they leave open.

## 3. Search each view and answer its questions

For each view of the plan, the surrounding ones included, search again in broad words for that one thing (`"select ingredients"`, `"recipe detail"`). Write in `research/decisions.json` the questions the view raises and your answers: what content it shows and how, how a person enters or picks things, what happens after. For the recipe app:

- **Content:** which sections are there, and what does each show? How are recipes, menus and ingredients shown?
- **Input:** how does a person say what food they have: typing, a filter, a dropdown? Are the chosen ingredients a picture, text or something else? Are there categories, and how does a person move through them?
- **After the input:** can they choose a cuisine? How are the options browsed? How much is said about a recipe, and when?

**What a click opens comes from a reference too.** For every action that opens something, search for the action (`"save a recipe"`), or read the steps around the click in a kept flow with `get_webapp_flow_steps`: three at most. Take what the person is shown and asked, then choose the container by the kind of action, and write which, why, and what stays in sight:

- one value changes: edit it in place;
- several fields or steps: a view of its own, with its own link;
- looking at one item while the list stays in use: a side panel;
- a small choice belonging to one control: a popover on it;
- confirming something that cannot be undone, or a question that blocks: a dialog, and only then.

**Cite only what you saw.** Each answer has `from` (the flow `id`) and `seen` (what in its picture shows it). If the picture does not show it, write `"from": "own"` and the reason. Own ideas are welcome and worth as much as cited ones; search once for how others handled the moment before settling. Take answers from several results: a reference is to learn from, not to copy, and its logo and words never transfer. If an answer is open, search with other words or pass a good result's `id` as `result_id`.

## 4. Fit each view in the window

A view is one window, 1440 by 900. Before any colour or code, write for each view in `research/decisions.json`:

- **What the person came for,** in one sentence, and the content they need on screen for it, in order of importance.
- **Where each piece goes:** on screen when the view opens, behind an action (which, and what it opens), or not in this view. What the person works on needs its detail in front of them. What they only keep track of needs a small sign of its state (a number, a mark, a word), with the detail opening when they turn to it. Detail shown before it is wanted takes attention and room from what the person is doing. Having content, or width, is no reason to show it: room left over goes to what they came for.
- **The regions and their share.** Space follows importance. A good view is lightly loaded yet useful at a glance, its content spread over the whole window: no part packed while another is empty or taken by something large that says little. Labels and headings never outweigh the content they name. When something does not fit, make things smaller, starting with what matters least, before cutting content. A long list scrolls in its own frame, with enough of it in sight to be used.
- **What is already chosen.** For each flow keep a list, `carried`, of every choice made so far with its value, the way the person arrived included. For each step list every control that sets something and the one choice it sets. If that choice is in `carried`, the control comes out, whatever its form (someone who clicked Thursday in the week plan and then "add a recipe" has chosen Thursday: no day picker, not even one with Thursday preselected). The choice shows once as plain text, with one way back to change it. A decision for a later step waits. A step left with no control joins its neighbour.
- **What is already shown.** Leave out information the view already gives in another form (a count beside a short list, a sentence describing a chart), and anything whose value would change nothing the person does: how long a recipe takes matters when choosing it, not while cooking it. Each name, figure, status or action appears once in the window.
- **The window after each action:** what appears, in what container, what it covers, and what stays in sight so that the person can finish. A panel over a list leaves the list readable; a dialog asks one thing and goes away.
- **No region waiting.** Nothing is always on screen that is not always needed: no detail column waiting for a choice, no empty side list. Leave its sign, and let it open and close on demand.

Check each answer against how the references of step 3 split their window.

## 5. A brand for the interface

With the name covered, a person should tell this app from any other and from a default component kit. What the client identity (step 1 in `SKILL.md`) fixes, it fixes; the rest is yours to find, before any code.

**Look for it** in any kind of reference: websites, graphics, decks, flows. Now look at how they are drawn. Search for the feeling of the situation as well as the subject (`"warm kitchen notebook"`, `"market stall price labels"`). In each one worth keeping note:

- **colour and type:** the few colours it lives on, which carries the brand and how sparingly; the faces and what each is for;
- **surfaces and elevation:** how many levels there are, how each is told from the one under it (a tint, a line, a shadow, only space), and how what floats is shown;
- **separation:** how it keeps apart two regions, two groups, two rows, a header and its content. Count its lines: there are few, each with a reason;
- **navigation:** how it shows where the person is;
- **buttons, fields and corners:** the main, second and quiet button (fill, border, height, corner, label); a field empty, focused and wrong; how round each kind of thing is;
- **states and density:** hover, pressed, selected, disabled; the air around things and between rows;
- **icons:** how few there are, and what each marks;
- **small details** that only this reference has.

For colour and type follow `references/website.md`, without its moodboard steps: "Colour: a different source, with extracted values", "Type: a third source", "Put colour and type together", and the extraction flow in `SKILL.md`. They are two different references, and neither is a flow.

**Make it one brand, your own.** Write one sentence on what it is, in words about this client and this person (`"a cook's own notebook: paper, pencil and one tomato red, nothing glossy"`), and let every decision follow from it. No reference supplies more than a few items, and none both colours and components. Add one or two details that belong only to this brand and return on every screen (how a recipe's time is written, the shape of a tag, the way a step is numbered).

- **Separate with space.** Do what your references do for each case (regions, groups, rows, header and content): most often space and nothing drawn. A line needs a reason that a larger gap would not meet.
- **Space says something.** Close together means one thing; a wider gap starts a new thought; room around an item says it matters. Set a few sizes (inside a group, between groups, between regions), each with one meaning. Equal space everywhere says nothing.
- **The current navigation item** is never a rounded rectangle filled with a tint, the mark of a generated app. Use what your references do (weight, colour, a mark, an underline, a filled icon) or something of your own.
- **Icons** only for the few things the person would want picked out; everything else is a plain label.

Two tests: if the components could be a default kit's with another accent, it is not a brand yet; if it could be one of the references with new words, it is a copy.

Write `brand` in `research/decisions.json`: the sentence; colours and fonts with values, uses and pairs; then `surfaces`, `elevation`, `separation`, `corners`, `buttons`, `fields`, `states`, `density`, `icons` and `details`, each in values you can build from, with `from`.

## 6. Write down the decisions

Before the first file of the app, `research/decisions.json` is complete: `client_identity`; who is at the screen and what it changes; the plan; `searches`; each view's answers, containers and window (steps 3 and 4); `carried` for each flow; `brand`; and the screens to build, what stays fixed and what changes on each, and how a person moves between them.

## 7. Build

A working app: every screen reachable, every control doing what it says.

- **One viewport.** The page does not scroll. Navigation and main controls stay fixed; only the region that needs it scrolls, in its own frame.
- **Several screens,** or states the screen moves into. What a person enters changes what they see next. Actions lead to their own view, panel or step, not all into one menu.
- **Each view has one job** and one thing noticed first, which need not be the largest.
- **Use the desktop:** the window's width, a list beside its detail, tables, hover states, multiple selection, editing in place, shortcuts for frequent actions (shown as keys), a link for every view. Nothing from a phone: a narrow centre column, a bottom tab bar, sheets from the bottom, a passcode screen, one question per screen, thumb-sized controls.
- **Only the brand.** Write it as tokens in `:root` first and build every component from them.
- **Realistic content** for this client: real-looking names, amounts and dates.
- **Pictures the content needs** (products, listings, people, places) are found as "How images are found" in `SKILL.md` says, once the screens work. Small avatars can be initials on a palette colour instead. No grey block is left: `document.querySelectorAll('[data-image-slot]').length` is 0.

### Avoid AI tells

Everything under "Avoid AI tells" in `references/website.md`, and:

- a page that scrolls from hero to footer, or a whole flow laid flat on one screen;
- everything at the same weight: an icon by every label, bold figures everywhere, every region boxed, lines between every two things, a dashboard of identical cards;
- a choice already made offered again, or a fact, figure or button shown twice;
- a title, picture or figure so large that the content under it is cut off;
- a fixed region that is empty, or full of what is needed only now and then;
- a dialog for what could be edited in place or deserves a view, or the same dialog for everything;
- something that looks clickable and does nothing;
- every feature hidden in one sidebar or menu;
- filler data: round numbers, "Lorem ipsum", "John Doe".

## 8. Check (at most one retry)

Go through the built app with a screenshot tool, screen by screen. Without one, check from the source and say so.

- **The plan:** every section and flow is there, each view as decided.
- **The window:** at 1440 by 900 take each view as it opens, with each panel or dialog open, and at its fullest. Is everything on its list in sight, nothing repeated, no region empty or unneeded? Then, before reading anything on it, judge the whole picture: lightly loaded, balanced, spread over the window, the eye going first to what matters most? If not, change sizes and places and take it again.
- **The flow:** walk each one with a screenshot of every step, and hold the controls you see against `carried`. Take out any that sets something already chosen or that belongs later.
- **The viewport:** at 1440 by 900 and 1280 by 720 the page does not scroll and each scrolling region does.
- **Controls, layers and navigation:** click everything that looks like a control. Every dialog confirms or blocks. Every opened layer names the reference in which you saw it, or `own`: say both counts when you deliver. Every screen can be reached and left. Nothing is a phone pattern.
- **Separation and icons:** on three screenshots count the lines and the icons, and remove each one without a reason. The distances alone should tell what goes with what.
- **The brand:** three screenshots side by side are drawn the same way, carry the brand's details and pass the two tests of step 5.
- **Colour, type, reading and AI tells:** as step 8 of `references/website.md`, plus the tells above.

Fix what fails in one pass, check once more, record the results in `research/decisions.json` and stop.

## 9. Step back and use it

Put the plan aside and be the person of "Who is at the screen", who has never seen it. Write in `research/walkthrough.json`:

1. **Four to six tasks** in their words, each with a start and an end ("find something to cook tonight with what is in my fridge"). One is the first time they open the app; one is a change of mind half-way.
2. **Do each one** from the app's first screen, click by click with the screenshot tool, clicking only what is in sight. If you need the code to find the next step, that is a finding.
3. **At every screen ask:** is what I want here, in sight? What do I not need now? What is missing, or must I remember or guess? Did the click do what I expected, and can I go back without losing what I entered? What would I do next, and can I?
4. **At the end:** did I get what I came for, and which steps could go?

Do not fix or excuse anything while you walk. Then be the builder again: take out what is surplus, put what is missing where the person looked for it, repair what made no sense, all in one pass. Walk the changed tasks once more, write what you changed for each finding and what you left and why, and stop.

## 10. Deliver

Give the user what you built, `research/decisions.json` and `research/walkthrough.json` (and `research/images/credits.json` when images came from a web search or the image script), with a short note: the client identity and its source, the references and what each gave, the colour and type sources with links, any replaced font, any skipped step and anything that still fails. For a later change, work from the saved decisions and redo only the steps it touches.
