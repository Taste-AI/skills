# Taste Director — Web App Playbook

Use this playbook for product UI: the screens inside an app (onboarding, settings, a dashboard, a checkout, any task a signed-in person does). A landing or marketing page for the same product is a web page: use `references/website.md`. Start here right after step 1 in `taste-director`'s `SKILL.md`.

Build the whole product, not only the task the request names. A request such as "an app that suggests recipes from what is in the fridge" names the main task; the product around it is yours to plan: how a person gets in, what they see the first time, where their things are kept, their account. This playbook does not decide the screens for you: it gives you real apps to learn from, so that what you build is coherent, original and works as an app.

It is a web app: a person uses it in a browser window on a laptop or a desktop, with a pointer and a keyboard, often for a long while. It is not a phone app shown large, and for now it has no phone version: build for a desktop window only. Some of the flows you find come from phone apps: take from them what content there is and in what order, never the layout or the way of interacting.

The flow library is where your ideas come from, and searching it is cheap: a search costs next to nothing and comes back in seconds. Use it the way a designer looks through other products before drawing anything, for four things: what apps like this one offer (their flows and their sections), how they lay a view out, how they handle each moment a person goes through, and what a click opens. Whenever you are about to decide something from memory, search first and look at how three or four real apps did it. A whole product takes many searches, usually twenty or more, and there is nothing to gain from making few.

Read every reference here as a wireframe: what is on the screen, where it sits, how much of the window it takes and how a person moves. Ignore how it looks for now. How the app looks comes later, in step 5, where you find its brand.

## 2. Search the topic and plan the app

Read the `taste-search` skill and follow it, carrying the `session_id` from the first call into every later call. Every search in steps 2 and 3 uses `media_type="webapp_flow"`.

**Who is at the screen.** Before the plan, write in `research/decisions.json` the situation this app is used in: who opens it and who else uses it, on whose device and where, how often and for how long, what they have just been doing and what they do the moment they leave. Then write what that person wants to see when the app opens, what they may want to do next, and what they will want to do only once in a while. For a recipe app: someone in a kitchen at the end of the day, a laptop on the counter, the fridge open, who wants one answer for tonight and not a library to browse.

These are questions, and the library answers them. Search for each one (`"what to cook tonight"`, `"using up leftovers"`, `"cooking with hands busy"`) and look at how apps made for a similar situation handle it.

Then write, for each fact of the situation, one thing it changes in this app: something an ordinary app of this kind has and this one does not need, or something this one needs and an ordinary one lacks. The first screen is the first place to look: given who is in front of it, what should it show or ask?

Then start broad on the app itself. Make four or five searches: two or three on the topic of the app itself, and the rest on what surrounds the main task (`"sign up"`, `"onboarding"`, `"account settings"`), in a few plain words and without style words. For a recipe app: `"cooking"`, `"entering ingredients"`.

- **Ask for four to six flows in every search** (`top_k`), in steps 2 and 3 alike. With one result there is nothing to choose between, and the first match is rarely the best one to learn from.
- **Look at each result's best match:** the screen in `matched_step.image_url`, with the card's `name`, `summary` and step titles. In this playbook that is all you read of a flow, except in step 3, where `get_webapp_flow_steps` may read the steps around a click; do not call it for anything else.
- **Keep the examples that surprise you in a good way:** an app organised differently from what you would have built on your own. A result that matches what you already had in mind teaches you nothing.
- **Read them for the architecture of an app like this one:**
  - its main areas (sign-in, a library, a planner, settings: whatever this use case needs);
  - its home screen, which is the first screen of the app and not a landing page;
  - the ways a person moves around and explores it;
  - what apps like this one offer. Across the results, list the flows and the sections you see: the names, the summaries and the step titles of a card are an outline of a whole flow, at no extra cost. Search the plain name of the kind of app (`"recipes"`, `"meal planner"`) more than once to see more of them;
  - what comes before and after the main task: sign-up and sign-in, the first run, an empty state before there is any content, saved or past items, the account. The references carry these because they are whole products.

