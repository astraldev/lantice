import { expect, test } from '#tests/support/browser/behavior-test.ts'

test('custom practice has the number of sentences that was picked, and can start another round', async ({
  app,
}) => {
  await app.pickLevel('A0')
  await app.action('pick-practice-kind', 'custom').click()
  await app.action('pick-sentence-count', '5').click()
  await app.action('continue').click()

  await expect(app.view('sentence-position')).toHaveText('1 / 5')
  while (!(await app.view('round-summary').isVisible())) {
    await app.page.keyboard.press('Tab')
  }
  await expect(app.view('stat', 'words-typed')).toBeVisible()

  await app.action('practice-more').click()
  await expect(app.view('sentence-position')).toHaveText('1 / 5')
  await expect(app.action('type-word')).toBeFocused()
})

test('custom practice that follows a story stays within one story, in order', async ({
  app,
}) => {
  const stories = await Promise.all(
    (await app.listStories('fr', 'A0')).map((item) => app.readStory(item)),
  )
  await app.pickLevel('A0')
  await app.action('pick-practice-kind', 'custom').click()
  await app.action('pick-sentence-count', '50').click()
  await app.action('pick-order', 'story').click()
  await expect(app.action('pick-sentence-count', '15')).toBeDisabled()
  await expect(app.action('pick-sentence-count', '10')).toHaveAttribute('aria-pressed', 'true')
  await app.action('continue').click()

  await expect(app.view('sentence-position')).toHaveText('1 / 10')

  await expect(app.view('read-sentence')).not.toHaveText('')
  const first = await app.view('read-sentence').textContent()
  const story = stories.find((item) => item.sentences[0]?.sourceText === first?.trim())
  expect(story).toBeDefined()
  await app.typeWords(story?.sentences[0]?.tokens.map((token) => token.text) ?? [])
  await expect(app.view('read-sentence')).toHaveText(story?.sentences[1]?.sourceText ?? '')
})

test('leaving the settings of custom practice returns to the stories', async ({ app }) => {
  await app.open('/practice')
  await app.action('open-custom-practice').click()
  await app.action('back').click()

  await expect(app.action('open-custom-practice')).toBeVisible()
})

test('the settings of custom practice open for a person who last chose a story', async ({
  app,
}) => {
  await app.open('/practice/setup')

  await expect(app.action('pick-sentence-count').first()).toBeVisible()
})
