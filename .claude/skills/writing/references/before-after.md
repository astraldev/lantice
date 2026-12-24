# Before and after

Real sentences that were rejected, with the replacement that passed, rewritten
without the project they came from. Each one passed a rules check and still read
badly. Pattern-match the failure, not the wording: the why matters more than the
pair.

Every pair does one of two things. It cuts a statement the reader cannot use, or
it adds the words a statement needs before a cold reader can follow it. No pair
is about length.

## Page structure and openers

Rules: [`pages.md`](./pages.md).

### 1. The opening sentence that says nothing

Before:

> Animation is a powerful way to bring interfaces to life.

After: the concrete thing the page teaches, in a plain sentence.

Why: a scene-setting opener scores zero for the reader. Start on what the page
teaches, or the problem it solves.

### 2. A count instead of the content

Before:

> The tool runs with no configuration. Three options exist if the defaults do not
> fit.

After:

> Everything on this page is optional. The module options live in the config
> file. Transition styles and component defaults live in the app config.

Why: the reader learns a number, not where anything goes. Name the locations.

### 3. An intro that lists outputs instead of the reason

Before:

> The primitives turn an index into a rectangle, a row and column, or an element.
> The grid adds no roles, focus handling or overlays. You build those from these
> functions.

After:

> The grid does not add ARIA roles, focus handling or overlays. Instead, it gives
> you the positions it already computes, so you can build them yourself. Use the
> primitives to get an item's rectangle, or its row and column, even when the item
> is not rendered.

Why: start from what the reader is missing, connect it with "instead" and "so", then
say what to use. Three flat sentences with no connectives read as a spec sheet.

### 4. A benefit the reader cannot picture

Before:

> The skill teaches the agent the components, the API, and the mistakes that
> animate the wrong element without an error.

After:

> The skill teaches the agent the components and the API. With it, the agent
> calls the provided helper instead of wiring the animation by hand.

Why: show the before and after in real API names. An abstraction ("mistakes")
gives the reader nothing to hold.

### 5. Selling before facts

Before: a comparison page opened with a "Where does this stand out?" list above
the table.

After: the table first, then "Which should you pick?", then the code comparisons.

Why: the table already says the same thing. The selling list was deleted.

### 6. The most important advice buried

Before: "Request fewer pages" (one prop, debounce) as the last section of a
performance page.

After: the first step of the performance guide, and linked from the provider docs
and the props table.

Why: order by how much it matters, not by how much there is to say about it.

### 7. A heading that does not say what it covers

Before: "Keep items stable", with bullets about keys, slot size and reused objects.

After: a step that names the rendered slot elements, how they are matched to data
(by key, the index by default), and what `getKey` changes.

Why: "keep which items? rendered items? functions? callbacks?".

### 8. Setup steps as prose

Before: a list of bold labels, each with a sentence about what the item is.