**Write down what you saw, search by search.** After each search and before the next one, add an entry to `searches` in `research/decisions.json`: the query, and every flow that came back with its `id`. Mark each flow `kept` or `passed`. For a kept one, write what its picture shows that you will use, in things you can point at in the picture (the regions, what is in each, what is open), and why this one and not the others that came back with it. For a passed one, a few words on why. This applies to every search of steps 2 and 3. A flow you wrote nothing about is a flow you did not look at.

Then draft the plan in `research/decisions.json`, before any more searching:

- the content the whole app needs;
- its main sections, what each one shows and what it leaves to the others;
- the flows a person goes through, and what each one must cover from start to end. For each step of a flow, write three things: what the person has already chosen when they arrive, the one decision this step is for, and what is left for the steps after it;
- for each flow and section that apps like this one offer, and for each surrounding part in the list above: first what an ordinary app of this kind does there, then what this app does, given who is at the screen: the same, something changed, or nothing, with the reason. "An ordinary app has it" is not a reason to keep it, and "it is only a demo" is not a reason to drop it. Sign-in is one way to begin among several: decide what this app's way is.

If the user supplied the references, plan from those and search only for what they left open.

## 3. Search each view and answer its questions

Now go through the plan view by view, the surrounding ones included. For each view, search again: still in broad words, but for that one thing (`"select ingredients"`, `"input instructions"`, `"recipe detail"`). Look at each best match as in step 2, and take from it how the content is laid out on the screen.

For each view, write in `research/decisions.json` the questions it raises and the answer you chose, with where each answer came from (see "Cite only what you saw" below). The questions depend on the app. For the recipe app they would be:

- **Content:** what content does the app need and which sections does it have? What does each one show? How are recipes shown? Menus? Ingredients?
- **Input:** how does a person say what food they have? By typing, with a filter, with a dropdown? Are the chosen ingredients shown as a picture, as text or as something else? Are there categories or types of ingredient, and how does a person move through them?
- **After the input:** what happens once it is in? Can the person choose a cuisine? Are there menu options, and how are they browsed? How much is said about a recipe, and when and how?

**What a click opens comes from a reference too.** A picture shows one state of an app, not what happens between two states, so the layout of a view is easy to take from it and its behaviour is not. For every action of a view that opens something, find a reference in which you can see it open:

- search for the action itself, in the same plain words (`"save a recipe"`, `"add a note to a recipe"`, `"remove an ingredient"`);
- when a kept flow holds the moment you need, read the steps around the click with `get_webapp_flow_steps`: the one before, the one after, and no more than three. The step titles on the card tell you which. This is the one case in which you open more steps of a flow.

Take from them what the person is shown and asked after the click. The reference also shows one way to hold it, in its own context; in yours, choose the container by the kind of action:

- one value changes (a name, a number, an option): edit it where it is;
- a task with several fields or several steps: a view of its own, with its own link, that the person can leave and come back to;
- looking at one item while the list behind stays in use: a side panel;
- a small choice that belongs to one control: a popover on that control;
- confirming something that cannot be undone, or a question that must be answered before going on: a dialog, and only then.

Write the container you chose and why, and what stays in sight beside it.

