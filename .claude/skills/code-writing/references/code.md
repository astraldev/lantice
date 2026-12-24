# Writing code

Each section opens with the reason its rules share. Use that reason for cases no rule names.

## Before writing: get the facts

Most wrong code comes from a guess that looked right: a property that does not exist, an option the library ignores without an error, a helper that was already there. Reading costs minutes, and a guess costs a review round.

- **read first:** Read the target file in full, its types, and two or three call sites.
- **handoff notes:** Trust the code over a handoff note or summary.
- **library source, docs, options:** Read the installed library's source or types, since docs lag. Confirm each option exists.
- **versions, deprecated APIs:** Look up current versions of APIs, tools and CI actions, because memory holds old ones.
- **data shapes, API responses:** Confirm a shape from another service in that service's code.
- **missing fields:** Build only on fields that exist.
- **git history, reverting:** Before changing code whose purpose is unclear, or reverting a design choice, read `git log -p` and the decision notes to see what it fixed.
- **shared changes, consumers, callers:** Before changing a data model, shared component, helper, asset, cookie or request client, list every consumer (admin screens, validators and seeds too), what each passes, and the state it starts in. Similar names are not the same asset.
- **mismatched inputs:** Report inputs that should match and do not (light and dark assets with different ratios). Do not wrap the gap.

## How much to change

The diff is what the user has to read and trust. Every unrequested line hides the real change, and may undo something they chose on purpose.

- **scope:** Ship only what was asked, in existing files where possible.
- **qualifiers, exact numbers:** Take qualifiers literally: a stated number is a spec, "move the defaults" is not "change the defaults", and the element next to it must not move.
- **tidying, renaming, formatting:** Do not tidy, rename or restyle untouched code.
- **deleted code, restoring:** Never put back what the user deleted.
- **rewrites, cleanup:** Adjust a working component. A rewrite silently drops behaviour, and so does a careless cleanup: both keep every existing feature.
- **unused options, validation:** Leave out any constant, type, validation or option nothing reads or no observed failure needs.
- **opt-in:** Expensive or optional behaviour is opt-in.
- **placeholder data, stubs, debug UI:** No debug buttons, sample data, stubs, or docs for unfinished features.
- **unfinished features, flags:** Gate unfinished UI on a flag or leave it out, never behind a literal `false`.
- **fake async, setTimeout:** No timers faking async work outside a scoped prototype.
- **debug logs:** Remove your own logs, probes and failed fixes.
- **scratch pages:** Delete scratch and comparison pages once the user has decided, and keep any reusable component they produced.
- **reverting:** A revert covers every file the change touched.
- **dead code, delete:** Delete what the change makes dead: files, props, options, ids, icons, branches, exports, registrations, doc references, empty folders.
- **dead UI state:** Before calling a UI state dead, check for an async window where it still shows.
- **forks, upstream:** In a fork, change only the upstream files you must, so merges stay clean.
- **unreleased code, redirects, shims, compatibility:** Unreleased code has no users, so break it cleanly with no redirect, alias or shim.
- **breaking changes, published API:** A published API breaks only in a major version.

## Design first

A wrong shape is cheap to change in a message and expensive once built.

- **design proposal, data model:** Post a new data model, module or cross-layer design step by step (the record, the type, the class API, what the UI reads) and wait for direction. With no user to ask, take the simplest shape and say so in the hand-back. Trivial changes skip this.
- **next requirement:** Say what the next likely requirement would cost.
- **metadata, `ext` field, registry:** Per-item metadata with two known kinds goes in one `ext` field typed from a registry, so a new kind is one entry. One kind stays a plain field.

## Reuse or build

A parallel implementation starts simpler, then drifts and misses the edge cases the original already handles. An abstraction has the opposite cost: every reader pays to look through it, so it has to save more than that.