After: one heading per step ("Install the agent skill", "Connect the docs
server"), with the command or config file in a code block under each.

Why: the reader is meant to run something. Show it in a code block.

### 9. A walkthrough where one path line would do

Before: a numbered seven-step list of clicks.

After:

> Settings → Deployment → Branch settings → Configure → add `v4` under Branch
> deploys.

Why: "could have been a simple single statement". The seven steps were clicks
through menus. None carried code, a decision or a check, so they were not seven
statements. One arrow path, plus at most one caveat line. A procedure whose
steps do carry code stays as numbered steps (see 24).

## Statements to cut

Rules: [`pages.md`](./pages.md#cut-what-the-reader-cannot-act-on).

### 10. A fact with nothing to do with it

Before:

> The package also ships it, under `node_modules/<tool>/skills`.

After: (deleted)

Why: if the reader cannot act on a fact, cut it rather than reword it. Three
rewrites did not save this sentence.

### 11. How the page was researched

Before:

> The maintainers wrote this page from each package's source and README as of
> September 2026.

After:

> This page compares the tool with its closest alternatives, as of September
> 2026. If something is out of date, open an issue.

Why: tell the reader what the page covers and when, not how it was produced.

### 12. A sentence that describes the table

Before:

> Each row is one entry under `components`. The second column lists the props
> that entry accepts. The third column is the value used when nothing else sets
> it.

After: (deleted)

Why: the entry names and column headers already say this. A lead-in that counts
the table is the most common padded sentence in API docs.

### 13. An example in prose next to the code that is the example

Before:

> A settings panel can use its own transition animation this way, directly above
> a `SettingsPanel` sample.

After: (the sample)

Why: the sample is the example. The prose copy was cut.

### 14. A fact about the build on a usage page

Before:

> A bundle that imports only `VirtualGrid` contains none of the primitives.

After: (deleted)

Why: it happens without the reader doing anything, and changes no decision. It did
not earn a sentence.

### 15. A framing sentence in front of the reason

Before:

> The grid cannot do this alone. It renders only the items near the viewport, so
> the clicked element is removed from the DOM once it scrolls out, and a popover
> attached to that element would lose its position.

After:

> The grid renders only the items near the viewport. Once the clicked item scrolls
> out, its element is removed from the DOM, and a popover attached to that element
> loses its position.

Why: "do we need this sentence?". The first sentence announces that a reason is
coming. The reason is the next sentence, and it stands without the announcement.

## Sentences a cold reader can follow

Rules: [`sentences.md`](./sentences.md).

### 16. A short sentence the reader has to decode

Before:

> When two places set the same setting, the one that covers less of the app wins.

After:

> Some settings can be set in more than one place. The table lists the places in
> order, and the last one listed wins.

Why: "covers less" makes the reader decode a hierarchy. Name the rule directly,
even though it takes a second sentence.

### 17. Compressed until the reader cannot follow

Before:

> Do not set `overflow` or a fixed height on the component itself. It sets its own
> height to the size of the whole list, which overrides yours, and the page scrolls
> instead of the grid.

After:

> Do not set `overflow` or a fixed height on the component itself. After the grid
> computes its layout, it sets its own height to the size of the whole list. That
> overrides any height you set, and the page scrolls instead of the grid.

Why: the reader needs the order of events ("after the grid computes its layout"),
the value ("to the size of the whole list") and the symptom they will see.
Shorter is not the goal. Following it on the first read is.

### 18. A noun the sentence never names

Before:

> `<VirtualGrid>` reads items through a `pageProvider`. Use `createPageProvider` for
> data in memory, or write one for an API.

After:

> Use `createPageProvider` for data in memory, or [write your own provider for an
> API](#write-your-own-pageprovider).

Why: "write one" made the reader ask "one what, and how?". The answer was further
down the page. Name it, and link the phrase to where it is explained.

### 19. A condition the page never set up

Before:

> Render `tabindex="0"` on the item whose index matches. On an arrow key, compute the
> next index, then set `scrollTo` to it.

After: steps that keep the focused index in a ref, give the item whose index equals
that ref `tabindex="0"`, listen for `keydown` on the grid, and map each arrow key to
a row or column change.

Why: "matches what?" and "on an arrow key for what? how did we get there?". Every
condition needs the step that creates it.

### 20. Two contexts in adjacent sentences

Before:

> The grid does not handle keys. A roving `tabindex` works with virtualized items.

After: the first sentence opens the keyboard guide. The roving `tabindex` becomes a
numbered step with its code and its reason (items leave the DOM, so focus must
follow an index, not an element).

Why: the second sentence answers a question the first did not ask. Different
contexts get their own paragraph, callout or step.

### 21. Several facts stacked into one paragraph

Before:

> The framework auto-imports the helpers and registers the components from here,
> so there is nothing else to configure. The two options turn either off, and the
> app config holds custom styles.

After:

> No other setup is needed. The helpers and the components work in every file
> without an import. [Configuration] covers turning auto-imports off and adding
> your own styles.

Why: outcome first, one link for the rest. A paragraph holding four facts reads as
a spec dump. The After has as many words. It has fewer facts, each one usable.

### 22. A definition with no example

Before:

> A proxy is not called on its own. It returns a value that goes inside the
> parameters, and the runtime applies it.

After: one plain sentence, then a sample that uses the value in a real call.

Why: an unfamiliar concept needs the sample before the definition makes sense.
The reader could not tell what the sentence meant.

### 23. Mechanism before instruction

Before:

> The helpers return a proxy to the underlying instance. Call methods on the
> proxy, as in `instance.play()`.

After:

> Call methods on the object a helper returns, as in `instance.play()`.
> Destructuring that object breaks it in two ways:

Why: instruction first. The mechanism follows the instruction, and only when it
changes what the reader does.

### 24. A change verb with no value

Before:

> A callback after the last tween lengthens the timeline.

After:

> A callback after the last tween moves the timeline end to whichever is later:
> the last tween's end or the callback's time.

Why: the reply was one word, "by?". Every sentence with a change verb must
answer how much, or to what.

### 25. Advice with no reason

Before: a sample that reuses one writable object in a scroll handler, with prose
that never says why.

After:

> `viewport-scroll` fires on every scroll event. A new object per event is garbage
> the browser has to collect while the user scrolls. Create the query once and
> update its `index` instead. The result is written into `query.rect`, like an
> output parameter in a C API: `get_rect(index, &rect)`.

Why: performance advice without the cost it avoids gives the reader no reason to
follow it.

### 26. A mechanism named in shorthand

Before:

> It reads the layout of one element. Write styles after it, not between two reads,
> or the browser lays out the page twice.

After:

> Reading a position right after changing a style makes the browser recompute the
> layout on the spot. Read every position first, then write every style.

Why: "lays out twice" and "between two reads" are shorthand for layout thrashing.
The reader needed the mechanism in plain words to act on it.

### 27. A bare adjective

Before:

> NVDA is free.

After:

> NVDA is a screen reader for Windows that costs nothing to download and use.

Why: "free for? free with?". An adjective alone leaves the reader to guess the
rest. Say what the thing is and what the adjective applies to. A product the page
has not introduced gets one clause saying what it is, and a link.

### 28. An advert sentence

Before:

> It costs more, and buys what the underlying API cannot express.

After:

> Use it when you need something the API has no way to express.

Why: "buys what" is a metaphor the reader decodes to reach a plain fact. Use the
plain verb.

### 29. Flat spec-sheet prose

Before:

> The implementation separates the mover layer from the rotator layer. This
> ensures the two kinds of transform never animate together.

After:

> Position and scale are set on separate elements, so the two transforms are
> never animated on the same element.

Why: a model re-reads and re-contextualises each word, a person does not. Flat
prose ("The implementation separates X from Y") parses fine and reads as noise.

### 30. A warning that does not flow

Before:

> The grid does not catch a rejected promise, and page loading stops after one.
> Catch errors inside the provider and return an empty array or cached items.

After:

> The virtual grid does not handle a rejected promise. If your provider throws or
> rejects, the grid stops loading pages. Handle errors inside the provider and
> return an empty array instead.

Why: cause, consequence, instruction, each in its own sentence. "After one" made
the reader stop and work out "one what".

## Samples, comments and checks

Rules: [`pages.md`](./pages.md#samples).

### 31. A parameter named for the API, not for the reader

Before: `getGridDimensions({ length, layout, out })`, with `out` unexplained.

After: say what `out` holds and why: the function writes its result into an object
you own, so a call creates no object. Better, name the field for its content
(`rect`, `cell`).

Why: the reader asked "what is out? value to write out to?".

### 32. A comment that does not name its subject

Before:

```ts
// created once and reused, so a scroll event allocates nothing
const args = { root: null, index: 4200, layout: null, out: { x: 0, y: 0, width: 0, height: 0 } };
```

After: a helper that builds the object (`createRectQuery()`), and a performance note
under the sample that says what the object is and why it is reused.

Why: "what is created once?". The comment did not name its subject. The reason
behind it is a performance rule the reader must follow, so it belongs in a callout
where it is not skimmed past. Comments themselves are fine when they name what they
refer to.

### 33. A demo that "proves" something

Before:

> The demo proves that the popover keeps following the clicked item after you
> scroll far enough that the item is no longer in the DOM.

After:

> In the demo, the popover keeps following the clicked item after you scroll far
> enough that the item is no longer in the DOM.

Why: a demo does not need to prove anything. Say what the reader sees in it. "Proves
that" is the writer's rule about demos leaking into the page.

### 34. A check that does not say how

Before:

> Check that a screen reader treats a placeholder as loading and reads the item
> once it loads.

After: the steps of the check and what the reader sees. "Right-click a gray
placeholder before it loads and choose Inspect. The Elements panel shows
`aria-busy="true"` on the element." Where the result differs by tool, say so and
tell the reader to note what theirs does.

Why: "check how?". A check names the action, the place to look, and the result
that counts as passing. "Check that X works" is a wish, not a step.

### 35. A limit found in review and left out of the page

Before: the reviewer notes "the bounds check `cell.column >= layout.columns` holds
only for row flow, all samples use row flow, so left alone", and the page says
nothing.

After: a warning callout under the sample that names the condition (`grid-auto-flow:
column`) and what to write instead.

Why: a reader who copies the sample into the other case gets a bug the writer
already knew about. A known limit of a sample goes on the page, in a callout.

## Changelogs

Rules: [`changelogs.md`](./changelogs.md).

### 36. A changelog entry that hides the regression

Before:

> Now works with the v3 compiler.

After:

> Resolved the v3 build error introduced in 0.3.0.

Why: it was a regression in the last release. "Now works" hides that from the
user who reported it. This is the technical changelog. A user-facing note says
"improved" instead.

### 37. A changelog with no starting point

Before: a changelog that starts at 1.1.0 with no explanation.

After: one line saying the package is a fork, of what, and where the releases before
the fork are recorded.

Why: a reader looking for an older version needs to know the history exists and
where it lives.
