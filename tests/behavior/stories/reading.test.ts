import { expect, test } from '#tests/support/browser/behavior-test.ts'
import { listWords } from '#tests/support/browser/story-words.ts'

test('a story can be read without practicing it', async ({ app }) => {
  await app.pickLevel('A0')
  const [first, second] = await app.listStories('fr', 'A0')
  const sentence = first && (await app.readStory(first)).sentences[0]
  await app.open('/practice')
  await app.action('read-story').click()

  const english = app.view('sentence-english')
  await expect(app.view('story-text')).toContainText(sentence?.targetText ?? '')
  await expect(english.first()).toBeHidden()

  await app.action('show-sentence-english').first().click()
  await expect(english.first()).toBeVisible()
  await expect(english.first()).toHaveText(sentence?.sourceText ?? '')
  await expect(english.nth(1)).toBeHidden()

  await app.action('toggle-english').locator('visible=true').click()
  await expect(english.last()).toBeVisible()

  await app.action('read-next-story').click()
  await expect(app.view('page-title')).toHaveText(second?.title ?? '')

  await app.open('/profile')
  await expect(app.action('open-recent-story')).toHaveCount(0)
})

test('practicing from the reading page goes on in a half-finished story', async ({ app }) => {
  await app.pickLevel('A0')
  const story = await app.startStory('fr', 'A0')
  await app.typeWords(listWords(story, 0))
  await app.open('/practice')

  await app.action('read-story').click()
  await app.action('practice-story').click()

  await expect(app.view('sentence-position')).toContainText('2 /')
})

test('leaving the settings of a story returns to the page it was read on', async ({ app }) => {
  await app.pickLevel('A0')
  await app.open('/practice')
  await app.action('read-story').click()
  await app.action('practice-story').click()

  await app.action('back').click()

  await expect(app.view('story-text')).toBeVisible()
})
