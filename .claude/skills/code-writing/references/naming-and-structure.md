# Naming and structure

Rules for names, file layout, module boundaries, exports, function shape and
control flow.

## Names

- **Name a value for what it holds and a function for what it does.** `data`, `current`, `next`, `key`, `build` and `sent` hide the meaning. `stampFromStorage`, `rebuildSplitter` and `cookiesAlreadySent` do not. Say what the thing is for (`channelList`, not `channelOverrides`), use the mechanism, not a metaphor (`refreshTtl`, not `heartbeat`), and mark a query or handle as one (`newStoriesQuery`). A name that needs a rule to decode is a bad name. Prefer compact names taken from usage.
- **Spell one concept one way across keys, config, query params and handlers.** `byWebhook` and `byWebhooks` in the same family, or three names for one option, force readers to map them by hand. Match the codebase's existing naming patterns for the same kind of thing.
- **Rename the schema field to the wire key, or use the existing spelling, instead of adding a key map.** A map between two names for one value is a second thing to keep in step. Fix a misspelt shared token in its own change across the repo.
- **Leave the enclosing domain out of a member name, and name a folder for what its files are.** Operations inside an AI-processing module do not repeat it, and a generic component's folder is not named after its first consumer.
- **Put the unit in names for durations, sizes and thresholds.** `durationMs`, not `time`.
- **Name a component with a singular noun for what it is.** `appearance-panel`, `contact-input`. Not plurals (`links`, `counters`), not layout words (`appearance-rows`), not vendor jargon. Route and page files are exempt. When the codebase already has plural names, flag them instead of copying the pattern.
- **Keep paired names symmetrical.** `on` pairs with `off`, `open` with `close`.
- **Name an event after what finished, in the past tense, without a prefix.** `selected`, `reloaded`. A request that has not happened yet is not a past-tense event (`refresh` is a command).
- **Name a hook after when it runs.** `onBeforePaint` says when. A name borrowed from an unrelated framework phase misleads.
- **Prefer semantic token names over opaque scale steps when both exist.** `--color-danger` reads better than `--red-9` at the call site.
- **Read configurable names from config.** When a build plugin or transform lets the user rename a binding, read the configured name instead of hardcoding the default.
- **Do not alias a value just to rename it.** `const valueRef = target` adds a name to trace and nothing else.
- **Keep a file's name stable during a bug fix.** Rename in its own change. When you rename an exported function, rename its file to match and update every reference. Rename a legacy identifier once the code no longer does what the name says. Fix a misspelled filename as soon as you see it, before more imports depend on it.

### Names in libraries and wrappers

- **Give sibling exports a shared prefix.** If one composable is `useLibTimeline`, its sibling is `useLibLayout`, not `useLayout`.
- **Name props and arguments for the thing they configure, and read them at the call site.** `enterAnimation` and `leaveAnimation` are clear. A bare `preset`, `enter`, `context` or `onData` is not, and `["before", "after"]` leaves the reader asking before what.
- **Use the wrapped library's short names when they map one to one.** `x` and `y`, not `translateX` and `translateY`, if the library accepts `x` and `y`.
- **Name a helper or export after your concept, not after one option of the wrapped library or one rendered variant.** A helper that resolves a whole config is not `resolveAutoplay`, and an extension that handles every link is `Link`, not `ButtonLink`.
- **Keep user-facing attributes distinct from library markers.** An example that uses `data-lib-*` attributes looks like library internals.
- **Name CLI commands as verb and noun.** `check env-files`, or a flag on an existing command (`secrets --verify`). Avoid names that collide with system tools.

## Layout and modules

- **Keep folders shallow, not unsorted.** A few clear folders named for their role (`composables/`, `runtime/`, `internal/`) beat nested trees like `utils/element/preferences/`. A loose file at the top of a large folder moves into the folder for its role.
- **Put each file with the domain and the consumers it serves, in the folder that matches what it does.** Not in `shared` if only one side uses it, not under a feature folder when it is generic, not under auth when it has nothing to do with auth, not in the UI primitives folder when it is a composable, not in a variables file when it is a rule, and not in components when it is an image. A tiny helper goes in the small misc module, not its own file.
- **Ship one package with subpath exports before splitting into a workspace.** A single tool with `vite` and `nuxt` entry points is one package, not three.
- **Never add `index` barrel files.** Barrels hide where a symbol lives and hurt tree-shaking. Export from the module that defines the symbol.
- **Export only the public entry points.** Internal factories stay in `internal/` and out of public exports.
- **Put shared types in a types or config module, not inside a feature file.**
- **Import through the project's path aliases instead of long `../../` chains.** Relative chains break when files move.
- **Keep dependencies one-way.** Low-level utilities never import the core. A domain-agnostic core never imports UI or CSS helpers.
- **Put platform-specific code in its own folder** (`src/macos/`), shared build config in one place, and static stubs in real files instead of template strings inside build scripts.

### Owning and splitting

