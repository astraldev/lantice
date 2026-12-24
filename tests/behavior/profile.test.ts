import { listWords } from '../support/app'
import { expect, test } from '../support/behavior-test'

const WORD_PREVIEW_COUNT = 24

test('an unfinished story can be continued from the profile', async ({ app }) => {
  const story = await app.startStory('fr', 'A0')
  await app.typeWords(listWords(story, 0))
  await expect(app.view('sentence-position')).toContainText('2 /')

  await app.action('leave-story').click()
  await app.action('open-page', '/profile').click()
  await expect(app.action('open-recent-story', story.id)).toBeVisible()
  await app.action('continue-reading').click()

  await expect(app.view('sentence-position')).toContainText('2 /')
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
  for (let count = 0; count < WORD_PREVIEW_COUNT * 2; count += 1) {
    await app.action('type-word').press('Tab')
  }
  await app.open('/profile')
  await expect(app.action('open-skipped-word')).toHaveCount(WORD_PREVIEW_COUNT)

  await app.action('show-all-words').click()

  await expect(app.action('show-all-words')).toHaveCount(0)
  expect(await app.action('open-skipped-word').count()).toBeGreaterThan(WORD_PREVIEW_COUNT)
})