- **search order:** Look in order: the platform, installed libraries, the whole repo (`public/` too), then the registry.
- **packages to prefer, unjs:** Prefer permissive licences and unjs (`citty`, `pathe`, `ufo`, `defu`, `consola`).
- **near-fit packages:** A package that covers most of the job is enough: configure it and write the bindings.
- **existing patterns, siblings:** Follow the closest existing feature in structure, naming, response shape, loading and error styling. Sibling kinds of one concept share an interface.
- **library options over helpers:** When a library option covers a helper, use the option and delete the helper.
- **repeated data, constants file:** Small repeated data stays inline. Extract it when it is large or every copy must change together.
- **helpers, single caller, extracting:** A helper or constant with one caller lives in that caller, unless it will be reused or is plainly general-purpose, and then it is a typed utility from the start.
- **literals, one-use constants:** Do not wrap a one-use literal: write `"/scripts/monitor.js"` where it is used. Config values and shared storage keys are exempt.
- **helper names, clamp:** A name earns its place when it says what the expression cannot (`clamp(value, min, max)`).
- **speculative code, locks, caches, heuristics:** No speculative locks, caches, counters, registries or heuristics.
- **loading flag, `reduce`:** One `isLoading` boolean beats a counter, and three known keys are a literal, not a `reduce`.
- **generators, abstraction:** A generator harder to read than the lines it replaces is not worth it.
- **long explanations:** If a change needs a long explanation, cut it down.
- **second case, branches:** Solve the general case once a second kind is known: a keyed list, not another branch.
- **generic helpers:** When features would each copy a function, write one typed helper they configure.
- **private APIs, framework internals:** Prefer a deterministic check through a public API to a private notification, a flaky index or framework internals, which break in minor releases.

## Where it lives

Code that decides something in two places will one day decide differently. Put each fact and rule where it is produced, so every consumer is right without knowing.

- **single source of truth, duplication:** One source of truth per value, condition and fix.
- **editing every caller:** If one change means editing every caller, fix who owns the value first.
- **which layer to fix:** Fix at the lowest layer that serves every caller.
- **producer owns rules, filtering:** The producer owns the rules: filter in the parser that accumulates the data, not in a consumer's computed.
- **fetch once, triggers:** Fetch, decide and trigger once.
- **classification, word lists:** Derive a classification from data, never a word list like `/(Pro|Plus|Lite)$/`.
- **shared code, feature branches:** Shared code holds no option or branch for one feature.
- **missing option:** If it lacks an option one consumer needs, add it with today's value as the default.
- **feature logic, preferences:** A feature's logic and preferences stay in the feature.
- **cross-cutting, global state:** Cross-cutting concerns live in the one client every request passes through.
- **dependency direction, imports:** Dependencies go one way: utilities never import the core, a domain-agnostic core never imports UI, a storage or client class knows nothing about the app, and no module imports types from an unrelated domain.
- **protocol, providers, adapters:** Keep protocol logic apart from any provider, and each external source in one class behind a shared interface.
- **file placement, `shared`:** Put a file with the domain and consumers it serves: not in `shared` for one side, not under a feature if generic.
- **misc module:** A tiny helper goes in the misc module.
- **platform code, stubs:** Platform code has its own folder (`src/macos/`), and stubs are real files.
- **folders, kebab-case:** Shallow folders named by role (`commands/`, `providers/`, `store/`, `utils/`, `internal/`), kebab-case utility and store files, no loose files in a large folder.
- **grouping files:** Group a multi-file component or helper-heavy feature in a folder.
- **single-file components:** Single-file components stay flat.
- **exports per file:** A file exports at most two values (types exempt). A third means two concerns, or functions that want to be a class.
- **splitting files:** Split files that hold several concerns.
- **barrel files, index:** No `index` barrels: they hide where a symbol lives and hurt tree-shaking.
- **public entry points:** Export only public entry points.
- **shared types file:** Shared types go in `types.ts`.
- **import aliases, relative paths:** Imports leaving their folder use an alias, set up once one reaches `../../../`: `#name` in `package.json` `imports` per area (`"#store/*": "./src/store/*.ts"`), `~/` for `src/`.
- **packages, workspace, monorepo:** One package with subpath exports before a workspace.
- **config groups:** A config group only when it changes behaviour.

## Names

A name is read far more often than it is written, mostly at a call site with the definition out of view. It should be enough on its own.

