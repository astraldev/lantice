# Tests

When tests may run is in `dotfiles` `.agents/rules/working-agreement.md`. General test rules are in `testing.md` beside it.

## What earns a test

A test costs run time and upkeep forever. It pays only by failing when something a user or caller cares about breaks.

- **what to test:** Test what the user sees, what the backend receives, and your own layer. Not library internals, platform behaviour, getters, constants, a config read back verbatim or prop forwarding. Four focused tests often define a wrapper.
- **useless tests:** If no realistic failure would turn a test red, delete it.
- **duplicate coverage, layers:** Never test one behaviour at two layers. Test through the top layer (command, route, rendered page), and test a unit alone only for what that cannot pinpoint, such as calculation edge cases.
- **new utilities:** New pure utilities get unit tests for the edge cases that matter.
- **untested unit:** Asked to test an untested unit, write its full set and the utilities it needs.
- **regression test, bug fix:** A bug fix gets a regression test only when the bug could return unnoticed. See it fail on the unfixed code, or it may not test the bug.
- **reproductions:** Keep reproductions minimal.
- **docs samples:** Run docs samples against the installed library.
- **test-first, new API:** For a new public API, consider writing its tests first.

## Real code, few mocks

A mock tests your idea of the code. The real thing tests the code.

- **mocks:** Mock only the edges: network, timers, `Date.now`, and native or browser APIs the environment lacks.
- **global mocks:** Global mocks are only for native modules with no JS fallback. Give each a one-line reason.
- **mocking your own code:** Never mock your own stores, composables, routing, i18n or notifications. Mount the real component: a stand-in passes while the real one is broken.
- **server tests, endpoints:** Register server endpoints and mocks with the framework's test utilities, not on `globalThis`.
- **real browser, jsdom:** Prefer a real browser to a large DOM polyfill, which only tests the fake. When a simulated DOM is enough, use `jsdom`.
- **fake process results:** Never fake a process result.

## Layout

- **unit and integration folders:** Unit tests (fast, no DOM) and integration tests live in separate folders and environments.
- **package tests:** A package's tests stay in that package.
- **fixtures, test data:** Build inputs from committed real fixtures (`test/fixtures/`, `__fixtures__/`) or an inlined minimal shape and change only what the test is about. Never read a build cache. Invented values drift from what the code really meets.
- **reactivity tests:** When reactivity matters, mount a tiny host component, not the app.
- **browser test names:** Name browser tests by folder or suffix (`.browser.test.ts`).
- **selectors:** Find elements by data attributes the app owns, never wording, so a redesign does not break them.
- **browser engines:** Run them in every supported engine, and fail clearly when a binary is missing.
- **shared setup:** Shared setup lives in `test/support`.

## Running

Test runs cost the developer's machine and attention, so run what can tell you something new.

- **affected tests:** Run only what the change affects, locally and in CI (`vitest --changed`, a path).
- **unmapped files:** Where the runner cannot tell, map areas to test files and run everything for an unmapped file.
- **version bump:** A version bump alone runs none.
- **full pass:** One build and one full pass after approval, not per edit.
- **heavy jobs, servers:** Heavy jobs run one at a time, no extra servers, and stop what you started.
- **visual baselines, snapshots:** No visual comparison right after regenerating its baselines, since it can only pass.

## Style

A failing test is read by someone who does not know the code. It should tell them what broke without opening the source.

- **describe, it, titles:** A file reads like a story: `describe` names a situation (`an expired session`), `it` says in one sentence what happens, and the assertions prove it.
- **one test per behaviour:** One test per behaviour, with its angles grouped.
- **`it.each`, tables:** Prefer separate `it` blocks to a wide `it.each`, and ask before copying a repo's tables.
- **test file placement:** Add to the module's existing test file, and rename it when the module moves.
- **helper scope:** Fixtures and helpers sit in the `describe` that uses them unless shared.
- **shadowing:** Do not shadow fixture names.
- **arrange, act, assert:** Arrange, act, assert, in order.
- **statements:** One statement per line.
- **pruning a suite:** Prune a grown suite: list every test, delete what a higher layer covers, merge the rest.

## Broken tests

Tests state what the code owes, so a red one is information first and a chore second.

- **failing test after a rewrite:** When a rewrite fails an existing test, the rewrite is wrong: tests state what the code owes. Remove a test only with its feature.
- **brittle tests:** When the test itself is brittle, fix the test (a selector the app owns), never the library to suit it.
- **flaky tests:** Find why a flaky test fails before raising a limit.
- **test type errors:** Fix test type errors in config or types, not with shims.
