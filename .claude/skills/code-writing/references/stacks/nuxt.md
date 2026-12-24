# Nuxt

[Vue](./vue.md) rules also apply.

## SSR

- **`<ClientOnly>`:** Fix the server path instead of wrapping in `<ClientOnly>`, which hides the SSR bug.
- **`useMounted`:** Do not wrap SSR-safe composables in `useMounted()`.
- **`useState`, `onMounted`:** Seed shared state and randomness with `useState`, not `onMounted`.
- **`onPrehydrate`, hydration:** Use `onPrehydrate` for state that must be right before hydration.
- **`window`, `document`:** Guard `window`, `document` and `requestAnimationFrame`.
- **animation, SSR:** Animate on client navigation only.
- **global listeners:** No global listener changes attributes of server-rendered elements.
- **cookie, localStorage:** State read during SSR goes in a cookie, not `localStorage`.
- **client-only state:** A client-only latch is a plain variable, not `useState`, which serialises into the payload.
- **server and client parity:** Server and client versions of one behaviour change together.
- **`<noscript>`:** `<noscript>` fallbacks go once in `nuxt.config.ts`.
- **inlined scripts:** Inlined scripts need no `useHead`.
- **third-party scripts:** Non-critical third-party scripts load with `requestIdleCallback`.

## Data

- **`useAsyncData`, `useFetch`:** Call `useAsyncData` or `useFetch` in setup and return it directly.
- **fetch handlers, null:** Handlers are pure and return `null`, not `undefined`, which makes the client refetch.
- **loaders, `useNuxtData`:** Copy the closest existing loader. Use `useNuxtData` before a custom hydration workaround.
- **`useNuxtApp`, `useRuntimeConfig`:** Call `useNuxtApp()` before any `await`. Never call it or `useRuntimeConfig()` at module scope.
- **authenticated fetch:** Authenticated fetches run only when authenticated, refresh on the transition, clear on logout, and are not keyed on user id.
- **parallel fetches:** Start independent calls together at page level, since stacking by component depth runs them in series.
- **counts, flags:** Ask the backend to add a count or flag to an existing response instead of fetching it in `onMounted`.
- **fetch key, disabling SSR fetch:** Before disabling server fetching or changing a key, read every caller and page that reaches it, including pages opened by URL.

## Config, modules and layers

- **global settings:** Global settings go in `nuxt.config.ts` or `app.config.ts`, on one schema.
- **module-level state:** Module-level state leaks between SSR requests.
- **secrets:** Secrets stay in private `runtimeConfig`.
- **`process.env`:** The client reads runtime config, never `process.env`.
- **public variables:** Public variables use the public prefix and stay out of the secrets group in the env docs.
- **optional variables:** An optional variable stays optional.
- **layers:** Feature layers `extends` the base explicitly.
- **auto-import clashes:** Check auto-import clashes across every `imports.presets` entry.
- **module `runtime/`, imports:** A module's shipped `runtime/` files import from `vue` and `#imports` explicitly: auto-import does not run in `node_modules`.
- **lazy components:** Import lazy components from `#imports` with the `Lazy` prefix.
- **sensitive URL parameters:** Capture a sensitive URL parameter in the feature that uses it.
- **typecheck:** Typecheck with `nuxt typecheck` after `nuxt prepare`, with a root `tsconfig.json` that references `.nuxt`. Plain `tsc` misses generated types.

## Nitro and navigation

- **external API cache:** Cache external API calls, or every reload spends the rate limit.
- **pass-through endpoints:** Every endpoint has a handler, even a pass-through, or its type loses fields.
- **`createError`:** Reject with `createError`.
- **`validate`:** `validate` returns a boolean.
- **redirects, middleware:** Redirects go in middleware, inline when for one page. Choose `replace` or `push` by where the user came from.
- **route matching:** Match routes and tabs exactly, and proxied pages from an explicit list.
- **layout by URL:** Layout decides layout behaviour, not the URL prefix.
- **prefetching:** Keep `NuxtLink` prefetching when trimming preload hints.

## Nuxt checks

```bash
grep -rn '<ClientOnly' <changed-files>        # each needs a reason SSR cannot work
grep -rLE "from ['\"](vue|#imports)['\"]" runtime/   # no explicit imports: check them
```
