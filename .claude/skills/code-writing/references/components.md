# Components

Rules for component boundaries, overrides, props, forms, loading states, lists,
library wrappers and demos.
Framework mechanics live in [`stacks/vue.md`](./stacks/vue.md),
[`stacks/nuxt.md`](./stacks/nuxt.md) and
[`stacks/react-native.md`](./stacks/react-native.md).

## When to make a component

- **Extract a component when markup repeats, owns state, wires accessibility, or no longer fits on one screen.** Static one-off markup stays inline in its page.
- **Keep a component with one consumer in that consumer's app,** not in the shared UI library.
- **Give sections that look different their own components.** One component that renders unlike layouts from a config object grows a new config field for every case. Rendering uniform rows from data is fine.
- **Make a new component for a different meaning.** Repurposing a selection row as a navigation link breaks its existing callers.
- **Fix a shared component's bug inside the shared component.** An override in one consumer leaves every other consumer broken. This covers missing prop forwarding and heights that break the spacing grid.
- **Keep a variation one screen or consumer needs at that call site.** A one-screen visual change composes variants and class props, and a gate, a longer duration or an extra payload field stays in the consumer so shared code stays feature-agnostic. When the shared helper has no option for the variation, add the option with today's value as its default and pass the new value from that caller.
- **A shared composable, plugin or helper takes its options from the consumer.** It holds no option and no branch for one feature.
- **Do not change a shared component to suit a new page.** Build the new design separately, keep existing features and the old look behind a prop in a restyle, and update every consumer when the contract changes instead of mapping inside the component.
- **Core UI primitives do not import each other.** Redefine the small local value (a variant type, a radius map) instead.
- **Expose the same properties and events in every framework target.** A custom element and its Vue and React wrappers use matching names.

## Building from what exists

- **Compose from what the design system already has.** Its components (button, listbox, combobox, file input), utility classes, mixins and global element styles (links, scrollbars, ellipsis) come before hand-written markup or a new style, and new UI matches the existing design in alignment, sizing and colour.
- **Read a component's props, variants and defaults before building or overriding.** Use its own prop for an effect (loading, shine, a link variant), its default close control and its layout, route calls through the project's helper, and follow how siblings handle data access and errors.
- **Keep simple components simple.** An alert does not need form-control plumbing, transition wrappers or a `busy` prop nobody passes.
- **Do not add wrapper elements that carry no style or semantics.**
- **Match new elements to their neighbours** in padding, radius and colour.
- **Keep repeated affordances consistent.** Sibling cards use the same arrow icon and the same tag style.
- **Use the project's icon component** to render icons. Prefer text-only buttons in dense toolbars unless the icon adds meaning.
- **Detail dialogs:** a compact metadata table, relative times, and one close button in the header (not another in the footer).

## Overrides

- **Let a caller override the styling of every distinct region of a reusable component.** How depends on the styling system:
  - In a Tailwind project, expose a `*Class` prop per region and merge it with `cn()` (`twMerge(clsx(...))`), caller classes last.
  - In a BEM or custom-property project, expose the region as a stable class or `part` and its tokens as custom properties.
  - A layout block used in exactly one place inside the component is exempt.
- **Keep internal sizing out of reusable layout components, and handle theming inside the component.** A fade or mask is a class the caller sets, not a prop.
- **A part a component provides by default (a handle, an icon) can be restyled, replaced or turned off by the caller.**
- **Never use `!important` to make an override win.** Fix the order or the layer, and do not change a global selector or a shared library class for one component. Scope the change to that component.
- **Implement an opt-out as a conditional token, not a parallel variant.** `!disableSpacing && BASE_SPACING`, not a second `baseNoSpacing` variant.

## Props and state

