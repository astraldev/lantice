import { expect, test } from '#tests/support/browser/behavior-test.ts'
import { listAllWords, listWords } from '#tests/support/browser/story-words.ts'

test('a skipped word lowers accuracy and is kept in the profile with its meaning', async ({
  app,
}) => {
  await app.page.route('**/api/dictionary/**', (route) => route.fulfill({ json: [] }))
  const story = await app.startStory('fr', 'A0')
  const words = listAllWords(story)
  const skipped = words[0] ?? ''

  await app.skipWords(1)
  await app.typeWords(words.slice(1))

  await expect(app.view('story-summary')).toBeVisible()
  const [accuracy] = await app.readStat('accuracy')
  expect(accuracy).toBeLessThan(100)
  await app.open('/profile')
  await app.action('open-skipped-word', skipped).click()
  await expect(app.view('meaning')).toContainText(new RegExp(skipped, 'i'))
})

test('skipped and mostly shown words come back as gaps in story sentences', async ({
  app,
}) => {
  await app.page.route('**/api/dictionary/**', (route) => route.fulfill({ json: [] }))
  const story = await app.startStory('fr', 'A0')
  const [skipped = '', shown = ''] = listWords(story, 0)
  await app.skipWords(1)
  for (const _ of shown) {
    await app.action('type-word').press('Alt')
  }
  await app.type(' ')
  await expect(app.view('sentence-position')).toContainText('2 /')
  await expect(app.words('active')).toHaveCount(1)
  await app.action('leave-story').click()
  await app.action('open-page', '/profile').first().click()
  await expect(app.action('open-skipped-word')).toHaveCount(2)

  await app.action('practice-words').click()
  await expect(app.action('type-word')).toBeFocused()
  await expect(app.view('sentence-position')).toHaveText('1 / 2')
  await expect(app.words('active')).toHaveCount(1)
  await expect(app.words('pending')).toHaveCount(0)
  await app.typeWords([skipped, shown])

  await expect(app.view('words-summary')).toBeVisible()
})
