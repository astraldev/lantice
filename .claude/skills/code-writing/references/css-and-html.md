# CSS and HTML

Rules for platform-first UI, the cascade, tokens, spacing, type, motion,
interaction states, images, accessibility and browser support.

## Platform first

- **Use HTML and CSS before JavaScript.** Each of these replaces a script:
  - `<dialog>` with `showModal()` for modals
  - `popover="auto"` for light-dismiss overlays in the top layer
  - `field-sizing: content` for auto-growing inputs
  - `<input type="checkbox" role="switch">` for toggles
  - one real `<input>` behind a segmented control, not display spans
  - `:dir(rtl)` for direction, `@starting-style` for entry transitions
  - CSS `resize`, repeating gradients, CSS transitions
  - `min`, `max` and `step` on an input for numeric bounds
- **A native replacement deletes the JavaScript it replaces.** Observers, state machines and post-render DOM queries go in the same change.
- **List the cases a script handled before replacing it with CSS.** Load failures, empty states and placeholders were covered by the script, so the CSS keeps each one.
- **Before moving a modal to `<dialog>`, confirm that no other overlay (login, checkout) must render above it.** The top layer cannot be covered.
- **Positioning floating UI:** use `popover` for top-layer dismissal. For anchoring with flips and arrows, keep a positioning library such as Floating UI. In this developer's projects, CSS anchor positioning was unreliable on complex overlays. Re-test it against the browser floor before switching.
- **Use a headless library for complex widgets** (selects, tabs, menus) when the project has one, instead of building the keyboard model by hand.
- **Size a dropdown to its anchor field by default.** A fixed width drifts from the trigger or overflows the panel.
- **Give every popup of one kind the same offset from its anchor.** Choose the placement from where the anchor sits in the viewport.
- **In desktop or native ports, follow the OS.** Native APIs for paths, the platform's shortcut keys (`Cmd+,` on macOS, not `Ctrl+,`), native font sizes, and bundles opened as apps, not folders.

## Cascade and stylesheets

- **Use one styling system per component.** Utility classes in markup plus rules in a `<style>` block is two systems. Follow the project's choice (BEM, utilities or custom properties) and do not mix in a second.
- **Order `@layer`s by composition depth.** Base atoms below composite components, composite components below consumer styles. Overrides then work without sorting stylesheets at runtime.
- **In a library, do not ship CSS inside Tailwind's `@layer base`, and do not assume the consumer uses Tailwind.** Unlayered or Tailwind v3 consumers misorder it. When a project supports both Tailwind v3 and v4, check both syntaxes (`bg-[color:var(--x)]` vs `bg-(--x)`, `!flex` vs `flex!`).
- **Do not list every component in one `:where(...)` selector.** Use a shared host class or a layer.
- **Keep component tokens in the component's file.** The global base stylesheet holds base tokens only.
- **A unitless `0` in a length `calc()` is invalid.** `calc(1rem - 0)` subtracts a number from a length. A custom property used in a length `calc()` carries a unit even at zero (`0px`).
- **Before changing a styled element, read its whole rule chain and every place that consumes the value.** Check base classes, `:deep()`, responsive and dark variants, wrapper spacing, user-agent defaults, and any other rule (CSS `order`, `<use>` and `<defs>`) that reads the same value.
- **Pass dynamic values to CSS through a data attribute or a custom property.** A style-block value binding, or `:deep()` with `!important` to reach a teleported element, breaks when the markup moves, and a static attribute beats a binding.
- **For state that one component shows to a distant one, use a global `:has()` rule.** This avoids drilling a prop through the tree.
- **List each custom property a component reads at the top of its stylesheet, with one line on what it does.** Avoid nested `var(--a, var(--b))` fallback chains and state which variable overrides which.
- **Do not add a `z-index` without an overlap you measured.** Remove values copied from elsewhere, since native overlays already stack correctly.
- **In Tailwind with SCSS, do not write `@apply` with an important utility.** Put the important modifier on the class in the template, or write a plain rule.
- **In Tailwind, keep complex arbitrary selectors out of class strings.** A chain such as `[.x:focus-within:has(:focus-visible):not(:has(input:checked))_&]:ring-1` belongs in a short rule or a simpler structure.

## Tokens and colour