**Cite only what you saw.** Every answer in `research/decisions.json` carries `from`, the `id` it came from, and `seen`, what in that picture shows it. If the picture does not show it (it is only in the flow's name or summary, or it is your own idea), write `"from": "own"` and the reason: never attach an `id` to an answer that its picture does not show. An idea of your own is welcome. The references tell you how apps lay things out and what a click opens; what this app needs, for the person of "Who is at the screen", is yours to decide, and an own answer with its reason is worth as much as a cited one. Before you settle on it, search once for how others handled the same moment: you may find something better, or a good way to build yours.

When an answer is still open, search for that specific thing and look again. Take answers from more than one result, so that the app is your own: a reference is something to learn from, not an app to copy. A reference's logo and words never transfer, and how the app looks is decided in step 5, not here.

Not happy with what came back? Search again with other words, or pass the `id` of a result you like as `result_id` for more like it.

## 4. Fit each view in the window

A view is one window: 1440 by 900 on a laptop. What does not fit in it is not seen until the person goes looking. So before any colour or code, decide for each view what that window holds, and write it in `research/decisions.json` under the view:

- **What the person came for.** One sentence. Then the content they need on screen to do it, in order of importance. This list is what the window owes them.
- **Where each piece of content goes.** Everything the plan gave this view gets one of three places: on screen when the view opens; behind an action, with the action and what it opens (a tab, a side panel, a dialog, a popover, a row that expands, another view); or not in this view. What a person needs every time is on screen. What they need sometimes, or for one item only, is behind an action. To tell the two apart, ask of each piece what the person does with it at this moment: work on it, or only keep track of it. What they work on needs its detail in front of them. What they only keep track of needs a sign of its state, no bigger than the change it reports: a number that goes up, a mark that appears, a word that changes. The detail behind that sign belongs to another moment, the one in which the person turns to it, and it opens then. Everything on screen asks for attention, so detail shown before it is wanted takes attention and room from the thing the person is doing now, and tells them nothing the sign did not. Having a piece of content is not a reason to show it, and neither is having the width to show it: room left over goes to what the person came for.
- **The regions and their share.** Name the regions of the window, roughly how much of it each one takes, and what each holds. Space follows the list above: the first things on it get their room first. Then picture the window whole. A good view is lightly loaded and still holds a balanced amount of content: enough to be useful at a glance, never so much that it crowds. The content is spread over the whole window the way it would fall naturally, with no part packed while another stands empty or is taken by something large that says little. Sizes follow importance, so that the eye goes first to what matters most, and nothing that only labels (the name of the view, a heading) outweighs the content it labels. A title, a picture or a large figure that is itself what the person came for may be as big as you like in the room that is left, and no bigger: if it pushes anything on the list past the edge of the window, it is too big. When something does not fit, the first answer is to make things smaller, not to cut content. A long list may run on and scroll in its own frame, but enough of it shows to be used without scrolling first.
- **What is already chosen.** Before you offer the person an option, ask whether they have already chosen it, on an earlier step or by the way they got here. If they have, this view shows that choice once, as a line to read, and does not offer it again as a control: someone who set the number of servings when they picked a recipe is not asked for it again on the cooking steps. To change an earlier choice the person goes back, and the view gives them that way back and nothing more. A decision that belongs to a later step waits for that step.
- **The choices a flow carries.** The rule above fails most often between two steps of one flow, so write it out. For each flow, keep a list named `carried` that grows step by step: every choice the person has made so far, with its value (`day: Thursday dinner`, `servings: 4`, `recipe: braised leeks`). The way the person arrived counts as a choice: someone who clicked Thursday in the week plan and then "add a recipe" has chosen Thursday. Then, for each step, list every control on it that sets something (a picker, a dropdown, a stepper, a set of options, a tab, a field) and write beside it the one choice it sets. If that choice is in `carried`, the control comes out, whatever form it takes: a day picker on the step after the day was picked is the same mistake as a dropdown with the day preselected. The step shows the carried choices it needs as plain text, each once, and one way back to change them. A step left with no control of its own is not a step: join it to the one before or after.
- **What is already shown.** Before you put a piece of information on the view, ask two things. Is it already there in another form? An ingredient list that marks what the person is missing already says how many are missing, so a count beside it says nothing new; the same goes for a total under a short list, or a sentence that describes what a chart or a picture on the view shows. And would the person do anything differently if it had another value? If not, it is the system's data and not theirs. Leave out what fails either question. The same fact can belong on one step and not on the next: how long a recipe takes matters when choosing one, not once the person is cooking it.
- **Where each fact lives.** A name, a figure, a status or an action appears once in the window. If the same one shows in two regions, write what the second adds; if it adds nothing, take it out. What a fixed bar already carries, the view under it does not repeat.
- **The window after each action.** A view is not one picture: it changes as the person acts, and that is where most of its content lives. For each action of the view, write what appears, in what (a panel, a dialog, a popover, a new state of the same region), what it covers and what stays in sight beside it. The person keeps what they need to finish: a panel that opens over a list leaves the list readable, and a dialog asks one thing and goes away.
- **The view before the person acts.** A view changes as the person acts: what belongs behind an action appears when it is asked for, in the container chosen in step 3. The one thing to avoid is a region that is always on screen without being needed all the time: a detail column that waits for a choice, a shopping-list column that says it is empty, or the same column full of detail the person only keeps track of while they work on something else. Leave its sign in sight, and let the rest open when the person turns to it, and close again.

Check each answer against the references of step 3: how they split the window for a view like this one, and what they keep behind an action.

## 5. A brand for the interface

The app is one product from one company, and it should look like it: a person who sees one screen with the name covered should be able to tell it from any other app, and from a default component kit. Colour and type are part of that, and so is everything the interface is drawn with: its surfaces, its buttons and fields, its corners, lines and shadows, how tight or loose it is, how it shows what is selected. This step finds that brand and writes it down before any code.

Where the client identity (step 1 in `SKILL.md`) fixes something, the brand is that source and you find only what it leaves open. Where it fixes nothing, the brand is yours to find.

**Look for it.** Search as much as you like, in any kind of reference: websites, graphic pieces, decks and web app flows. In steps 2 to 4 you read flows as wireframes; here, and only here, look at how references are drawn. Search for the feeling the situation from step 2 asks for as well as for the subject (`"warm kitchen notebook"`, `"quiet editorial food magazine"`, `"market stall price labels"`, and `"recipe app"` too), and for product interfaces that are drawn with character. In each reference worth keeping, look at:

- **colour:** the few colours it lives on, which one carries the brand and how sparingly it is used;
- **type:** the faces, and what each is used for;
- **surfaces:** how many levels there are (the window, a panel, a card, a field) and how each is told from the one under it: a tint, a line, a shadow, or nothing but space;
- **elevation:** what floats over the rest (a menu, a dialog, a toast) and how that is shown;
- **separation:** how it keeps two things apart, case by case: two regions of the window, two groups in a view, two rows of a list, a header and its content, the items of a menu. In most good interfaces the answer is space: more of it between groups than inside them, an alignment, a change of weight or size, sometimes a tint. Count the lines on the screen you are looking at, and note the few places that have one and why (a table that is read across, a bar that stays fixed while content scrolls under it);
- **the current item in navigation:** how the sidebar or the tabs show where the person is: heavier or darker text, a change of colour, a mark beside the label, an underline, an icon that fills in. Note what your references do;
- **corners:** square or round and how round, for each kind of thing;
- **buttons and fields:** the main button, the second one, the quiet one: fill, border, height, corner, how the label is set; how a field looks empty, focused and wrong;
- **states:** what hover, pressed, selected, current and disabled look like;
- **density:** how much air there is around things and between rows;
- **icons:** which things carry one and, more telling, which do not. Count them on a screen: a good reference has few, and each marks something the person looks for (a state, a warning, an action with no room for a word) or stands in for a word. Most of its labels are plain text;
- **small things:** tags, avatars, numbers, dividers, and any detail that only this reference has.

For colour and type, follow `references/website.md`, leaving out its moodboard steps: the sections "Colour: a different source, with extracted values", "Type: a third source" and "Put colour and type together", and the extraction flow in `SKILL.md`. The colour source and the type source are two different references, and neither is a flow. For everything else you may take from any reference, a flow included.

**Make it one brand, and your own.** Say in one sentence what this brand is, in words about this client and the person from step 2, not about design (`"a cook's own notebook: paper, pencil and one tomato red, nothing glossy"`). Then decide each item of the list above so that it follows from that sentence. Take from several references and from your own ideas; no single reference supplies more than a few items, and none supplies both the colours and the components. A reference's logo, name and words never transfer. Add one or two details that belong only to this brand and come back on every screen (how a recipe's time is written, the shape of a tag, the way a step is numbered).

