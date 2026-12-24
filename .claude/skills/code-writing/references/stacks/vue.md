# Vue

Rules for Vue single-file components, templates, props, slots, reactivity and
composables. The general rules still apply.

## File order

Start new components with `<script setup lang="ts">`, or match the block order
of the file you are editing. Inside the script, keep this order:

1. imports
2. `defineOptions`
3. module-scope constants and style maps
4. exported prop types
5. `defineEmits`, then `defineProps` (with `withDefaults`)
6. `toRefs(props)` directly after the props, with nothing between them
7. composables, local refs, computeds, handlers, watchers, `defineExpose`, lifecycle hooks

- **Put a new declaration next to its peers.** Refs with refs, handlers with handlers.
- **Keep computeds above handlers and put watchers and lifecycle hooks after the functions.** A pure helper may sit below. Bind a composable result to a named constant instead of calling it inline, keep a ref next to its derived computed, and in Nuxt put `useSeoMeta` last. Check how a sibling file places a block before placing it.
- **No section banners** (`// 1. Refs`). A long file marks its groups with region markers, and a block whose syntax is not self-explanatory (for example a translation block) gets a marker naming what it is.
- **Delete `shims-vue.d.ts`.** It erases every component's prop types. Vue's language tools type `.vue` imports.
- **When setting `defineOptions({ name })` for recursive rendering, add a one-line reason** so nobody removes it as redundant.

## Templates

- **Templates hold markup and bindings only.** Move into `<script setup>`:
  - ternaries, inside `{{ }}` or in a binding
  - `import.meta` checks (they fail template compilation)
  - multi-line config objects
  - handlers longer than one call
- **No inline class arrays, class objects or `:style` objects.** Bind a named computed instead.
- **No banner comments in templates** (`<!-- Header -->`).
- **Use `v-once` for HTML that JavaScript manages,** rather than making callers pass placeholder elements.
- **Keep animated content mounted and toggle it with a `visible` or `active` prop.** `v-if` removes the element before the leave transition plays, and gating on `null` data causes a glitch on enter. Start with a typed empty stub.
- **Use `createReusableTemplate` for markup that repeats inside one component and nowhere else.** A new component file is for markup used across files.
- **Bind a `data-*` attribute to `cond || undefined`.** Vue omits the attribute only when the value is `undefined`, so `[data-x]` selectors see it correctly.
- **Guard `<img>` on its data.** An image with an empty `src` shows a broken box, so render it only when the source exists.
- **Keep an inline component flush with the punctuation beside it.** If the formatter splits it onto its own line, add the component to the formatter's inline-element list.
- **Render developer-authored HTML (translation strings, static SVG) through the trusted path, and sanitise only dirty or user content.** The sanitiser ships to the client, so do not loosen it for one consumer and disable the features the app never uses.

## Styling

`<tailwind lang="yaml">` below is a custom SFC block from the `vue-tailwind-block` plugin. It only exists in projects that install it.

Follow the project's styling system. Do not mix two.

- **BEM projects:** scoped `<style>` with BEM blocks (`&__element`, `&--modifier`). Reach child or slotted markup by wrapping the child's selector in `:deep()`, as `:deep(.heading h1)`, not `.heading :deep(h1)` and not a bare class on a child component.
- **Tailwind projects without YAML blocks:** merge caller classes with `cn()` in a computed. Put fixed class lists in a module-scope style map (`as const`, keyed with `keyof typeof`), with paired `dark:` classes. Compare how sibling components hold styles and follow them.
- **Tailwind projects:** prefer utilities to new CSS, so no new stylesheet ships. Do not add a new SCSS file for a component, and move a scoped `<style>` that uses `@apply` into utilities or the class block.
- **Tailwind projects using `<tailwind lang="yaml">` blocks:** under six classes stay inline in `class="..."`. Six or more, or a variant set, go in the YAML block. A variant that differs by one class stays inline, and layout classes sit on the markup that uses them. Never store class strings in TypeScript constants. Do not add a separate `dark:` group whose entries already repeat `dark:`.
- **Keyframes, `@property` and `clip-path` go in scoped styles,** whatever the system. When targeting Shadow DOM, hoist `@property` rules to a shared stylesheet, since `@property` does not work inside a shadow root.

## Props, attributes and slots

- **Use `withDefaults(defineProps<Props>(), { ... })`.** Default optional objects and arrays to `undefined` or a factory (`() => ({})`). In Tailwind projects, `*Class` props default to `""`.
- **Take props and function parameters as the object and read fields by name.** Destructure only props typed as a discriminated union that `withDefaults` breaks, and give those explicit `= undefined` defaults.
- **Use emitted events, not callback props.** `@select`, not an `onSelect` prop.
- **Pick the narrowest channel between components.** Parent and child talk through emits, and a component that can import the shared stateful composable calls it directly. An event bus is for decoupled notification between features with no import relationship, and it carries the event instead of exporting internals.
- **Forward native attributes with `$attrs`.** Set `defineOptions({ inheritAttrs: false })` and bind `$attrs` to the real target element. Do not invent pass-through props like `ariaLabelledBy`.
- **Use the project's v-model helper** (`defineModel`, a sync helper, or `update:<name>`). Leave working bindings alone unless asked.
- **An empty slot the caller passed means "render nothing".** `<template #leading />` must not fall back to default content. Collapse the empty wrapper with CSS `:empty`, not slot inspection in JavaScript.
- **Guard optional slots** with `v-if="$slots.default"`, and expose useful state through scoped slots.

