# Building UI

Each section opens with the reason its rules share. Use that reason for cases no rule names.

## Platform or script

The browser's own controls bring keyboard support, focus, layering and every engine's fixes for free. A script that copies them has to keep all of that working.

- **native elements, modal, popover, switch:** Use HTML and CSS before JavaScript: `<dialog>` with `showModal()`, `popover="auto"`, `field-sizing: content`, `<input type="checkbox" role="switch">`, one real `<input>` behind a segmented control, `:dir(rtl)`, `@starting-style`, `resize`, repeating gradients, `min`/`max`/`step`.
- **replacing a script:** First list the cases the script handled (load failure, empty, placeholder) and keep each one. Then delete the script, its observers and its DOM queries.
- **`<dialog>`, top layer:** Before moving a modal to `<dialog>`, confirm no other overlay (login, checkout) must render above it: the top layer cannot be covered.
- **floating UI, tooltips, anchor positioning:** Anchor floating UI that flips or has arrows with a library such as Floating UI. CSS anchor positioning was unreliable here on complex overlays, so re-test before switching.
- **headless library, select, tabs, menu:** Use the project's headless library for selects, tabs and menus.
- **dropdown width:** A dropdown matches its anchor's width.
- **popup offset, placement:** Popups of one kind share one offset, and placement follows the anchor's place in the viewport.
- **desktop ports, shortcuts:** Follow the OS in desktop ports: native paths, shortcuts (`Cmd+,` on macOS) and font sizes.
- **key hints:** Web key hints name the visitor's keys.
- **browser support, compatibility:** Read the project's browser floor. Check support in MDN compat data, release notes or caniuse, plus a grep of the repo.
- **browser workarounds:** Test a workaround in every supported engine, and name the engine it targets in the code.
- **vendor prefixes:** Use standard CSS, or every vendor prefix where no standard exists.
- **experimental features:** Never rely on a feature only one engine has, or ship an experimental one.
- **CSS fallback:** New CSS has a fallback for the floor.
- **shared defaults:** Do not change a shared default for one user's setup.

## When to make a component

A component is a contract with every caller. Split when parts have different meanings or owners, and never bend a shared one for a single page.

- **extracting a component:** Extract when markup repeats, owns state, wires accessibility or outgrows a screen. Static one-off markup stays inline.
- **single-consumer component:** A component with one consumer lives in that consumer's app, not the shared library.
- **config-driven sections:** Sections that look different get their own components, not one config-driven component, which grows a field for every case. Uniform rows from data are fine.
- **repurposing a component:** A different meaning gets a new component. Do not turn a selection row into a link.
- **shared component bug:** Fix a shared component's bug in it, since an override leaves the other consumers broken.
- **one-page variation, restyle:** Do not change it to suit one page: compose variants and class props at the call site, build a new design separately, and put a restyle behind a prop with existing features kept.
- **contract change:** When its contract changes, update every consumer.
- **feature options in shared code:** A shared component, composable or plugin holds no option or branch for one feature.
- **copied styles, slots:** A page copying its styles means it needs a slot.
- **core primitives, imports:** Core primitives do not import each other. Redefine the small local value.
- **framework targets, web components:** Every framework target exposes the same props and events.
- **existing components:** Read the existing components' props, variants and defaults first. Use their own loading, close and link behaviour, and existing utility classes and global styles.
- **matching neighbours:** Match neighbours in padding, radius, colour, icons and tags.
- **wrapper elements:** No wrapper elements without style or semantics.
- **unused props, plumbing:** No plumbing or props nobody uses.
- **rendering icons:** Render icons through the project's icon component.
- **toolbar buttons:** Prefer text-only buttons in dense toolbars.
- **detail dialogs:** Detail dialogs: compact metadata table, relative times, one close button, in the header.

## Component API

Callers should get exactly what they asked for and be able to change what they see. Anything inferred, hidden or hardcoded becomes a workaround in their code.

