# Vue

## File order

`<script setup lang="ts">` first in new components, else match the file. Inside: imports, `defineOptions`, module constants and style maps, exported prop types, `defineEmits`, `defineProps`, `toRefs(props)` directly after, then composables, refs, computeds, handlers, watchers, `defineExpose`, lifecycle hooks. In Nuxt, `useSeoMeta` goes last.

- **declaration order:** Put a declaration next to its peers, and a ref next to its computed.
- **composable results:** Bind composable results to named constants.
- **component name, recursion:** `defineOptions({ name })` for recursion gets a one-line reason.

## Templates

- **template logic, ternaries, `:class`, `:style`:** Markup and bindings only. Ternaries, `import.meta` checks (they fail to compile), inline class or style arrays and objects, config objects and handlers longer than one call go in the script.
- **`v-if`, animated content:** Keep animated content mounted and toggle a `visible` prop. `v-if` kills the leave transition. Start from a typed empty stub, not `null`.
- **`createReusableTemplate`:** `createReusableTemplate` for markup repeated in one component only.
- **`data-*` attributes:** Bind `data-*` to `cond || undefined`, so `[data-x]` selectors work.
- **`v-once`:** `v-once` for HTML that JavaScript manages.
- **`<img>`, empty src:** Render `<img>` only when its source exists.
- **inline components, punctuation:** Keep inline components flush with punctuation, through the formatter's inline-element list if needed.
- **`v-html`, sanitising:** Developer-authored HTML uses the trusted path. Sanitise only user content, and do not loosen the sanitiser for one consumer, since it ships to every client.

## Styling

- **BEM:** BEM projects: scoped `<style>`.
- **`:deep()`:** Reach child markup with the child's selector inside `:deep()`: `:deep(.heading h1)`.
- **Tailwind:** Tailwind projects: utilities, no new stylesheets.
- **`cn()`, caller classes:** Merge caller classes with `cn()` in a computed.
- **style maps:** Follow how siblings hold styles: a module-scope style map (`as const`, `keyof typeof` keys, paired `dark:` classes), or the block below.
- **`<tailwind>` block, inline classes:** Projects with the `vue-tailwind-block` plugin: under six classes stay inline. Six or more, or a variant set, go in `<tailwind lang="yaml">`.
- **one-class variants:** A variant that differs by one class and layout classes stay in markup.
- **class strings:** No class strings in TypeScript, and no `dark:` group that repeats `dark:`.
- **keyframes, `@property`, `clip-path`:** Keyframes, `@property` and `clip-path` go in scoped styles. For Shadow DOM, hoist `@property` to a shared stylesheet.

## Props, events and slots

- **`withDefaults`, props:** `withDefaults(defineProps<Props>(), {...})`, objects from a factory or `undefined`, `*Class` props `""`.
- **destructuring props:** Read props through the object. Destructure only a discriminated union `withDefaults` breaks, with explicit `= undefined`.
- **emits, callback props:** Emit events, not callback props.
- **shared composable:** A component that can import the shared composable calls it directly.
- **event bus:** An event bus is only for features with no import relationship.
- **`$attrs`, `inheritAttrs`:** Forward native attributes with `inheritAttrs: false` and `$attrs` on the real target, not props like `ariaLabelledBy`.
- **`v-model`, `defineModel`:** Use the project's v-model helper (`defineModel`, a sync helper). Leave working bindings alone.
- **empty slot:** An empty slot the caller passed renders nothing. Collapse it with `:empty`, not slot inspection.
- **optional slots, scoped slots:** Guard optional slots with `v-if="$slots.default"`, and expose useful state through scoped slots.

## Reactivity

- **duplicate state, dedupe:** One source per piece of state. Merge extra data into it instead of a parallel computed with its own dedupe.
- **store, fetching:** Read the loaded store first, fetch only what is missing, and write fresh data back to the shared cache.
- **plain variables, untracked state:** Plain variables for state the template never reads, since tracking it buys nothing.
- **static source:** Loop over the static source when no reactivity is needed.
- **`shallowRef`, `ref`:** `shallowRef` for booleans and external mutable instances (with a version counter), `ref` for strings and objects (mutating an object in `shallowRef` updates nothing). Do not convert a `ref` whose nested fields are read.
- **template refs:** `useTemplateRef` for template refs.
- **per-frame callbacks:** No refs in per-frame callbacks, where tracking causes jitter.
- **debounce:** Debounce writes from hot events.
- **`watch`, `watchEffect`:** A watcher is a last resort: use a computed, a call where the change happens, or VueUse. Give explicit sources, compare structurally while ignoring callback fields, never `watchEffect` on params with callbacks (it loops), and stop one-time watchers.
- **getters, `toValue`:** Pass getters to composables that call `toValue()`.
- **top-level `await`:** `getCurrentInstance()` still works after a top-level `await` in `<script setup>`.

## Composables

- **composable names:** `use<Entity>`, singular.
- **composable API:** Return state and intent-level actions (`loadNextPage`), with wiring inside. Rules come from the caller.
- **bypassing a composable:** Fix a broken composable call instead of bypassing it.
- **splitting composables:** Split fetching, derivation, rendering and actions. Keep a feature's actions and their state in one place.
- **search:** Apply search at the render site.
- **page work, plugin, store:** One-page work stays in the page, startup wiring in a plugin, and unpersisted state in a composable, not a store.
- **VueUse, listeners, timers:** Use VueUse, `ufo` and `scule`, not hand-written listeners, timers or URL parsers.
- **`useId`:** `useId()` for ARIA ids.
- **mixins:** No `mixins`.
- **SDK setup:** Initialise an SDK once, never in a click handler.
- **removing listeners:** Remove only your own handler.
- **per-item work:** Do per-item work once in the parent that has the list.
- **`provide`, `inject`:** Pass values instead of injecting a provider, unless panels rendered by another page must follow the same behaviour.
- **`hasInjectionContext`, `Symbol.for`:** Guard `inject()` with `hasInjectionContext()`, and use `Symbol.for(...)` keys across bundles.
- **`app.provide`:** Keep `app.provide` helpers Vue-only: Nuxt is configured through Nuxt config.

## Animation

- **transitions:** Use the project's transition and transition-group components before writing your own, with no wrapper added for hooks.
- **enter and leave:** Enter and leave move together with a short non-linear ease.
- **animation files:** A feature's animation definitions sit in their own file beside it.

## i18n

- **i18n keys:** A feature's keys share one ancestor key, since flat keys collide, grouped by role (columns, states, labels), without over-nesting.
- **locale files:** With per-module locale files, a feature with many strings gets its own.
- **literal keys, `t()`:** Write full literal keys, never built from a variable, so they can be searched, and call `t()` where text renders. Data modules return keys.
- **string fragments:** Fold fragments like "(optional)" into the string.
- **i18n scope, `useI18n`:** Prefer `useI18n({ useScope: "parent" })` to an `<i18n>` block in children. If it fails, find out why before passing `t`.

## Vue checks

```bash
grep -nE ':class="[[{]|:style="|import\.meta|<!--' <file>   # in <template>: no inline arrays or objects, import.meta or banners. A named :style binding is fine
sed -n '/<template>/,/<\/template>/p' <file> | sed 's/?\.//g; s/??//g' | grep -nE '\? [^:]+ :'   # template ternaries
```
