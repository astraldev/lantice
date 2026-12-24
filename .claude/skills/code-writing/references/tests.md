# Tests

Rules for what earns a test, mocks, fixtures and test style. When tests may run
is in `dotfiles` (`.agents/rules/working-agreement.md`). General test rules
(real implementations over mocks, fixture placement) also live in `dotfiles`
(`.agents/rules/testing.md`). This file adds the rules that go beyond them.

## What earns a test

- **Test your own layer, and what the user sees and what the backend receives.** Do not test a third-party library's internals, platform behaviour such as `JSON.parse`, trivial get and set primitives, or prop-to-attribute forwarding, and drop a case that only restates the code. A wrapper is often fully defined by four focused tests.
- **Do not write a test that imports a config and checks it verbatim.** Test the behaviour the config produces.
- **When asked to add tests for a unit that has none, write the full set for it.** Add the missing test utilities too, and a fix to a tested unit still follows the regression rule below.
- **New pure utilities get unit tests.** Cover the edge cases that matter, such as inherited prototype keys.
- **A bug fix gets a regression test only when the bug could come back unnoticed.** A small UI fix is verified with the existing tests and a browser check. Do not add a new test, or a "test asserts it" line, to every fix or task entry.
- **A regression test must fail on the unfixed code.** Run it against the code before the fix and see it fail. Otherwise it may not test the bug.
- **Keep reproductions minimal.** One small example page or one focused test beats a matrix.
- **Run code samples from docs against the installed library** before shipping the docs.
- **For a new public API, consider writing the tests for its surface first.** It locks in the calling shape before the internals exist.

## Real code, few mocks

- **Mock only the edges.** Network, timers, `Date.now`, and native or browser APIs the environment lacks.
- **Never mock your own stores, composables, hooks, routing, event buses, i18n or notifications, and mount the real component.** A hand-built stand-in passes while the real one is broken.
- **In server tests, use the framework's own utilities to register endpoints and mocks.** Do not assign `$fetch`, handlers or storage onto `globalThis` by hand, and match how the other server tests in the repo are set up.
- **Global mocks are only for native modules with no JS fallback.** Give an unavoidable mock a one-line reason.
- **Prefer a real browser runner over a big DOM polyfill.** Hundreds of lines of fake `ElementInternals` or `Popover` test the fake. When a simulated DOM is enough, use `jsdom`.

## Layout

- **Default to unit tests of pure functions.** Pull logic out of framework code into pure helpers and test those. When reactivity matters, mount a tiny host component, not the whole app.
- **Keep unit and integration tests in separate folders with separate environments.** Unit tests stay fast and DOM-free. Framework render tests go in integration.
- **Keep a shared package's tests in that package,** not in one of its consumers.
- **Commit fixtures** in `test/fixtures/` or `__fixtures__/`, or inline a minimal shape. Never read fixtures from a build cache or gitignored folder.
- **Name browser tests by folder or suffix** (`.browser.test.ts`), never by a tag comment.
- **Browser tests that run, run in every engine the project supports** (Chromium, Firefox, WebKit), and fail clearly when a browser binary is missing.

## Running tests

- **Run only the tests the change affects.** Use the runner's own option (`vitest --changed`, a path) before writing a custom script.
- **Do not start extra dev servers or builds to run tests,** and stop any background process you started.
- **Do not run a visual comparison right after regenerating its baselines on the same code.** It proves nothing.

## Style

- **Add a test to the existing file for that module.** Do not create a new file for one function.
- **Collapse copy-pasted cases, and keep a small unit to a handful of tests.** Forty near-identical lines become a shared setup helper and a few grouped assertions, and fewer cleaner tests beat a matrix.
- **Make each test title say what its assertions prove.** A reader should know the behaviour from the title alone.
- **Put fixtures and helpers inside the `describe` block that uses them, unless several blocks share them.** In a single-`describe` file, module-level helpers are fine.
- **Prefer separate `it` blocks over a wide `it.each` table.** If the repo already uses tables, ask before copying the pattern.
- **Put interactions in the ACT section.** Arrange, act, assert stay in order.
- **Do not shadow fixture names.** A local `const first` that hides the fixture `first` makes an assertion check the wrong value.
- **One statement per line,** in setup and factories too.
- **Rename a test file when its module moves.**
- **Never fake a process result.** Do not return `{ status, stdout, stderr }` without running the process.
- **Share temp-repo and setup helpers** through `test/support` instead of copying them.

## Fixing broken tests

- **When a rewrite fails an existing test, the rewrite is wrong.** Tests state what the code owes. Remove a test only when the feature it covers is removed.
- **Fix the cause, not the test.** Target a semantic selector the app owns instead of adding a global mixin to a library.
- **Fix test type errors in config or types.** Do not add ambient shims or rewrite `.vue` fixtures as `.ts` to quiet `tsc`.