## Reactivity

- **Keep one source of truth for each piece of state.** Derive the rest with `computed` or fold extra data into the existing source, since parallel copies and dedupe layers drift apart. Decide when transient state is cleared before adding it.
- **Read from the loaded store before fetching, and fetch only the part that is missing.** When fresh data arrives, write it back to the cache that other views read.
- **Use plain variables for state the template never reads.** `ref` and `computed` add tracking for nothing.
- **Loop over the static source list when the loop needs no reactivity.** Reading `.value` of a store copy adds tracking for nothing.
- **Hold boolean flags in `shallowRef` and strings and objects in `ref`.** A string in `shallowRef` is easy to mutate without triggering updates.
- **Use `useTemplateRef` for template refs,** not a `ref<HTMLElement>()` matched by name.
- **Never read or write refs inside a per-frame callback, and debounce writes from hot events.** Tracking on every frame causes jitter, and one update function collapses repeated calls into one write.
- **Treat a watcher as a last resort.** Derive the value with a computed, call the function where the change happens, or use a VueUse composable. A watch that copies one ref into another is a computed written the long way.
- **Stop a watcher after it has done its one-time job.** A persistent listener left running for init keeps firing for nothing.
- **Hold external mutable instances in `shallowRef`,** with a version counter that computeds depend on. Do not switch an existing deep `ref` to `shallowRef` when callers read nested fields.
- **Pass getters (`() => value`) to composables that call `toValue()`,** instead of wrapping in `computed`.
- **Give `watch` explicit sources,** compare structurally while ignoring callback fields (`onComplete`), and move long callbacks into named functions. This prevents rebuild loops.
- **Top-level `await` in `<script setup>` keeps the component instance.** Vue's `withAsyncContext` restores it, so `getCurrentInstance()` still works after the `await`.

## Composables

- **Fix a broken composable call instead of bypassing the composable** with a raw library call.
- **Name composables `use<Entity>`, singular.**
- **Use `useId()` for ARIA ids.**
- **Return state and intent-level actions from a composable.** `loadNextPage`, not the current page number, with wiring and long config kept inside.
- **Split fetching, derivation, rendering and actions into separate composables.** Keep a feature's actions and the state tracking for them in one place that every consumer imports, and apply a search library at the render site, not in the data layer.
- **Take rules from the caller instead of hardcoding them.** A reusable composable accepts the consumer's rules and works from them.
- **Keep one-off app-level work out of composables.** A timer or sync used by one page lives in that page, and a plugin covers startup wiring. Ephemeral state with no persistence is a composable, not a store.
- **Use VueUse** (`useEventListener`, `useIntervalFn`, `useMouseInElement`), `ufo`, `scule` and the framework instead of hand-writing listeners, timers, wait helpers, URL parsers or draggable interactions. VueUse cleans up with the scope.
- **Use a composable in `setup` instead of patching `mixins`.**
- **Initialise a third-party SDK once and unlisten only your own handler.** Never do it in a click handler, and never clear every handler of a shared event.
- **Do per-item work (preloading, fetching, listeners) once in the parent that already has the list.** Per-card work multiplies cost, so keep each card cheap.
- **Pass the two or three values a composable needs as props or arguments instead of injecting a whole provider.** Use `provide` and `inject` only where panels rendered by another page must follow the same behaviour.
- **Guard `inject()` with `hasInjectionContext()`.** Use `Symbol.for(...)` keys when the provider and consumer may be in different bundles.
- **Keep `app.provide` helpers Vue-only.** In Nuxt, configuration goes through Nuxt config.

## Animation

- **Use a simple CSS transition for a state change or pointer effect.** Use the project's animation library (its transition and animate APIs) for sequencing, merged enter and drag animation, and tuned easing. A custom layout-tracking composable is wrong in both cases.
- **Reach for the project's transition and transition-group components before writing animation by hand.** Do not add wrapper elements only to attach animation hooks. Enter and leave move together with a short non-linear ease, and nothing animates on first load.
- **Put a feature's animation definitions in their own file beside the feature,** not inline in the component.

## i18n

- **Put every key of a feature under one common ancestor key, grouped by role (columns, states, labels), when you first write them.** Flat top-level keys collide across modules. Match the shape of the neighbouring entries, and inside the ancestor keep a short set of same-role strings flat, since over-nesting is as wrong as a flat mix.
- **In projects with per-module locale files, give a feature with many strings a module of its own.** A block of feature keys inside a shared module crowds it and sits apart from the component that renders it.
- **Keep keys as literal strings and call `t()` where the text is rendered.** Data-building modules return keys only. Write the full key path, never one built from a variable, and fold fragments like "(optional)" into the translated string.
- **Prefer the parent scope (`useI18n({ useScope: "parent" })`) to an `<i18n>` block in any child component.** Each child then carries no catalog of its own, and if the parent scope seems not to work, find out why before passing `t` through props.

## Vue checks

Run on each changed `.vue` file:

```bash
grep -nE ':class="[[{]' <file>        # inline class arrays or objects
grep -n ':style="' <file>               # inline style objects
grep -n 'import\.meta' <file>           # must not be in <template>
grep -n '<!--' <file>                   # template comments: delete banners
sed -n '/<template>/,/<\/template>/p' <file> | sed 's/?\.//g; s/??//g' | grep -nE '\? [^:]+ :'   # ternaries in the template
```

In projects with `<tailwind lang="yaml">` blocks, also check: elements with under six classes are inline, elements with six or more are in the block, and no TypeScript constant holds a class string.
