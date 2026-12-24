---
name: behavior-tests
description: How to write Playwright behavior tests and tag elements for them. Use when adding or changing a control, page or user flow, when writing or fixing anything in tests/behavior or tests/support, or when a behavior test fails after a UI change.
---

# Behavior tests

Behavior tests describe what a person can do. They must survive a redesign and a rewrite of the
copy, so they find elements by tags, not by looks or wording.

## Tag the markup

- `data-action="verb-noun"` on anything a person presses or types in (`skip-word`, `type-name`).
- `data-view="noun"` on anything a test reads (`story-summary`, `sentence-position`).
- `data-value` to pick one out of a list (a language code, story id, word or path).
- `data-state` for a state the test checks. `PracticeWordTile` uses `completed`, `active` and so
  on, and reka-ui switches set `checked` and `unchecked`.
- `data-amount` holds the raw number behind a formatted statistic (`UiStatList`).

Tags go on the call site of `UiButton` and other `ui/` components. They fall through to the
element. When you remove or rename a control, update its tag and tests together.

## Write the test

- Import `test` and `expect` from `tests/support/behavior-test.ts`. Each test starts in a
  browser with nothing saved.
- Drive the app through `App` in `tests/support/app.ts`: `open`, `action`, `view`, `words`,
  `readStat`, `startStory`, `typeWords`.
- Use `app.open()` rather than `page.goto()`. It waits for hydration.
- Read expected text from real data (`readStory`, `DEMO_PHRASES`), not from typed-out strings.
- Never use `getByText`, `getByRole` with a name, or CSS classes to find things. Checking a
  class on `<html>` for the theme, or a link's `href` inside a tagged block, is fine.
- Stub outside services with `page.route`, as `tests/behavior/dictionary.test.ts` does.
- For two devices, make two browser contexts. See `tests/behavior/device-sync.test.ts`.
- Name the file after the area a person knows.

## Example

From `tests/behavior/profile.test.ts`:

```ts
test('an unfinished story can be continued from the profile', async ({ app }) => {
  const story = await app.startStory('fr', 'A0')
  await app.typeWords(listWords(story, 0))
  await expect(app.view('sentence-position')).toContainText('2 /')

  await app.action('leave-story').click()
  await app.action('open-page', '/profile').click()
  await app.action('continue-reading').click()

  await expect(app.view('sentence-position')).toContainText('2 /')
})
```

## Run

```sh
pnpm test:behavior --project=chromium
pnpm test:behavior --project=chromium tests/behavior/profile.test.ts
```

It uses the server on port 3000 and never needs you to stop it. Set `BASE_URL` to use another.
Only Chrome is installed, so keep `--project=chromium`.

What earns a test, mocks and test style follow
[`code-writing/references/tests.md`](../code-writing/references/tests.md). Unit tests are in
`tests/unit/`.