- **Use the named token whenever one exists, for every colour.** No raw hex or `rgb()` values (`#9ca3af`), no volatile numeric ids, no palette greys the project does not use and no hand-written brand hex in a class string.
- **Name a colour that only one component uses as a variable in that component's stylesheet.** It is not a global token, and a surface that sits on the page uses the existing background variable.
- **Never change a shared token for one screen.** Adjust at the call site, or add a half step (such as `2.5` between `2` and `3`) consistently across the scale. Font sizes and spacing follow the rem rule under Type.
- **When an arbitrary value (a box shadow, a radius) appears in several places, make it a shared token.** Only the colour varies at the call site.
- **Do not use opacity to make a colour muted.** Use the project's token pair, and use `color-mix()` when layered elements move over each other so they do not show through.
- **A colour rewritten in another notation must resolve to the same value.** Rounded `hsl()` values drift, so find the original in `git` and convert it exactly.
- **Style browser autofill to match the design,** border included.
- **Do not add new uses of a `@deprecated` token.** Leave existing uses in untouched files alone.
- **Pick border tokens by the edge they join.** A toggle attached to a sidebar uses the sidebar's thin 1px divider border, not the thicker outline used on form controls.
- **Check text contrast in light and dark mode.** Secondary and help text pass WCAG AA on every surface, form inputs follow the same rule, and solid coloured buttons and badges use white text.
- **Check each semi-transparent tint per theme.** A tint that reads well on light can wash out on dark, so set a stronger one for dark.
- **In dark mode, lower border contrast and drop borders on hover rows.**
- **Set the `html` background and `color-scheme` to the page theme.** Otherwise overscroll flashes white.

## Type

- **Use a relative `line-height`.** Unitless, or a ratio utility such as `leading-snug`, because a fixed length (`!leading-7`, `22px`) does not scale with the font.
- **Use one type scale.** Help and secondary text sit at body size, the smallest step is for badges and metadata, and the project's text variants (body for paragraphs, compact for dense rows) replace ad-hoc sizes.
- **In Tailwind, add a missing font size or spacing as a rem step with its line height.** A `px` literal or an arbitrary value breaks user scaling, and `text-base` is the model for a 16px step.
- **Declare the font family once at the root.** Components inherit it, and a repeated `font-family` or `@font-face` copy bloats every chunk's CSS.
- **In Tailwind, style rendered markdown with the typography plugin (`prose`),** not hand-written element rules.
- **Only the primary button is semibold.** Other buttons use regular weight.
- **Fix alignment at the font-metric level,** not with a `-translate-y-px` nudge on an icon.
- **Prevent headline jumps from `font-display: swap`.**
- **Use monospace only for code and identifiers,** at a readable size. Never for UI labels or table headers.

## Spacing and alignment

- **Keep spacing on the project's grid** (often 4px). Padding, row heights and gaps are multiples of the grid. Put 1px borders inside the box (`box-sizing: border-box`) so they do not push heights off the grid.
- **Align icons by their visible glyph,** not by the SVG's outer box.
- **Balance padding optically** when an icon sits on one side of a chip.
- **Give siblings the same edges and heights.** Adjacent cards, nav items and panel rows line up. Do not centre one label among left-aligned rows.
- **Keep numeric steps consistent across a whole scale.** Fix the progression, not one outlier.
- **Match sibling heights with `align-self: stretch` and `min-height`,** not fixed heights.
- **Remove double chrome.** No inner border inside a bordered panel, no `<hr>` between grid sections that already have gaps, and no border on every region of a dialog. Use few dividers and keep input backgrounds consistent.
- **Let rows of items wrap, with flex and not grid.** Grid cannot wrap content onto a new row, and `flex-wrap: nowrap` with fixed minimum widths overflows on narrow screens.
- **Keep a label on one line and a chip at a fixed size.** Use `nowrap` or `line-clamp-1` with truncated text, and add no `max-width` that makes a long translation wrap to extra lines.
- **When removing visual chrome, keep the spacing.** Dropping `sticky`, a radius or a background should leave the wrapper's padding.
- **Use CSS grid for fixed page structure, with short class lists.** Do not rebuild a simple column layout with width hacks, per-breakpoint regrouping or row counts at every breakpoint.
- **Build the layout the way it was specified.** A request to place an element somewhere means moving it and reworking the layout around it, equal spacing above and below means equal values, and a relative request uses `%`, `svh` or `clamp()` instead of a fixed height.
- **Fix visual misalignment in the titles' and sections' own spacing,** not by inflating a component's padding. Read how sibling screens space the same elements before picking values.
- **Make a UI compact by breaking it up and placing parts well.** Shrinking padding or clamping `max-width` does not do that.
- **Space siblings with `gap`, not margins on the children.** A margin couples the child to one parent layout.
- **Write aspect ratios and fractions in lowest terms.** Use `aspect-[5/1]`, not `aspect-[910/182]`.