**Separate things the way your references do.** A line between every two things is what an interface looks like when nobody decided: a border around each card, a rule under each header, a rule between every two rows, a line on each side of the sidebar. For each case in the separation list, open a reference you kept and do what it does, which most of the time is the right amount of space and nothing drawn. Write in `brand.separation`, for each case, the means (`space`, with its size; `tint`; `line`, with its weight and colour) and the reference where you saw it. Each `line` needs a reason that a larger gap would not meet. When in doubt, take the line out and add space.

**Space says something.** Space is not what is left over when the content has been placed: it is part of what the view says, as a pause is part of a sentence or a rest part of a tune. The distance between two things tells the person how they are related before they read a word. Things close together are one thing; a wider gap starts a new thought; room around a single item says it matters. So space has sizes with meanings, as type does: decide a few (inside a group, between groups, between regions), write them in `brand.separation` with what each means, and use each for one relation only. Look at how your references pace theirs. Equal space everywhere says nothing, like speech without pauses, and a gap filled because it looked empty takes away the pause that made the thing beside it stand out.

**Mark the current item the way your references do.** The default is a rounded rectangle filled with a tint behind the current item of the sidebar, as wide as the sidebar. It is the first thing that makes an app look generated, so do not draw it. Use what you noted in your references, or something of your own that follows from the brand's sentence, and write it in `brand.states`.

