# Types and errors

Rules for TypeScript, public API types, error handling, input bounds and
warnings.

## Strict types

- **No `any` and no `as` casts.** `as const` is not a cast, and is added only when the checker needs it. Fix the type at its source, and try a generic parameter first. Add a type workaround or augmentation only after `tsc` reports the error it fixes. The only exceptions: narrowing `unknown` right after runtime validation, or working around a documented bug in a library's types. Name the reason in a one-line comment.
- **Hand back with zero type errors.** Fix every "possibly undefined" error. Never silence errors with an ambient shim such as `shims-vue.d.ts`.
- **Annotate exported objects at the declaration.** `export const fade: TransitionStyle = { ... }`, or a typed factory function the project provides. Use `satisfies` only when the annotation would widen the type (a `Record<string, Style>` annotation loses the literal keys), and `as const` last. Never put a cast on each element.
- **Install the vendor's type package instead of hand-writing declarations for a third-party API.** Invented interfaces drift from the real shape.
- **Narrow with a plain guard (`?.`, `if (!body)`) instead of intersecting types to satisfy the checker.** The intersection hides the real shape.
- **Type a partial fixture with `Pick<RealType, ...>`.** A hand-written partial interface drifts from the real type.
- **Let generics infer from typed inputs** instead of passing type arguments by hand. Your own request helper takes the endpoint and infers the response type from it, the way `fetch` does.
- **Do not use `as const` on objects holding computed values.** Type them as `Record<Key, Value>`. Keep units uniform so entries can be added together.
- **Derive initial state from the options list.** `ref<string>(options[0])`, not the first literal repeated and not a tuple assertion.
- **Every modifier earns its place.** `readonly` only where a mutation would cause a bug. `export` only for symbols something imports. `?` only for fields that can be missing.

## Public API types

- **Make mode flags narrow the allowed options at compile time.** Use generics so an option that the chosen mode ignores is a type error, not a silent no-op.
- **Expose extension types through one indexed interface,** and delete duplicate aliases once two shapes become the same.
- **Share one config type across runtime and app config.**
- **Pass a preset as a value, not a string name looked up in a registry,** when callers use one preset at a time.
- **Type a prop as a union or an object, not as a string the component must parse.** `{ base, sm, md }` beats `"fullscreen,sm:dynamic,md:fit"`.
- **Return `undefined` for missing data instead of a sentinel value.** Callers then narrow with one check.
- **Give one domain entity one common type structure and drop fields no consumer reads.** Move to the shared side only what the other side needs, and keep client-only shapes out of it.
- **Do not widen a shared union, scope type or signature to fit one new use.** Carry the value in an existing field, add a sibling type, or drop the need.
- **Hide experimental options until the caller opts in.** Callers who did not opt in should not see them in autocomplete or download their code.
- **Keep wrapper options apart from the wrapped library's options.** Wrapper flags sit at the top level. Two booleans that conflict become one union.
- **Return `Promise<void>` when the caller already holds the instance.** Returning the instance as `T | undefined` forces optional chaining for nothing.
- **Make direction explicit in callback APIs.** Pass the direction, or offer `{ forward, backward }` hooks, instead of making every caller write the same guard.
- **Keep internal state off the returned object.** Tracking structures and stale duplicate fields are not API.
- **Queue calls made before mount** when callers are expected to call methods during setup. Otherwise every caller writes `?.()`.

## Errors and bounds

- **Fail loudly on missing or invalid required input.** A missing asset, config or hook throws with a clear message. Do not fall back to a degraded default, do not cache a made-up default for an id the API did not return, and do not `.find()` the first match while ignoring duplicates. Reject unsupported input outright instead of building handling for it.
- **Reject options that cannot be combined.** One flag must not silently override another.
- **Wrap only the line that can throw in `try`.**
- **Handle errors the same way across sibling helpers.**
- **Check error-path cleanup instead of copying a catch block.** Confirm the headers or state it resets are the ones this path changed.
- **Do not write guards, `catch` blocks, hooks or opt-out flags for states that cannot happen or that nobody observed.** If a branch is reachable only through a server or setup fault, log and move on. A guard the platform already provides (a `:disabled` button) needs no copy in code.
- **Handle the rejection of an awaited call where the caller can react to it.** An unhandled rejection leaves the UI in a half state.
- **Put the `catch` on the step that can fail, log it, and continue.** Do not use `finally` followed by `catch` to reach the same result.
- **Log an error or rethrow it, not both.**
- **Decide when new state is cleared before you add it, and give a status a default.** Clear a transient token after the awaited call succeeds, not before, so a failed attempt can retry. An error clears when its input changes, and a failed call falls back to the default status instead of keeping the last good one.
- **Define error codes as one named const object with a JSDoc line per code.** Editor hover then explains each code.
- **Cap every unbounded input.** Numeric settings have a maximum. Pagination `limit` has a maximum. A string pass such as HTML stripping caps its input length, so malformed input cannot cause quadratic work.
- **Validate everything before writing anything.** A batch that fails half-way must leave no partial state.
- **Group items that share a budget before checking the budget.** Two cart lines for the same stock item must be summed, or each passes the check alone.
- **Defer auto-start to a microtask when the API chains builder calls after creation.** Otherwise playback starts on an empty instance before the chained steps register.

## Warnings

- **In production, warn once and keep running on minor misuse.** Do not crash an app over a usage mistake.
- **In development, warn on silent traps.** Mutated options, a null target, a reactive source rebuilding every frame.
- **Make warnings specific.** Name the exact symbol and config path, and link to the docs where the terminal supports links.
- **Use the project's logger.** Keep existing logs that are there on purpose.
- **Log at error level in production and debug level in development.** Leave the logger enabled in both.