## Responsive and stable layout

- **Check every width in a real browser after a layout change, not only the phone width.** Modals, headers, grids and tables adapt, long text truncates consistently, and the page stays balanced at each width.
- **In a component that lives in a resizable container, use container queries.** Viewport media queries and sidebar-state checks do not follow the space the component has, and container queries need no JavaScript.
- **Decide responsive behaviour in CSS.** Use `order`, container queries and data-attribute modes, not template branching or a script that picks the mode by width.
- **Pair a height-only media query with a width condition.** Alone it fires on unrelated screens, such as a short desktop window.
- **Do not hide content to fix a layout.** Change the wrapping, the control type or the structure, and hide only a decorative image that carries nothing after checking the design.
- **To place the same text differently at two widths, render two copies and hide one.** That is safer than restructuring a layout that already works at the other width.
- **Never show two alternative versions of the same control at once.** A normal control and its compact replacement switch at a breakpoint.
- **Fix overflow and long-translation layout with CSS first.** Use max width, truncation or a line clamp before a per-language selector, reach for that only where CSS cannot help, and prefer one global fix over several language fixes.
- **Use `100svh` when `100dvh` would trigger expensive relayout** as the address bar moves.
- **No flash on load, including after hydration.** Default theme styles are correct before hydration, a server-rendered placeholder does not wait for mount to hide, and a column count is not picked from a width measured after mount. Round fractional pixels.
- **No flash on close.** Keep a dialog's content mounted until its close transition finishes.
- **Show a low-priority image by default and hide it only on error.** An image with `display: none` and low fetch priority never loads.
- **Reserve an image's space with its aspect ratio, and make the placeholder match.** Check the ratio at every breakpoint.
- **A skeleton has the loaded layout's box sizes, padding, shapes and count.** Compute its height from the font size and line height, and show only the sections that render.
- **Changing numbers must not shift layout.** Use `font-variant-numeric: tabular-nums`, right-align the numbers and reserve a fixed width in `ch`, and do not measure glyph widths in script.
- **A state change must not move anything else.** Swapping follow and unfollow, text and edit mode, or an empty and filled list keeps the container width and the reserved space, and a fading element keeps its box through opacity.
- **Put a hover-revealed affordance in absolute position, or render it always and reveal it with transform and opacity.** Mounting or resizing it on hover pushes the layout.
- **Animated text reserves its final size.** Measure with a hidden copy after `document.fonts.ready`.

## Motion

- **Read layout first, then write.** Never read `scrollWidth` or `getComputedStyle` and write styles inside the same loop. That forces a reflow per element.
- **On scroll and drag paths, prefer `offsetWidth`, `offsetHeight` and `scrollTop` over `getBoundingClientRect()`.**
- **Keep motion subtle, and do not animate everything.** Gentle easings beat exaggerated springs, and a simple blur and fade up beats animating every item. Work out which items entered and give only those a duration, start entering items from zero size, and drop a layout morph that looks cheap.
- **Keep a simple state change or pointer effect in CSS.** Sequencing, merged enter and drag animation and tuned easing use the project's animation library, and neither case gets a custom composable that tracks layout. Without an animation library, keyframes in the component's styles are the default.
- **Mark the elements that animate with an attribute and target only those.** Measuring or retargeting every row on each switch costs layout work for nothing.
- **When content swaps inside an element, animate that element's height and width.** Otherwise entering content clips or flashes, and a layout morph of many children is still not tweened.
- **Use even pixel values for blur radii** (`2px`, `4px`, `6px`). Odd values cost more to render.
- **Stagger updates to many items** instead of flashing them all at once.
- **Stop idle loops.** A particle loop with nothing to animate is paused.
- **Do not animate on first mount** unless the element is shown conditionally.
- **Do not fight JS transforms with CSS `:hover` transforms on the same element.**
- **Clean up temporary inline styles** (such as `transition: none`) when the move ends.
- **Animate 2D movement as one `translate`,** not separate `translate` and `transform` tweens. Animate scale with the `scale` property and do not repeat a long `transform` keyframe, since each individual property leaves the others in place.
- **Size text animation durations by text length** so the text finishes before the next pause.
- **Inside elements that a JS layout animator moves, centre with flexbox, not grid.** FLIP animators (libraries that measure an element before and after a layout change and animate between the two) sometimes force `display: block` mid-transition, which breaks `place-items: center`.
- **Match an animated element's resting size and radius to its slot.**

