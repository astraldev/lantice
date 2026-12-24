# Principles

Rules for every change in every stack: verifying facts, keeping the diff small,
reusing and deleting code, finding root causes, and measuring.

When to ask before acting, when commands may run, commits and delegation live in
`dotfiles` (`.agents/rules/working-agreement.md`, `git-and-commits.md`,
`delegation.md`, `testing.md`). Follow those for anything about permission. The rules here are
about the code.

## Verify before writing

- **Read the target file in full before editing it.** Writing into a file you have not read duplicates code that already exists further down.
- **Read a file's earlier versions before changing code whose purpose is unclear, and before you revert a design choice.** `git log -p` and the project's decision notes show what the code was written to fix, so the change does not undo it.
- **Scan the code for current state instead of trusting a handoff note or earlier summary.** A note can list work as open that already shipped.
- **Confirm every data shape and helper signature against its source and two or three real call sites.** When the shape comes from another service, read that service's code. When a claim is about a function, an asset or a framework internal, read it first. A guessed property name compiles in loose code and fails at runtime.
- **Read the installed version of a library before building on it.** Open its source or types in `node_modules` (or the language's equivalent). Published docs lag behind the installed version and leave options out.
- **Confirm every option you forward to a library exists in its API.** An unknown option is usually ignored without an error, so the feature silently does nothing.
- **Use only current, non-deprecated APIs, and confirm the exact export path.** A deprecated option or a wrong subpath import often degrades silently instead of failing.
- **Build UI only on fields and services that exist.** Inventing a schema field or a capability flag to fill a design breaks the build or misleads the caller.
- **Flag inputs that should match and do not, instead of writing a wrapper for the gap.** Light and dark assets with different aspect ratios are a data defect to report.
- **Before changing a data model, a shared component, helper, asset, cookie or request client, list every consumer.** Admin screens, validators, seeds, other pages that import the same icon, and cookies read by code outside the folder break when only the main screen is updated. Trace what each consumer passes and the state it starts in. A rename or replacement updates every reference, and two similarly named assets are not assumed identical.

## Keep the diff small

- **Edit existing files before creating new ones.** A new file splits related logic and adds surface to review.
- **Ship only what the request asked for, and revert the rest before hand-back.** That covers unrelated edits, changes that belong on another branch, extra helpers when one function was asked for, and optional fixes that do not touch the reported symptom. No debug buttons, dev-only toggles, demo controls, extra screens, unapproved spacing keys, banners or doc notes.
- **Apply the request's qualifiers word for word, then check the element next to it did not move.** A "left edge" is not a right edge, "move the defaults" is not "change the defaults", and a fix for one search box must not shift the other.
- **Ask why each constant, type, validation, helper and config field you add is there.** If nothing reads it, or no failure was observed that needs it, leave it out.
- **Remove the debug logging, probes and temporary comments you added once the fix is confirmed.** They are part of the diff. Logs that were there before stay.
- **Leave placeholder data empty unless asked.** Sample rows, pre-filled errors or pre-applied states make product decisions nobody made.
- **Do not ship stubs, mocked content or docs for a feature that is not ready.** Advertising it promises behaviour that does not exist, and invented data has no producer. Do not hide unfinished UI behind a literal `false` either. Gate it on a feature flag, add the real link, or leave it out.
- **Never fake async work with timers in shipping code.** A `setTimeout` that pretends to save looks like a working feature. Wire the real call or leave the handler empty. A prototype the user scoped as a prototype is the only exception.
- **Fix a bug with the smallest change that fixes the cause.** Small means few lines at the right place, not a workaround at the wrong place.
- **Do not tidy, rename, reformat or restyle code the task does not touch.** Unrequested edits hide the real change in the diff and overwrite choices the user made on purpose. Intentional logs and flags stay.
- **Never put back code, classes or config the user deleted.** Check `git diff` against the user's own edits before a follow-up change. Also remove config overrides you added that did not fix the bug.
- **A cleanup, simplification or optimization keeps every existing behaviour.** Do not drop a feature to make the code shorter. If a measurement shows no gain, revert to the old code.
- **When you revert a change, revert every file it touched.** Check each one against the diff, including the helpers and composables added for it.
- **Keep expensive or optional behaviour opt-in.** Callers who did not ask for a feature should not pay its runtime or bundle cost.
- **Break unreleased code cleanly.** An unshipped route, branch or internal API has no consumers to protect, so add no redirect, alias or compatibility shim. A published public API changes only with a major version.
- **Delete scratch and comparison pages once the decision is made.** Keep any reusable component they produced.
- **Solve the general case, not the one example in front of you.** Code shaped around one demo breaks on the next input. When a second kind is already known, add it as an entry in a keyed list or map, not as another branch next to the first. When each new feature would need its own copy of the same function, write it once as a generic typed helper that features configure. A library API states what it does in general terms, not what one use case needs.

## Reuse before building

- **Look for an existing solution in this order: the platform (HTML, CSS, the runtime, the OS), the installed libraries and framework utilities, the project's own utilities and composables.** Search the whole repo, including `public/`, before writing a helper. Write custom code only when all three fall short. When you add or find the helper, switch the other call sites to it. A parallel implementation drifts from the original and misses its edge cases.
- **Before building, read how the closest existing feature solves the same problem and follow it.** Copy its structure, naming, file placement, response shape and loading and error styling. Give sibling kinds of one concept the same interface.
- **Prefer a simple, deterministic check through a public API over a private notification or a flaky index.** For example, compare a cached value on startup and on window focus instead of relying on an undocumented OS event.
- **Choose the simplest structure that meets the requirement.** No speculative locks, caches, counters, string-keyed registries or automatic heuristics where explicit configuration works. One `isLoading` boolean that blocks a second call beats a counter for overlapping calls. If a change needs a long explanation, cut it down until it does not.

## Delete

- **Delete what your change makes dead, in the same change.** Before you call a UI state branch dead, check for an async window, such as a network fetch, where it still shows. Unused files, props, options, ids, icons, branches, exports, DI registrations, doc references and empty folders all go. "Nothing hanging" is the bar.
- **A simplification must remove more than it adds.** Measure line counts before and after. A CSS migration that keeps the JavaScript it replaced is not a simplification. If the rewrite grows, revert it and find another approach.
- **In a rebuild, replace a broken design instead of carrying it forward.** In a fork, leave upstream files you did not need to change alone so future merges stay clean.

## Shared modules

- **A shared module holds only what every caller needs.** A helper used by one caller lives in that caller, unless you know it will be reused or it is plainly a general-purpose utility. Then build it as a typed utility from the start.
- **Keep small repeated data inline next to each use.** Three files with the same column list or key string do not need a constants module. Extract only when the repeat is large or must change in lockstep.
- **The module that produces a value owns the rules for it, and consumers read the result.** Shape data once where it is produced so consumers do not re-pick or remap. Put a filter in the parser that accumulates the data, not in a consumer's computed. A list used by one server file lives in that file. Do not move one feature's preference logic into a global settings file.
- **Keep one source of truth for a value, a condition or a fix.** A default set in two files, a condition repeated in two blocks or a constant that copies what a store already holds will drift. Name the repeated condition once, and change a bug in one place.
- **Fetch, decide and trigger once.** Do not refetch what an earlier response already holds, recheck on the page a decision the server made, or register the same trigger through three paths. Reuse state a component already exposes before adding global state.

## Find the cause

- **Check how the caller uses an API before suspecting the API.** Misusing a composable or helper is far more common than a bug in the library or the framework.
- **Reproduce the bug and trace the real path before changing code.** Use a minimal example, a scratch file, a minimal page with logs, frame-by-frame numbers for visual flashes, or a checkout of the code before the fix. Follow every hop of the path that runs, not the one you expect. For wrong output, check the real response, then the parsing, then the bindings. Do not batch-fix theories that came only from reading code.
- **Do not name a cause until you have shown it.** A server and client desync, a race, a framework upgrade or a library bug is a candidate until a trace or repro proves it. Confirm the cause before rolling back, and find why something broke before adding a workaround for it.
- **When the bug is a regression, find the commit that introduced it before patching around it.** A null check added downstream hides the change that broke it.
- **Fix the cause, not the symptom.** Turning off SSR streaming, swallowing an error or adding an override in one consumer leaves the defect in place for every other caller. A defect in shared code is fixed there. A variation only one consumer needs (a gate, a longer duration, an extra payload field) stays at that consumer. If the shared code has no option for it, add one with the current value as its default, and the consumer passes its own value. A shared composable, plugin or helper holds no option and no branch for one feature, and the feature's own module owns the rules only it needs.
- **Do not use a timeout or a guessed duration to order async work.** Restructure so the order holds by construction, for example by pushing two history entries instead of waiting.
- **When a wrapper misbehaves, run the same minimal case through the raw library.** That shows whether the bug is in your layer or upstream.
- **Do not depend on framework internals or private APIs.** Racing an internal render cycle works until the next minor release.
- **Before saying a browser lacks a feature, check MDN compat data or the engine release notes, and grep the repo for existing use.** One tool's compat summary is not enough.

## Measure

- **Verify on the real target.** The full workspace typecheck, a fresh production build, a real browser and the supported runtime version count. A single-file `tsc` run, a Storybook story or a guess about the environment does not. A 200 status or HTML in the response does not prove a page renders. Try a proposed server behaviour against real data before building it.
- **Back performance and layout claims with numbers from a running page, taken before the change.** Count first, then change. Use per-frame rects, timings split between your code and the library, and bundle chunk sizes. Measure size in a real build or a scratch app, and heavy visual effects under 10x CPU throttling. Judge by paint metrics (LCP, FCP), not request counts. A screenshot is not a measurement.
- **Keep an optimization only when a measurement shows a gain worth the code.** Benchmark the alternatives head to head. If the smaller one is as fast, take it, and drop what is not needed.
- **State the time and space cost of a new layer before you add it.** Question nested loops in build and server code. Work that is O(n) per call becomes a lazy getter or one flush.
- **Read layout only when the feature needs it, and run non-critical work after first paint.** A directive that measures on every instance forces layout for callers that never asked. Client-only and idle work stays off the critical path.
- **Observe size once on a list container, not on every item.** Items that are inert and not clickable render light markup, not the full interactive component.
- **Refetch only the data slice an event affects.** A push notification for new items refreshes the new tab, not every mode, category and subscription.
- **Save slow command output to a file once, then read the file.** Running a slow command again with a different `head` or `grep` wastes minutes.
- **When two approaches are equally simple, pick the one that scales.** Do not add memoisation or caches without a measurement that shows the need.
- **Never block a UI thread with synchronous I/O.** For example, `.GetAwaiter().GetResult()` in a .NET desktop handler.
- **Keep per-frame and scroll-path code allocation-free.** Accept a caller-supplied output object instead of returning a new object on every call.
- **Traverse large nested folders lazily.** A scanner that walks all of `node_modules` or `~/Library` eagerly freezes on real machines.
- **Do not trust one machine.** Performance, permissions and visual defaults differ on other hardware and OS versions.
- **Write `not checked` for anything you did not observe, and do not state what a function does, or that a fix or stub is needed, until you read or ran it.** "Non-breaking" is a claim that needs the check that proves it.

## Keep docs and types in step

- **Update type declarations, stories and docs in the same change as the API.** A stale prop table misleads every caller who reads it. Prose rules live in `writing`.
- **Keep private details out of public repositories.** No personal emails, local filesystem paths or session notes in committed files.