Two tests before you go on. Put the brand beside a default kit: if the buttons, cards and fields could be the kit's with another accent colour, it is not a brand yet. Put it beside each reference you took from: if it could be that product with new words, it is a copy.

Write the brand in `research/decisions.json` under `brand`: the sentence; the colours with their values and what each is for; the fonts and what each is for, with the colour and type pairs; then `surfaces`, `elevation`, `separation`, `corners`, `buttons`, `fields`, `states` (the current item in navigation among them), `density`, `icons` (before you place any, ask what the person would want picked out for them on each view; list those few things, each with its reason, and everything else is a plain label) and `details`, each with the decision in values you can build from (a colour, a radius, a height, a shadow or "none") and `from`: the reference where you saw it, or `own`.

## 6. Write down the decisions

Write `research/decisions.json` in full before the first file of the app: written after the build it is a report of what you did, not the plan you built from. Before building, it holds:

- `client_identity`, as step 1 in `SKILL.md` describes;
- who is at the screen, and what each fact of that situation changes in the app (step 2);
- the plan from step 2: the content, the sections and the flows, each with what an ordinary app does there and what this one does;
- `searches`: every flow search with the flows that came back, kept or passed, and what you saw in the kept ones (step 2);
- for each view, its questions and answers from step 3, each with `from` and `seen`;
- for each action that opens something, the reference in which you saw it open, or `own` with the reason (step 3);
- for each view, what its window holds from step 4: what the person came for, where each piece of content goes, the regions and their share, what each action opens, what was already chosen on arrival, and any fact shown twice with the reason;
- for each flow, `carried` at each step, and each control of the step with the one choice it sets (step 4);
- `brand`: its sentence, the colour source and the type source with their values and pairs, and each decision about surfaces, elevation, separation, corners, buttons, fields, states, density, icons and details, with where it came from (step 5);
- the screens you will build, what stays fixed and what changes on each, and how a person moves between them.

## 7. Build

Build what the request asks for, as a working app: every screen reachable, and every control doing what it says. It is a web app, not a web page and not a document.