- **adding a prop:** Every prop has a caller.
- **boolean props:** Start with a boolean, named for what it affects and taking no value (`defer-icons`, not `loading="lazy"`).
- **paired options:** Group paired options into one object.
- **layout props:** No layout prop (`height`) where a class works.
- **one concept per prop:** One concept per prop, and unrelated props must not imply behaviour.
- **prop types:** Type a prop to its exact shape (a ratio is a template-literal type).
- **opt-in behaviour, inferred flags:** Behaviour is opt-in and never inferred from another flag, so callers do not get effects they did not ask for.
- **default props:** Defaults work without repeating them.
- **sibling options:** Siblings accept the same options.
- **static copy:** Static copy lives in the component.
- **slots:** Content the caller varies is a slot: a `trigger` slot, not `trigger*` props; a cell slot, not `rowHasActions`.
- **layout slots, sticky:** Use an existing layout slot before a sticky wrapper.
- **open and close, `defineExpose`:** Expose open, close and toggle through slot props, not `defineExpose`.
- **list keys:** Key lists by stable id: a rename must not remount the item.
- **sorting dates:** Sort dated lists by date.
- **per-item data, icon maps:** Icons and other per-item data come from the data model, not a map keyed by display strings.
- **client catalogue:** A catalogue the client owns is keyed by its stable id.
- **timeline offsets:** In a timeline API, an omitted offset means "after the previous step".
- **timers, sequences, `sleep`:** Sequences use cancellable timers, not `sleep()`, so pause, reset and unmount stop cleanly.
- **class overrides, `*Class`, `part`:** Callers can restyle every region. In Tailwind, a `*Class` prop per region merged with `cn()`, caller last. Elsewhere, a stable class or `part` plus custom properties. Blocks used once inside the component are exempt.
- **default parts, handles:** A default part (handle, icon) can be restyled, replaced or turned off.
- **sizing in layout components:** Sizing stays out of layout components.
- **theming:** Theming stays inside the component.
- **fade, mask:** A fade or mask is a caller's class.
- **`!important`, global selectors:** Never `!important`, and never a global selector for one component. Fix the order or layer.
- **opt-out, variants:** An opt-out is a conditional token (`!disableSpacing && BASE_SPACING`), not a parallel variant.

## Styles

A style is decided by every rule that reaches the element. Keep few sources, so the winner is obvious, and never win by force.