- **naming values and functions:** Say what a value holds and what a function does: `cookiesAlreadySent`, not `sent`; `resetFocus`, not `resetOnboardingState`.
- **vague names, metaphors:** No vague names (`data`, `current`, `key`), metaphors (`refreshTtl`, not `heartbeat`) or overstatement.
- **units in names:** Units in durations, sizes and thresholds (`durationMs`).
- **queries, handles:** Mark queries and handles (`newStoriesQuery`).
- **one spelling, key maps:** One spelling per concept across keys, config, params and handlers, matching the codebase. Rename to the wire key instead of adding a key map.
- **domain prefix:** Leave the enclosing domain out.
- **generic names, first consumer:** Never name a generic thing after its first consumer.
- **component names, plurals:** Components are singular nouns for what they are (`appearance-panel`), not plurals, layout words (`appearance-rows`) or vendor jargon. Routes are exempt. Flag existing plurals.
- **paired names:** Pairs are symmetrical (`on`/`off`).
- **event names:** Finished events are past tense with no prefix (`selected`), requests are commands (`refresh`).
- **hook names:** Hooks say when they run (`onBeforePaint`).
- **`build` functions:** `build` is for assembling a model from many parts.
- **semantic token names:** Semantic tokens (`--color-danger`) over scale steps (`--red-9`).
- **aliasing values:** Do not alias a value to rename it.
- **configurable names:** Read user-configurable names from config.
- **renaming:** Rename in its own change, not a bug fix. Renaming an export renames its file and updates every reference.
- **misspellings, typos:** Fix a misspelled filename when seen, and a misspelled shared token repo-wide in its own change.
- **library naming, sibling prefix:** Sibling exports share a prefix (`useLibTimeline`, `useLibLayout`).
- **option names:** Options read at the call site (`enterAnimation`, not `preset` or `onData`).
- **wrapped names:** Keep the library's names when they map one to one (`x`, not `translateX`).
- **wrapper helper names:** Name helpers for your concept (`Link`, not `ButtonLink`).
- **library attributes, `data-lib-*`:** User attributes stay distinct from library markers.
- **CLI command names:** CLI commands are verb and noun (`check env-files`), clear of system tool names.

## Functions and flow

The reader should go top to bottom once, without holding state or jumping. Shorter is not the goal, and neither is more functions.