- **One viewport.** The app fills the window and the page itself does not scroll. Navigation and the main controls stay fixed, and only the region that needs it scrolls inside its own frame: a list, a feed, the content of a panel.
- **Several screens, or screens that change a lot.** Build each view of the plan as its own screen, or as a state the screen moves into when the person acts. What a person enters or picks changes what they see next.
- **Each view has one job** and one thing the person notices first. Being noticed first does not take the most space: it takes its place in the window from step 4, like everything else. The view shows the content step 4 put on screen and no more.
- **A web app, not a phone app.** Use the width of the window: a list beside its detail, tables with columns, several things in view at once. A person points, clicks, types and selects, so let them: hover states, more than one item selected at a time, editing in place, keyboard shortcuts for what a person does many times in one session (shown so that they read as a key to press, not as a count), a link of its own for every view. Leave out what belongs to a phone: one narrow column in the middle of a wide window, a tab bar at the bottom, sheets that slide up from the bottom, a passcode screen, one question per screen where a form would do, controls sized for a thumb.
- **Navigation goes somewhere.** An action leads to its own view, panel or step, as in the references. Do not put every option in the same dropdown or left menu.
- **Only the brand.** Write the brand from step 5 as tokens in `:root` first (colours, fonts, radii, line weights, shadows, heights, spacing) and build every component from them: only the palette and only the chosen fonts, as `references/website.md` step 6 says, and no button, field, card or menu drawn another way than `brand` says.
- **Realistic content,** written for this client: real-looking names, amounts and dates.
- **Pictures the content needs** (products, listings, people, places) are found as "How images are found" in `SKILL.md` says, once the screens work. Small avatars can be initials on a palette colour instead. No grey block is left: `document.querySelectorAll('[data-image-slot]').length` is 0.

### Avoid AI tells

Keep off the screens everything under "Avoid AI tells" in `references/website.md`, and these, which are the web app ones:

- a long page that scrolls from a hero down to a footer;
- a whole flow laid flat on one screen;
- a crowded view where everything has the same weight: an icon beside every label, every figure in bold, every region boxed, so that nothing stands out;
- a choice the person already made, offered again on the next step, in any form: a picker, a dropdown, a set of options, or the same control with the earlier choice preselected;
- a line between every two things: a border around every card and panel, a rule under every header and between every two rows, where space would do;
- the current item of the sidebar drawn as a rounded rectangle filled with a tint;
- a number or a sentence that repeats what a map, a chart or a list on the same view already shows;
- a title, a picture or a figure so large that the content under it is cut off;
- the same figure, name or button twice in one window;
- a fixed region that is on screen but empty until something is picked, or a full one the person needs only now and then (a panel that opens on an action is fine);
- a dialog for something that could be edited where it is, or that deserves a view of its own;
- the same dialog used for every action of the app;
- something that reacts to the pointer, or is drawn like a button or a tab, and does nothing when clicked;
- a phone layout stretched across a laptop window;
- every feature hidden in one sidebar or one menu;
- a dashboard of identical cards;
- filler data: round numbers, "Lorem ipsum", "John Doe".

## 8. Check (at most one retry)

Open what you built with whatever browser or screenshot tool your environment provides, and go through it screen by screen, as a person doing each flow of the plan would. If no such tool is available, check what you can from the source and say so when you deliver.