- **Every prop has a caller and a clear shape.** Delete props nobody passes. Before adding an option, ask whether callers need it and start with a boolean. Group paired options (`enter` and `leave`) into one object.
- **Do not add a single-purpose layout prop (`height`) when a class or style prop already carries it.**
- **Put one concept in one prop or a config object.** Unrelated props (placeholder, value) must not imply behaviour, and a workaround prop documents the general mechanism, not the one use case.
- **Prefer one boolean prop over a string enum, name it for the thing it affects, and let the flag take no value.** Use `defer-icons`, not `loading="lazy"`.
- **Type a prop to the exact shape it takes.** A ratio is a template-literal type, not `string`, and a component that only renders a slot takes no other props.
- **Write static copy in the component.** A slot is for content the caller varies.
- **Defaults work without the caller repeating them.**
- **Sibling components accept the same options** for the same behaviour.
- **Make the caller opt in to each behaviour.** Do not infer one flag from another, and keep a placeholder icon or a gradient off unless the caller asks.
- **Key a list by a stable id, not by a display name.** A rename must not reorder or remount the item.
- **Keep views declarative.** Ternaries, `||` label fallbacks, inline objects and multi-line handlers move above the template or the `return`. The view binds named values.
- **In a builder or timeline API, an omitted offset means "after the previous step",** not "at zero".
- **Use cancellable timers for sequences.** `setTimeout` with a stored handle and `clearTimeout`, so pause, reset and unmount stop cleanly. Not an ad-hoc `sleep()`.
- **Sort dated lists by date,** not by file name.
- **Serve per-item data like icons from the data model,** not from a frontend map keyed by display strings. Where the client owns the catalogue, key by its stable id and read labels from it, not from backend strings.
- **Use slots for content.** Pass a trigger through a `trigger` slot instead of a set of `trigger*` props. Let a table caller render row actions in a cell slot instead of passing a `rowHasActions` predicate. Use an existing layout slot before building a sticky wrapper.
- **Expose open, close and toggle through slot props.** Do not add event bindings or `defineExpose` for control.

## Forms

- **Disable a control that cannot act yet instead of raising an error after the click.** Show validation only after the user has interacted and never on an empty form, and reset the dirty baseline after the initial data fills the form.
- **Disable an unavailable option and keep it visible.** Do not hide it, and list only the options the backend accepts.
- **Await the request before navigating, redirect only on success, and guard the submit against a second click.**
- **Give each distinct flow its own form component on its own page.** Do not share one form between two flows.
- **Show a conditional field only when the flow is known to need it.** Give every input a label and a description.
- **Build validation and formatting into the field,** such as grouping a pasted code.

## Loading and pending states

- **Render the loading skeleton eagerly so the page is never blank.** It needs the core shape of the content (block paragraphs for text), not an exact copy, one reusable shimmer, and the shine stays inside its bounds.
- **A control that starts a request shows it.** Use the component's own loading prop or a spinner on its icon, disable the control, and check that no global cursor rule overrides a wait cursor.
- **Keep the loading text in the same layout as the idle text.** A smaller loading label shifts the layout, so fix it in the shared component.
- **Bound every loading or polling state.** Use a fixed number of checks at a fixed interval, then stop, so the page is never stuck on a spinner.
- **Keep existing content on screen until the server replies.** An action must not empty the list it works on.
- **Make a mutation optimistic and mark the changed item as pending (disabled, loading header).** Apply the optimistic change inside the component that renders it so the source state is untouched.

## Lists and selection

- **Clear a bulk selection when its items leave the view (search, filter, page, tab, sort), and act on exactly the visible selected set.** Gate the selection and the confirmation on the resolved count, not the basket length.
- **When the client re-filters server results, match every field the server matched.** An empty result for a query the server answered is a defect.
- **Store the non-default state (collapsed), so the default (open) needs no stored data.**

## Wrapping a library

- **Mirror the library.** Same options, same defaults, same behaviour. No invented flags, no extra overloads, no magic the library does not have.
- **Accept the platform's own values.** Take a CSS easing string, not a custom easing object.
- **Re-export what callers need through your entry points.** A caller should not install or import the underlying library directly.
- **Cover the surface callers need, and fix gaps inside the wrapper.** A documented workaround for a wrapper limit means the wrapper is unfinished.
- **Use the library's own API and the current major version's idioms** instead of emulating features by hand or rebuilding instances to apply a change.
- **Read state from the instance's public properties.** Never query the library's internal `data-*` attributes.
- **Take element bounds from the library that already computes them,** not from `getBoundingClientRect` on a child.
- **Use the library's extension points before patching it.** If a patch is unavoidable, keep it minimal, pinned to a version, tested, and documented.
- **Expose policy as configuration.** Let the caller choose keys and containers instead of hardcoding them.

## Demos and stories

- **One concept per demo.** Keep preview lists short (about ten items).
- **No decoration that is not the point.** No background glows, pulsing pills, exaggerated springs or `01 / 02` eyebrows.
- **Keep demo controls in the showcase wrapper,** not in the example source the reader copies.
- **Show what CSS cannot do.** A JS animation demo for a motion plain CSS covers teaches the wrong tool.
- **Do not draw a snap grid when items do not snap.**
- **Put stress tests on their own benchmark page** with realistic nested DOM.
- **Stories use real props and states.** No props the component does not accept, no states it cannot reach.
- **A preview or dev page mounts the real component with its real styles and stubbed data.** A rebuilt replica or a reduced setup shows something users never see.
- **On a dev or scratch page, use the existing utilities and components and write no custom style block.**