- **early return:** Return early.
- **complex conditions:** Name complex conditions.
- **nested ternaries:** No nested ternaries.
- **one statement per line:** One statement per line.
- **braces:** Braces on every body except a one-line guard.
- **function size:** Two or three small functions per job, not one monolith or one per line.
- **arrow functions, explicit return:** Block bodies and explicit returns over chained arrows.
- **long callbacks:** A long callback becomes a named function.
- **forwarding, wrapper functions:** Pass references directly (`.catch(handleError)`), and write nothing that only forwards.
- **duplicate handlers:** Merge near-identical handlers with a parameter (`step(-1)`, `step(1)`).
- **repeated guards:** Wrap a repeated guard in one helper that carries its dependencies.
- **existing decision:** If a function already owns a decision, change it there.
- **single-purpose utilities, flags:** Utilities are single-purpose: add `omitProperties`, not an `omit` flag.
- **exclusions:** Callers pass exclusions.
- **options object, parameters:** An options object for three or more parameters, or when the second is a setting, so call sites read by name. Describe fields and default the optional ones.
- **destructuring:** Do not destructure in parameters, or only to save characters: take the object and read its fields.
- **parallel maps, tables:** One table per entity (`{ key, label, limit }` rows), not parallel maps, which drift.
- **per-case lists:** Replace per-case lists with a typed list, glob or pattern.
- **merging options, defaults:** Merge layered options in one pass, with `??` on flat keys in a library and the installed merge utility in an app.
- **config values, timeouts, URLs, limits:** URLs, timeouts, intervals, limits and ports go in config.
- **animation durations:** An animation duration or offset used once stays inline.
- **grouped constants:** Constants for one thing form one documented object (`const PROBE = { footHeight: 0.03 }`, not `FOOT_HEIGHT`).
- **magic numbers, thresholds:** Derive numbers from inputs (`totalDuration / slotDuration`, an element's bounds). Otherwise name them or say where they came from. A lookup table of per-view counts is a magic number too.
- **matching, `includes`, `Set`:** Match explicit lists, not heuristics or position: `[a, b].includes(x)` for two or three literals, a `Set` for a named group.
- **allowlist, blocklist, security:** Security checks always use an allowlist, since a blocklist lets the unknown through.
- **classes:** A class when helpers keep passing the same state, or a module adapts an outside package.
- **mixed styles:** No mixing of class and function styles in a file.
- **loops, `forEach`:** `for...of` and `Object.entries`.
- **async, await, promises:** Flat `await`, with `async` only when it awaits.
- **RegExp arguments:** A helper given a `RegExp` uses it unchanged and treats strings as literals.
- **regex:** Regex literals, not `String.raw`, and a readable builder for hard ones.
- **file order:** File order: imports, types, constants, functions, exports, helpers before callers, blank lines between groups.
- **line length:** Lines within 95 characters, broken at a logical point.
- **storage keys, localStorage:** Storage keys shared by features go through one typed helper.
- **standalone script, IIFE:** A standalone page script is an IIFE.

## Types

A type is a promise the compiler checks for every caller. A cast or shim keeps the promise's look and removes the check, so the error surfaces later and further away.

- **`any`, `as`, suppressions:** No `any`, `as` or suppression comments.
- **type errors, generics:** Fix the type at its source, generics first.
- **casts, `unknown`:** A cast is allowed only right after validating `unknown`, or around a documented bug in a library's types, with a one-line reason.
- **type augmentation:** Augment only after `tsc` reports the error.
- **shims:** No ambient shims (`shims-vue.d.ts`), and zero type errors at hand-back.
- **annotations:** Annotate exported objects or use the project's typed factory.
- **`satisfies`:** `satisfies` only when annotating loses literal keys.
- **`as const`:** `as const` last, never on computed values (`Record<Key, Value>`).
- **vendor types:** Install the vendor's types.
- **narrowing, guards:** Narrow with a guard, not an intersection.
- **fixture types:** Type partial fixtures with `Pick<RealType, ...>`.
- **inference:** Write nothing inference gives: a request helper infers its response from the endpoint, and initial state comes from the options list (`ref<string>(options[0])`).
- **`readonly`, `export`, optional:** `readonly` only where mutation would be a bug, `export` only if imported, `?` only if it can be missing.
- **units in tables:** Units are uniform across a table.
- **invalid options, conflicting booleans:** Make misuse a type error: an option the mode ignores does not compile, and two conflicting booleans become one union.
- **string props, unions:** A union or object, not a string to parse (`{ base, sm }`).
- **presets:** A preset is a value, not a registry name.
- **`undefined`, sentinel, null:** `undefined` for missing data, not a sentinel.
- **return values, `Promise<void>`:** `Promise<void>` when the caller holds the instance.
- **internal state:** No internal state on returned objects.
- **domain types:** One type per domain entity, with no unread field.
- **sharing types:** Share only what the other side needs.
- **widening types:** Do not widen a shared type for one use.
- **config types:** Runtime and app config share one type.
- **extension types:** Extension types go through one indexed interface.
- **experimental options:** Experimental options are hidden until opted in.
- **wrapper options:** Wrapper options stay apart from the library's.
- **callback direction:** Callbacks receive the direction, or are `{ forward, backward }`.
- **calls before mount, auto-start:** Queue calls made before mount if callers may call during setup, and defer auto-start to a microtask when builder calls are chained.

## Failure

A loud failure is found on the first run. A quiet fallback ships, looks fine, and is debugged by someone else.

- **required input, invalid input, throw:** Throw on missing or invalid required input, unsupported input and conflicting options.
- **fallbacks, defaults:** No made-up default, no `.find()` that ignores duplicates.
- **needless guards:** Do not guard states that cannot happen, nobody observed, or the platform blocks (`:disabled`).
- **unreachable branches:** If only a server or setup fault reaches a branch, log and move on.
- **try, catch:** Wrap only the line that can throw, and catch where the caller can react.
- **log or rethrow:** Log and continue, or rethrow, never both.
- **finally:** No `finally` followed by `catch`.
- **sibling errors, cleanup:** Siblings handle errors alike, and cleanup resets what this path changed.
- **clearing state, stale errors:** Decide when state clears before adding it: a transient token after success so a failed try can retry, an error when its input changes, status to its default on failure.
- **input limits, maximum:** Cap every unbounded input: numbers, `limit`, string length before a scan.
- **validation before writes, batches:** Validate everything before writing anything.
- **shared budgets, totals:** Sum items that share a budget before checking it.
- **error codes:** Error codes are one const object with a JSDoc line each.
- **warnings:** Warnings name the symbol and config path, with a docs link where the terminal allows.
- **production warnings:** In production, warn once and keep running on minor misuse.
- **development warnings:** In development, warn on silent traps (mutated options, null targets, per-frame rebuilds).
- **logger, log level:** Use the project's logger, at error level in production and debug in development.

## Comments

A comment is not checked by anything, so it goes stale and then misleads. It earns its place only by saying what code cannot.

- **when to comment:** Default is none. Keep one only if a better name, type or guard could not say it, a reader with no context understands it, and the file already uses comments.
- **comment placement:** One line after a blank line, directly above the code.
- **comment content:** State the mechanism or reason: `// Return early so the native file manager does not open`.
- **causes in comments:** If it names a cause, it also says what the code does about it.
- **domain facts:** Domain facts and library gaps qualify: `// subscriptionId present means edit, not a new follow.`
- **verifying comments:** Verify the claim in the source first.
- **comment scope:** Do not describe callers or other functions.
- **counts in comments:** Exact counts, not "various" or "above".
- **sibling comments:** Parallel wording for siblings.
- **banners, restatements, rationale:** No section banners (`// 1. Refs`, `<!-- Header -->`), restatements or design debates (use an ADR or the PR).
- **region markers:** Region markers in a long file, and a marker on an unusual block such as translations, are fine.
- **user's comments:** Leave the user's comments. One they ask for is one plain line in their terms.
- **suggested comments:** A comment suggested by a reviewer is a draft.
- **flagged comments:** When they flag one, check every comment you added.
- **config comments:** Config files get the minimum.
- **approved files:** An approved file gets none for a simple fix.
- **patch header:** A dependency patch gets two lines: why, and what is lost.
- **C, Objective-C comments:** C and Objective-C use the codebase's block form, without `Returns:` boilerplate.
- **JSDoc, public API:** Public API is the exception, because hover docs are how callers read it. Every exported option, prop, type field and composable has JSDoc, with `@default` where there is one.
- **JSDoc content:** Describe what the caller observes: creation and disposal, then updates.
- **algorithms, references:** Link the paper above an algorithm, and name what a deliberate reimplementation matches.
- **private JSDoc:** Do not copy it onto private helpers, though option fields and error codes still get a line each.

## Finding a cause

A fix for an unproven cause usually hides the bug and leaves it for every other caller.

- **reproduce, trace, debug:** Reproduce first, then trace the path that really runs: the response, the parsing, the bindings.
- **theories:** Do not batch-fix theories from reading.
- **library bugs, suspecting:** Suspect the call site before the library, and settle it with the same minimal case on the raw library.
- **race conditions, unproven causes:** A race, a desync or a library bug is a candidate until a trace proves it. Prove it before rolling back.
- **regressions:** For a regression, find the commit: a null check downstream hides it.
- **root cause, siblings:** Fix it where it is, and check siblings for the same bug.
- **ordering async work, timeouts:** Never order async work with a timeout: make the order hold by construction.

## Proving it works

Code that should work and code seen working are different claims. The user acts on the second.

- **verification, typecheck, build, browser:** Verify on the real target: full workspace typecheck, production build, real browser, supported runtime.
- **weak proof, screenshots:** A 200, a Storybook story or a screenshot is not proof.
- **non-breaking claims:** "Non-breaking" needs its own check.
- **server behaviour:** Try a proposed server behaviour on real data before building it.
- **performance claims, measuring:** Performance and layout claims need numbers before and after: per-frame rects, timings, chunk sizes, LCP and FCP, heavy effects at 10x CPU throttling. One machine is not enough.
- **optimization, cache, memo:** Keep an optimization, cache or memo only if the gain is measured and worth its code. State its time and space cost first.
- **choosing between approaches:** As fast and smaller wins, and between equally simple approaches, take the one that scales.
- **layout reads, observers, first paint:** Read layout only when needed, run non-critical work after first paint, and observe size on the list, not each item.
- **inert items:** Inert items render light markup.
- **refetching:** Refetch only the slice an event affects.
- **UI thread, allocation, large folders:** No synchronous I/O on a UI thread, no per-frame allocation (accept an output object), no eager walk of huge folders.
- **slow commands:** Save slow command output to a file and read the file.

## Users and docs

- **user mistakes, typos, matching:** People mistype. Accept a typo, any letter case or part of a name, go on with the best match, and say what was assumed (`Did you mean "checkout"?`).
- **app updates, reload:** Never reload or update the app under the user. Offer it in a toast that waits for work in progress.
- **docs, stories, types in step:** Update types, stories and docs with the API.
- **private details, public repos:** No personal emails, local paths or session notes in public repos.
- **agent instructions, skills:** Agent instructions and skills hold only rules and traps the code does not show.
- **shared skills:** Install shared skills from their repo.