- **The plan:** every section and flow from step 2 is there, and each view answers its questions from step 3 the way you wrote down.
- **The window:** take a screenshot of each view at 1440 by 900, as it opens, with each panel or dialog open, and in its fullest state, and hold it against what you wrote in step 4. Everything on the view's list is on screen. Nothing is shown twice without its reason. No region is empty or holds room for something that is not there. Then look at each screenshot whole, as a picture, before you read anything on it, and judge how the window is used. Is it lightly loaded? Does it hold a balanced amount of content, neither too little for the room nor so much that it crowds? Is the content spread over the whole window, or pressed into one part while another is empty or taken by something large that says little? Does the eye go first to what matters most? Where an answer is no, change sizes and places, some things smaller, some given more room, and take the screenshot again. For each fixed region ask whether the person needs it the whole time they are on the view; if not, it goes behind an action. Then count the icons: for each one say what it draws the eye to and why the person would want that drawn out; one that only decorates a label goes, and the label stays. If something on the list is cut off, shrink the largest thing that is not on the list first.
- **The references:** before building, open again the picture behind each action's container and confirm that it shows that container. After building, count the layers the app opens: each names the reference in which you saw it, or is marked `own`. Say the two numbers when you deliver.
- **The flow:** walk each flow as the person would, step by step, in the built app and with a screenshot of every step. At every step list its controls and its facts as they are on the screenshot, not as the plan has them, and hold the controls against `carried` for that step: none of them sets a choice that is on it. Take out any control that sets something already chosen on an earlier step or that belongs to a later one, and any fact the view already shows in another form or that would change nothing the person does.
- **The viewport:** at 1440 by 900 and at 1280 by 720, the page does not scroll, the fixed parts stay in place and each scrolling region scrolls on its own. The app is for desktop only: do not build or check a phone layout.
- **The controls:** click everything that reacts to the pointer or looks like a control. Each one does what it says. What does nothing is not drawn as a control and does not react.
- **The layers:** list every dialog the app opens. Each one confirms something or blocks on a question; any other becomes an edit in place, a panel or a view.
- **A web app:** nothing on screen is a phone pattern (the list is in step 7), and the width of the window is used.
- **Navigation:** it is pleasant, natural and easy to guess, and it is not overloaded. Every screen can be reached and left, and what the person enters changes what they see.
- **Separation:** on three screenshots, count the lines: borders, rules and dividers. Each one is a `line` in `brand.separation` with its reason; take out every other one and give the space it needs instead. Then read the distances alone, as if the words were covered: they should tell you what goes with what and what matters most. Where every gap is the same, or a gap is wider inside a group than around it, the spacing is saying nothing or the wrong thing. The current item of the navigation is marked as `brand.states` says, and not with a filled rounded rectangle.
- **The brand:** hold three screenshots side by side. Every surface, button, field, corner, separation and shadow is as `brand` says, the same on all three, and the brand's own details are on each. Do the two tests of step 5 again on the built app: it is not a default kit with another accent colour, and it is not one of the references with new words.
- **Colour, type, reading and AI tells:** as the matching checks in step 8 of `references/website.md`, plus the web app tells above.

Fix what fails in one pass, check once more, record the results in `research/decisions.json` and stop.

## 9. Step back and use it

Until now you have been the builder, checking the app against your own plan. Now change role. Put the plan and `research/decisions.json` aside and be the person of "Who is at the screen", who arrives with something to get done. The builder knows where everything is; this person does not, and has never seen the plan.

Write what follows in `research/walkthrough.json`.

1. **Say what they came for.** Without opening the plan, write the four to six things a person wants from an app like this one, each as a task in their words, with a start and an end: "find something to cook tonight with what is in my fridge", not "use the ingredient filter". One of them is the first time they ever open the app. One is a change of mind half-way through.
2. **Do each task in the app.** Start from the app as it first loads and go click by click with the screenshot tool (its `click` list takes you through the steps), looking at every screen you land on. Click only what is in sight on the screen in front of you. If you need to know the code to find the next step, the person would be lost there: write that down as a finding.
3. **At every screen, stop and answer:**
   - What do I want to know or do right now? Is it here, in sight, without scrolling or hunting?
   - What is here that I do not need at this moment: something I already chose, something this screen already shows another way, something that belongs to another step, a figure that changes nothing I do?
   - What is missing: something I have to go and find, remember from an earlier screen, or guess?
   - Did the last click do what I expected? Does it make sense that it opened where it did, and can I go back without losing what I entered?
   - What would I expect to be able to do next, and can I?
4. **At the end of each task:** did I get what I came for? In how many steps, and which of them could go?

While you walk, do not fix anything and do not explain anything away: "the plan said so" is not an answer to a person who is lost.

5. **Then be the builder again.** Read the findings as a list of three kinds: surplus (take it out), missing (put it where the person looked for it), and broken sense (a click that leads somewhere unexpected, a dead end, a step in the wrong order, a choice asked twice). Fix them all in one pass. Walk the tasks you changed once more, and write in `research/walkthrough.json` what you changed for each finding and what you left, with the reason. Then stop.

## 10. Deliver

Give the user what you built, `research/decisions.json` and `research/walkthrough.json` (and `research/images/credits.json` when images came from a web search or the image script), with a short note: the client identity and where it came from, the references you used and what each gave you, the colour and type sources with their links, any font you replaced, any step you skipped and anything that still fails the check.

For a later change, work from the saved decisions and redo only the steps the request changes.
