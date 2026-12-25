import { expect, test } from '#tests/support/browser/behavior-test.ts'
import { listWords } from '#tests/support/browser/story-words.ts'

const WORD_PREVIEW_COUNT = 24

test('an unfinished story can be continued from the profile', async ({ app }) => {
  await app.pickLevel('A0')
  const story = await app.startStory('fr', 'A0')
  await app.typeWords(listWords(story, 0))
  await expect(app.view('sentence-position')).toContainText('2 /')

  await app.action('leave-story').click()
  await app.action('open-page', '/profile').click()
  await expect(app.action('open-recent-story', story.id)).toBeVisible()
  await app.action('continue-practice').click()

  await expect(app.view('sentence-position')).toContainText('2 /')
})

test('continuing after a change of level does not go back to the old one', async ({ app }) => {
  await app.pickLevel('A0')
  const story = await app.startStory('fr', 'A0')
  await app.typeWords(listWords(story, 0))
  await expect(app.view('sentence-position')).toContainText('2 /')
  await app.pickLevel('A1')
  const [harderStory] = await app.listStories('fr', 'A1')

  await app.open('/profile')
  await app.action('continue-practice').click()

  await expect(app.action('pick-story', harderStory?.id)).toBeVisible()
})

test('a recent story opens the same story', async ({ app }) => {
  const story = await app.startStory('fr', 'A0', 1)
  await app.typeWords(listWords(story, 0).slice(0, 1))
  await expect(app.words('completed')).toHaveCount(1)
  await app.open('/profile')

  await app.action('open-recent-story', story.id).click()

  await expect(app.view('read-sentence')).toHaveText(story.sentences[0]?.sourceText ?? '')
})

test('a long list of skipped words opens in full on request', async ({ app }) => {
  await app.startStory('fr', 'A1', -1)
  await app.skipWords(WORD_PREVIEW_COUNT * 2)
  await app.open('/profile')
  await expect(app.action('open-skipped-word')).toHaveCount(WORD_PREVIEW_COUNT)

  await app.action('show-all-words').click()

  await expect(app.action('show-all-words')).toHaveCount(0)
  expect(await app.action('open-skipped-word').count()).toBeGreaterThan(WORD_PREVIEW_COUNT)
})

test('words typed without help are counted for their language, and skipped ones are not', async ({
  app,
}) => {
  const story = await app.startStory('fr', 'A0')
  const [skipped = '', ...typed] = listWords(story, 0)
  await app.skipWords(1)
  await app.typeWords(typed)
  await expect(app.view('sentence-position')).toContainText('2 /')

  // Leaves like a person does. A reload this soon would stop the last save.
  await app.action('leave-story').click()
  await app.action('open-page', '/profile').first().click()

  const known = new Set(typed.map((word) => word.toLowerCase()))
  known.delete(skipped.toLowerCase())
  await expect(app.view('stat', 'fr').locator('[data-amount]')).toHaveAttribute(
    'data-amount',
    String(known.size),
  )
})