- **styling system:** One styling system per component. Follow the project's.
- **rule chain, specificity:** Before changing a styled element, read its whole rule chain: base classes, `:deep()`, responsive and dark variants, wrappers, `order`, `<use>`.
- **`@layer` order, `:where`:** `@layer`s go base, composite components, then consumer styles. No giant `:where(...)` list of components.
- **Tailwind in libraries, v3, v4:** In a library, do not assume Tailwind or ship CSS in its `@layer base`. If both v3 and v4 are supported, check both syntaxes (`bg-[color:var(--x)]` and `bg-(--x)`, `!flex` and `flex!`).
- **component tokens:** Component tokens live in the component's file, listed at the top with one line each.
- **nested `var()` fallbacks:** No nested `var(--a, var(--b))` chains, which hide what overrides what.
- **dynamic values, `v-bind`:** Pass dynamic values through a data attribute or custom property, not a style-block `v-bind()` or `:deep()` with `!important`.
- **distant state, `:has()`:** For state shown to a distant component, use a global `:has()` rule.
- **`calc()`, zero:** A length `calc()` needs units even on zero (`0px`).
- **`z-index`:** No `z-index` without an overlap you measured.
- **Tailwind `@apply`, arbitrary selectors:** In Tailwind: no `@apply` with an important utility, and no complex selector chains in class strings.
- **colour, color, hex, tokens:** Use the named token for every colour: no raw hex, numeric ids or stray palette greys.
- **one-component colour:** A colour one component uses is a variable in its stylesheet.
- **changing a token:** Never change a shared token for one screen, because it moves every other one. Adjust the call site, or add a half step across the scale.
- **repeated arbitrary values:** A repeated arbitrary value becomes a token.
- **muted colour, opacity:** Mute with the token pair, not opacity.
- **`color-mix()`:** Use `color-mix()` where layers overlap.
- **colour notation, `hsl`:** Converting colour notation must keep the exact value. Take the original from `git`.
- **deprecated tokens:** No new uses of `@deprecated` tokens. Leave old ones in untouched files.
- **border tokens:** A border matches the edge it joins (a sidebar toggle uses the sidebar's divider).
- **contrast, WCAG:** Check AA contrast in both themes, help text and inputs included.
- **button and badge text:** Solid coloured buttons and badges use white text.
- **dark mode:** Dark mode: stronger tints where they wash out, lower border contrast, no border on hover rows.
- **`color-scheme`, autofill, overscroll:** Set `color-scheme` and the `html` background, and style autofill to match.
- **`line-height`:** Relative `line-height` only (unitless, `leading-snug`), so it scales with the font.
- **type scale, font size:** One type scale. Help text is body size, the smallest step is for badges and metadata.
- **Tailwind scale classes, px:** Tailwind: scale classes in the installed version's syntax (`w-140`, not `w-[560px]`).
- **rem steps:** Add missing steps in rem, since `px` ignores the user's font size.
- **markdown, `prose`:** Use `prose` for rendered markdown.
- **font family:** Declare the font family once at the root.
- **font swap:** Prevent headline jumps from `font-display: swap`.
- **font weight:** Only the primary button is semibold.
- **monospace:** Monospace is for code and identifiers only.
- **text alignment nudges:** Fix alignment through font metrics, not `-translate-y-px`.

## Space and stability

People notice what moves and what does not line up. Reserve space before content arrives, and let structure, not nudges, do the aligning.

- **spacing grid:** Keep the project's grid (often 4px), with borders inside the box.
- **`gap`, margin:** Space siblings with `gap`, not child margins, which tie a child to one parent.
- **grid or flex:** Grid for page structure, wrapping flex for rows of items.
- **equal heights:** Siblings share edges and heights (`align-self: stretch`, `min-height`).
- **scale steps:** Fix a scale's progression, not one outlier.
- **icon alignment, optical padding:** Align icons by their visible glyph, and balance padding optically.
- **dividers, inputs:** Use few dividers and consistent input backgrounds.
- **double borders, `<hr>`:** Remove double chrome (inner borders, `<hr>` beside gaps). Removing chrome keeps its spacing.
- **label wrapping, chips:** Labels stay on one line (`nowrap`, `line-clamp-1`) and chips keep a fixed size.
- **specified layout, equal spacing:** Build the layout as specified: equal spacing means equal values, and a relative request uses `%`, `svh` or `clamp()`.
- **misalignment:** Fix misalignment in the section's own spacing, not a component's padding.
- **compact UI:** Make UI compact by restructuring it, not by shrinking padding.
- **aspect ratio notation:** Ratios in lowest terms (`aspect-[5/1]`).
- **widths, responsive check:** Check every width in a real browser with the worst content: longest text, every script, smallest screen.
- **responsive CSS:** Decide responsive behaviour in CSS.
- **container queries:** Use container queries in resizable containers, where the viewport says nothing about the space.
- **height media queries:** Pair a height query with a width condition, or it fires on a short desktop window.
- **hiding content:** Do not hide content to fix a layout, except a purely decorative image.
- **two copies, breakpoints:** To place text differently at two widths, render two copies and hide one, but never show two versions of a control at once.
- **translations, overflow, truncation:** Fix long translations with truncation or max width before per-language selectors.
- **viewport height, `svh`, `dvh`:** Use `100svh` where `100dvh` would relayout.
- **flash on load, hydration:** No flash on load: theme is right before hydration, placeholders hide without waiting for mount, no column count from a measured width, client-only data starts from a default.
- **flash on close:** No flash on close: keep dialog content until the transition ends.
- **fractional pixels:** Round fractional pixels.
- **image space, layout shift:** Reserve image space by aspect ratio at every breakpoint.
- **skeleton size:** A skeleton matches the loaded sizes, shapes and count.
- **low-priority images:** Show low-priority images by default and hide on error, since a hidden one never loads.
- **changing numbers, counters:** Changing numbers use `tabular-nums`, right-aligned, with a width in `ch`.
- **layout shift on state change:** A state change moves nothing else.
- **hover affordances:** Hover affordances are absolute or always rendered, revealed by opacity and transform.
- **animated text:** Animated text reserves its final size, measured after `document.fonts.ready`.
- **control size:** Size a control explicitly, not from inherited text.

## State, forms and lists

The screen should never claim something the server has not done, leave the user stuck, or act on items they cannot see.

- **disabled controls:** Disable a control that cannot act yet.
- **form validation timing:** Show validation only after interaction, and reset the dirty baseline after initial data loads.
- **unavailable options:** Disable an unavailable option and keep it visible, so users know it exists.
- **backend options:** List only options the backend accepts.
- **submit, redirect, double click:** Await the request before navigating, redirect only on success, and block a second submit.
- **separate forms:** Each flow has its own form and page.
- **conditional fields:** Show conditional fields only when needed.
- **labels, descriptions:** Every input has a label and description.
- **field formatting:** Build validation and formatting into the field.
- **skeleton, loading:** Render the skeleton at once: the content's core shape, one shared shimmer.
- **pending button, spinner:** A control that starts a request shows it and is disabled, and no global cursor rule overrides its wait cursor.
- **loading text:** Loading text keeps the idle layout.
- **loading and polling limit:** Bound every loading or polling state (fixed checks at a fixed interval, then stop), so the page never hangs on a spinner.
- **content while saving:** Keep content on screen until the server replies.
- **optimistic updates:** Mutate optimistically inside the rendering component, mark the item pending, leave the source state alone.
- **bulk selection:** Clear a bulk selection when its items leave the view, and act on exactly the visible selected set.
- **client-side filtering:** When the client re-filters server results, match every field the server matched, or a real result looks empty.
- **stored UI state:** Store the non-default state only, so the default needs no data.
- **hover, touch:** Gate hover with `@media (hover: hover) and (pointer: fine)`, in the component's own styles, and keep any scale subtle.
- **hover background:** A hover background follows the radius, on an element with no outer margin (a margin is a gap where hover drops).
- **shade before interaction:** Nothing is shaded before interaction.
- **open trigger:** A trigger keeps its hover style while its popup is open.
- **overlays, `pointer-events`:** Decorative overlays get `pointer-events: none`.

## Motion

Motion explains a change. It costs layout work on every frame, so only what changed should move.

- **layout thrashing, reflow:** Batch layout reads before writes, since mixing them forces a reflow per element.
- **scroll and drag reads:** On scroll and drag, prefer `offsetWidth` and `scrollTop` to `getBoundingClientRect()`.
- **subtle motion, easing:** Keep it subtle: gentle easing, a simple blur and fade up, only items that entered, growing from zero size.
- **first mount:** No animation on first mount, except elements shown conditionally.
- **CSS transitions:** State changes and pointer effects are CSS transitions.
- **animation library, keyframes:** Sequencing, drag and tuned easing use the project's animation library, else keyframes.
- **layout tracking:** No custom layout-tracking composable.
- **animation targets:** Target only elements marked with an attribute.
- **stagger:** Stagger many updates.
- **idle loops:** Pause idle loops.
- **content swap, height animation:** When content swaps, animate the container's size, not a morph of every child.
- **`translate`, `scale`:** Animate 2D movement as one `translate` and scale as `scale`, so one does not overwrite the other.
- **hover transform:** No CSS `:hover` transform on an element JS transforms.
- **inline styles:** Clear temporary inline styles.
- **blur:** Even pixel blur radii.
- **text duration:** Text animation duration follows text length.
- **FLIP, layout animation:** Inside JS layout-animated (FLIP) elements, centre with flex: they can force `display: block`. Match the element's resting size and radius to its slot.

## Icons and images

One source per asset, sized for where it shows, so themes and fixes reach every use.

- **inline SVG, new icons:** No SVG markup in components or scripts. Add icons to the icon set.
- **broken SVG:** Fix a broken SVG in its file, not with CSS.
- **logos, brand marks:** Brand marks come from the official source, optimized, no background, `currentColor`.
- **glows, blobs:** Glows and blobs are CSS, not SVG files.
- **illustrations:** No hand-drawn illustrations.
- **icon style:** One icon style per screen, with meanings that match the actions.
- **lazy loading:** Lazy-load below the fold.
- **image priority:** Prioritise images that decide first-paint layout.
- **image size:** Serve images at rendered size.

## Accessibility

Keyboard and screen reader users get only what the markup says, not what it looks like.

- **buttons, links, clickable divs:** Real `<button type="button">`, links and `<label>`s, with a pointer cursor.
- **accordion:** Collapsible headers use the project's accordion.
- **link names:** A link's accessible name holds its full visible text.
- **native `disabled`:** Trust native `disabled`.
- **icon-only labels:** Label icon-only controls.
- **ARIA state:** Bind ARIA to real state.
- **element ids:** Generate ids.
- **double labels:** Do not label a container a heading already names.
- **visually hidden inputs:** Hidden inputs stay focusable, inside a `position: relative` label.
- **focus ring:** Clear focus rings on `:focus-visible` only, card links included.
- **`inert`, unavailable content:** Visible but unavailable content is `inert` on the wrapper, since disabling the card leaves its links reachable by keyboard.
- **tooltips, colour alone:** No key information only in a tooltip, and no current page shown by colour alone.
- **list markup:** `<ul>` and `<ol>` contain only `<li>`, `<script>` and `<template>`.
- **focus order, autofocus:** Focus follows display order and is never stolen on load.
- **tap targets, hit area:** At least 44px between tap targets, and no `padding-inline: 0` on buttons.
- **accessibility audit:** Audits cover skip links, live announcements and heading order.
- **action labels, button text:** Action labels are exact and parallel.
- **ellipsis:** `...` only when a confirmation follows.
- **dead settings:** Remove settings buttons that do nothing.

## Wrapping a library

People who know the library should be able to use the wrapper without learning anything new.

- **mirroring the library, invented flags:** Mirror its options, defaults, behaviour and value types (a CSS easing string). No invented flags.
- **re-exports:** Re-export what callers need, so they never import the library.
- **documented workarounds:** A documented workaround means the wrapper is unfinished.
- **library API, recreating instances:** Use the current major's API, and update an instance through it (`refresh()`) instead of recreating it.
- **instance state, bounds:** Read public properties, never internal `data-*`, which change without notice, and take bounds from the library.
- **patching, extension points:** Use extension points before patching. A patch is minimal, version-pinned, tested and documented.
- **policy options:** Keys, containers and other policy are the caller's.

## Demos and stories

A demo is copied, so it has to be the real thing and show one idea.

- **demo scope:** One concept per demo, about ten items, no decoration. No snap grid when items do not snap.
- **demo purpose:** Show what CSS cannot do.
- **stories, previews:** Mount the real component with real styles, props and reachable states, on stubbed data: a replica shows something users never see.
- **demo controls:** Controls live in the showcase wrapper, not the copied source.
- **showcase and benchmark pages:** Each component has its own page, and stress tests their own benchmark page.
- **scratch page styles:** Scratch pages use existing components and no custom styles.