- **Keep a feature's logic in the feature.** Cross-cutting concerns like a global loading state go in the one client that every request passes through, not in each screen. A layout file lays out and a normalizer normalizes, so notification handling and fetches live elsewhere. A module does not import types from an unrelated domain's file.
- **Keep one concern together, split a file that holds several.** One composable's normalisation stays in that composable. A lint plugin with many rules becomes one file per rule.
- **Keep protocol logic in its own module, apart from one provider's implementation.** A second provider then reuses it.
- **Give each component showcase its own page.**
- **Put a group of related files in their own folder.** This covers a multi-file component (`Component/{Index.vue,Part.vue,useComponent.ts}`) and a feature that grows many helpers. Keep single-file components flat.
- **Split a screen that mixes setup, editing and grading into pages and services.**
- **Add a grouping only when it changes behaviour.** A config group whose entries all repeat the same prefix adds nesting and nothing else.

## Functions

- **Inline a helper or constant that has one caller, unless you know it will be reused or it is plainly a general-purpose utility.** Then build it as a typed utility from the start. Otherwise keep it separate only when its name says something the expression cannot. A constant used by one file stays in that file, and a helper variable used by one function lives inside that function. A helper only one composable uses lives inside that composable. Do not give constants their own file unless several files share them. A helper group that is long or has its own concern gets its own file.
- **Merge near-identical handlers into one with a parameter.** `step(-1)` and `step(1)`, not `previous()` and `next()` with copied bodies. After a feature works, collapse repeated blocks the same way and show the diff.
- **Wrap a guard that repeats at many call sites in one helper,** and make the helper carry its own dependencies so call sites stay short. When one function already owns a decision, change it there instead of branching on the type at each call site.
- **Keep each utility single-purpose.** Add `omitProperties` as its own helper instead of an `omit` flag on an extraction helper.
- **Let callers pass exclusions to a generic utility.** A generic equality helper takes a skip list. It does not hardcode one library's `on*` callback names.
- **Use an options object once a function takes three or more parameters, or when the second argument is a setting.** Call sites then read by field name. Describe each field, and give optional fields a default so the call site stays short.
- **Merge layered options in one pass.** Return `{ enter, leave, move }` from one loop instead of three parallel `pick*` loops. In a published library, use `??` on flat keys instead of importing a deep-merge dependency. In app code, use the merge utility the app already has and drop the wrapper function.
- **Read an object one way, and not in the parameter list.** Take a typed object and read its fields. Do not destructure in function parameters, and do not destructure only to save characters. Vue props have one exception, described in [`stacks/vue.md`](./stacks/vue.md).
- **Order a file top to bottom.** Imports, shared types, constants, functions, then exports. Helpers sit before their callers.
- **Split long imports, object literals and call chains across lines.**
- **Write small functions that each do one thing and read top to bottom without jumping.** A monolithic `const layout = () => {...}` hides its steps. Keep the split honest: two or three functions for one job, not one per trivial line.
- **Prefer explicit returns and block bodies over chained one-line arrows.** Slightly longer code that reads in one pass beats compression. Do not pad it either.
- **Write a long callback as a named function with braces, not an inline lambda.** A multi-statement body in a call argument hides the flow.
- **Pass a function reference directly when the arguments line up.** `.catch(handleError)`, not `.catch(err => handleError(err))`.
- **Reserve `build` for functions that assemble a model from many parts.** Name every other function for the one thing it does.
- **Do not mix class-based and function-based logic in one file.** Pick the style the file already uses.
- **Replace a manual per-case list with one typed list of objects read by a small typed utility.** Use a glob or pattern entry instead of listing every extension or sub path, and keep the utility with the module that owns the data.
- **A helper that takes a `RegExp` uses it as given.** Do not compile strings into patterns or change the caller's flags. Treat a string term as a literal substring.
- **Write a regex as a literal, not through `String.raw`.** When it is hard to read, build it with a readable regex builder, because a pattern nobody can read cannot be reviewed.
- **Wrap a standalone script that is loaded on its own page in an IIFE.** It then adds nothing to the global namespace.

## Control flow

- **Return early instead of nesting.** Exit on null and on failed guards first. Break up nested callbacks, name a complex condition in a variable, and split a long return line across two lines.
- **No nested ternaries.** Use early returns, a named helper, or a function with `if` blocks and returns.
- **Brace every `if` and loop body,** even one-liners.
- **One statement per line.**
- **Use `for...of` and `Object.entries`.** Not `for...in` with `hasOwnProperty`, and not `[...arr].forEach`. A project rule that forbids `.forEach` wins over taste.
- **Use flat `await`, and make a handler `async` only when it awaits.** Not nested `.then().catch()` chains. A plain synchronous handler also avoids races between calls.
- **Match against explicit lists, not heuristics.** Check a callback name against an array of known names, not a character-code prefix test. Compare route names exactly and mark an intentional multi-match in the list. Use whichever list is shorter, the allowlist or the blocklist. A check that guards security (sanitizing, auth, permissions) always uses an allowlist. Select items by the property that says they qualify, not by position.
- **Check against two or three literal values with `[...].includes(x)`, and keep a `Set` for a named group of ids.** One shape per size of list.
- **Derive numbers from inputs instead of hardcoding them.** A step count is `totalDuration / slotDuration`, a threshold comes from the container's bounds. A table of per-view counts in nested maps is a magic number in disguise, and a table indexed with `value - 1` to reach backend data is the same. A number that cannot be derived gets a name, or one line saying where it came from, since index pairs and scale factors with no stated source read as magic numbers.
- **When several features read the same storage keys, go through one typed helper.** One place for keys stops typos across features. A key used by one feature stays in that feature.