## Interaction states

- **Gate hover effects with `@media (hover: hover) and (pointer: fine)` and keep any scale subtle.** Fix a touch-hover problem in the component's own style block, not with a new shared variant.
- **A hover background follows the element's border radius and sits on an element with no outer margin.** A margin opens a gap in the hover area where the hover drops.
- **Show no hover or active shade before the user interacts.**
- **While a trigger's popup is open, keep the trigger in its hover style.**
- **Give a decorative overlay or pseudo-element `pointer-events: none`.** It must not block clicks on the content under it.

## SVG and icons

- **Keep raw SVG markup out of components and script arrays.** Use an existing icon, the sprite or a `.svg` file, and add a new icon to the icon set and render it through the project's icon component.
- **Take brand marks from the official source as optimized SVGs, with no background and every part set to `currentColor`.** Load them as files or sprites, merge duplicate paths, drive colour through classes, and remove unneeded clip paths so they follow the theme.
- **Build decorative shapes (glows, blobs) with plain CSS,** and use an SVG filter for any shift or tilt. Do not ship them as SVG files.
- **Use one icon style per screen.** Do not mix circle-badged icons with plain outline icons.
- **Match each icon's meaning to its action.**

## Images

- **Lazy-load images below the fold.** The first screen should not wait on them.
- **Give high priority to images that decide first-paint layout.** A tab strip that shifts when its category images arrive needs them loaded first.
- **Optimize every image to the size it renders, and serve the compiled output.** A raw source may be as large as it needs to be, and a multi-megabyte compiled image means the approach is wrong.

## Accessibility

- **Use real interactive elements.** `<button type="button">`, not a clickable `<div>` or `<a role="button">`. Clickable text is a link whose accessible name holds the full visible text, with `cursor: pointer`. A caption is a `<label>` so it focuses its input, and a collapsible header uses the project's accordion.
- **Let a native `disabled` button do its job.** It has its own style and does nothing, so add no extra guard or class for it.
- **Label every icon-only control.**
- **Drive ARIA state from real state.** `aria-busy`, `aria-invalid` and `aria-disabled` are bound to the value they describe.
- **Generate ids** instead of hardcoding them.
- **Do not label a container twice.** No `aria-labelledby` or `<legend>` on a group a heading already names.
- **Keep visually hidden inputs focusable,** and give their parent `<label>` `position: relative`.
- **Show clear focus rings,** including on card links and through `:has(:focus-visible)`. Show them on `:focus-visible` only, with no outline on a mouse click.
- **Make content that is visible but unavailable `inert` on the wrapper that holds its focusable children.** Disabling the card alone leaves inner links reachable by keyboard.
- **Do not hide key information behind a tooltip.** Put the description under its label.
- **`<ul>` and `<ol>` contain only `<li>`, `<script>` and `<template>`.** A transition wrapper between the list and its items is invalid.
- **Move keyboard focus in the order items are displayed, which can differ from DOM order.** Use position primitives, not sibling order.
- **Make hit targets big enough.** No `padding-inline: 0` on buttons. Leave at least 44px between tap targets.
- **Do not signal the current page by colour alone.**
- **Do not steal focus on page load.** An initially open popover must not grab focus.
- **Include skip links, live announcements and a correct heading order** in any UI audit.
- **Write exact, parallel action labels.** Use `...` only when a confirmation follows, not when a submenu opens. Remove buttons for settings that do nothing.

## Browser support

- **The project defines its browser floor once.** Read it before using a feature.
- **Check support against primary sources.** MDN compat data, engine release notes or caniuse, plus a grep of the repo for existing use.
- **Test a workaround in every engine the project supports,** and name the engine it targets in the code. Examples: Safari's `keyCode === 229` IME guard, forced-colors focus rings.
- **Do not change a shared default for one user's setup, and do not ship an experimental feature to production.** Give any new CSS feature a fallback for the engines in the floor.
- **No vendor-only CSS.** Use the standard, or every vendor prefix when there is no standard. If only one engine has a feature, build the UI another way.
