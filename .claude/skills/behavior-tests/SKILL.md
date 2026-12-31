---
name: behavior-tests
description: How to write Playwright behavior tests and tag elements for them. Use when adding or changing a control, page or user flow, when writing or fixing anything in tests/behavior or tests/support, or when a behavior test fails after a UI change.
---

# Behavior tests

They describe what a person can do and must survive a redesign and new copy, so they find elements
by tags. What earns a test is in [`code-writing/references/writer/tests.md`](../code-writing/references/writer/tests.md).

## Tags

- `data-action="verb-noun"`: anything a person presses or types in, such as `skip-word`.
- `data-view="noun"`: anything a test reads, such as `story-summary`.
- `data-value`: picks one out of a list, such as a language code or story id.
- `data-state`: a state the test checks. reka-ui switches set `checked` and `unchecked`.
- `data-amount`: the raw number behind a formatted statistic (`UiStatList`).

Put them where a `ui/` component is used, and they fall through to its element. When a control is
renamed or removed, update its tag and tests together.

## Tests

- Import `test` and `expect` from `tests/support/browser/behavior-test.ts`. Each test starts in a browser
  with nothing saved.
- Drive the app through `App` in `tests/support/browser/app.ts`. Use `app.open()`, not `page.goto()`,
  because it waits for hydration.
- Read expected text from real data (`readStory`, `DEMO_PHRASES`), never from typed-out strings.
- Never find things with `getByText`, a named `getByRole` or a CSS class.
- Stub outside services with `page.route`, as `dictionary.test.ts` does. For two devices, use two
  browser contexts, as `device-sync.test.ts` does.

Run one file with `pnpm test:behavior tests/behavior/profile/profile.test.ts`. It uses the server on port
3000, or the one in `BASE_URL`.
