# Nuxt

Rules for Nuxt SSR, modules, config, layers and Nitro. The general and
[Vue](./vue.md) rules still apply.

## SSR

- **Fix the server path instead of wrapping in `<ClientOnly>`.** Find what fails on the server (data loading, a highlighter hook) and fix that.
- **Seed shared state on the server with `useState`** instead of `onMounted` guards. Randomness that differs between server and client needs server state.
- **Do not wrap composables that are already SSR-safe** in `useMounted()`.
- **Guard browser-only APIs** (`requestAnimationFrame`, `window`, `document`) so they never run on the server.
- **Set page-wide `<noscript>` fallbacks once in `nuxt.config.ts`,** not with `useHead` on every page.
- **Do not animate when the page was rendered on the server, and do not set initial state in `onMounted`.** Animate on client navigation only, and use `onPrehydrate` for state that must be correct before hydration.
- **Do not change attributes of server-rendered elements from a global document listener.** It invites hydration mismatches.
- **Match storage to who reads it.** State read during SSR goes in the cookie store, not `localStorage`. A client-only latch is a plain client-gated variable, not `useState`, which serialises into the payload. Reuse an existing global state before adding a new key.
- **Keep the server and client versions of one behaviour identical, and change both in the same MR.** A rewrite that drops a path on one side ships different output per side.
- **Skip `useHead` for a script that is inlined.** Load non-critical third-party scripts on idle time with `requestIdleCallback` and no arbitrary delay.

## Data

- **Load page data with `useAsyncData` or `useFetch` called in setup, and return it directly.** Keep the handler and transform pure and return a defined value (`null`, not `undefined`) so the client does not refetch. Use `useNuxtData` before a custom hydration workaround. A function that wraps the call is invoked from setup only, and a new loader copies the closest existing loader in the project.
- **Call `useNuxtApp()` in setup before any `await` and reuse the value.** Never call it, or `useRuntimeConfig()`, at module scope or in a shared module.
- **Run an authenticated fetch immediately only when the user is already authenticated.** Refresh it on the auth transition, do not key a fetch on the user id, and clear the data when `authenticated` flips.
- **Start independent API calls together at page level.** Do not stack them by component depth.
- **Send data the page needs with the responses it already loads.** A fetch started in `onMounted` for a count or a flag risks a hydration gap, so ask the backend to add the field to an existing endpoint.
- **Before turning off server fetching or changing a fetch key, read every caller and every page that reaches it.** A page opened directly by URL needs its data on the server, and a benchmark on a page that never calls the function proves nothing.

## Config, modules and layers

- **Global settings go in `nuxt.config.ts` or `app.config.ts`.** Not per component, and not in module-level state (including a `shallowRef` holder), which leaks between SSR requests.
- **Use one config schema for `runtimeConfig` and `appConfig`.**
- **Secrets go in private `runtimeConfig`,** never in `runtimeConfig.public`.
- **On the client, read configuration through the runtime config, never `process.env`.** Name a public variable with the public prefix, keep it out of the secrets group in the env docs, and follow the project's env guide so an optional variable does not become required.
- **Feature layers `extends` the base layer explicitly.**
- **Check auto-import name clashes across every `imports.presets` entry,** not against one hardcoded library.
- **In a module's shipped `runtime/` files, import from `vue` and `#imports` explicitly.** Nuxt does not auto-import inside `node_modules`, so implicit globals work locally and crash for consumers.
- **Import a lazy component from `#imports` with its `Lazy` prefix,** not by a relative path. A mix of static and dynamic imports splits chunks.
- **Capture a sensitive URL parameter in the feature that consumes it,** not in the app root.
- **Typecheck with `nuxt typecheck`** after `nuxt prepare`, with a root `tsconfig.json` that references `.nuxt`. Plain `tsc` misses Nuxt's generated types.

## Nitro and navigation

- **Cache external API calls in Nitro routes.** Uncached SSR fetches burn third-party rate limits on every reload.
- **Throw on a failed upstream call.** Returning `{}` gets the empty payload cached.
- **Keep `NuxtLink` prefetching** when trimming preload hints for a better first load.
- **In Nitro, give every endpoint a handler even when it only passes data through.** Without one the serialised response type loses fields typed `any`.
- **Reject with `createError`, not a plain object.** A plain object has no `status`.
- **`validate` in `definePageMeta` returns a boolean, and redirects go in middleware.** A guard for one page is inline page middleware, not a file in `middleware/`. Choose `replace` or `push` by where the user came from.
- **Match routes and tabs by exact value, and route proxied pages from an explicit list.** Decide layout-dependent behaviour from the page layout, not the URL prefix.

## Nuxt checks

```bash
grep -rn '<ClientOnly' <changed-files>        # each new one needs a reason SSR cannot work
grep -rLE "from ['\"](vue|#imports)['\"]" runtime/   # runtime files that import nothing explicitly: check them
```

Run the project's `nuxt typecheck` script, not standalone `tsc`.
