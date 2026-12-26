import { expect, test } from '#tests/support/browser/behavior-test.ts'
import { listAllWords } from '#tests/support/browser/story-words.ts'

test('the header offers the language only where the page does not', async ({ app }) => {
  const [first] = await app.listStories('es', 'A1')
  await app.open('/')
  await expect(app.action('choose-language')).toBeVisible()
  await expect(app.action('choose-site-language')).toHaveCount(0)

  await app.action('open-page', '/practice').click()
  await app.action('choose-site-language').selectOption('es')
  await expect(app.action('pick-story', first?.id)).toBeVisible()

  await app.action('open-page', '/languages').click()
  await expect(app.action('choose-site-language')).toHaveCount(0)
})

test('a new language while setting up a story offers its stories', async ({ app }) => {
  const [first] = await app.listStories('es', 'A1')
  await app.open('/practice')
  await app.action('open-story').click()
  await expect(app.view('setup-story')).toBeVisible()

  await app.action('choose-site-language').selectOption('es')
  await app.action('open-chosen-stories').click()

  await expect(app.action('pick-story', first?.id)).toBeVisible()
})

test('a story being set up can still be started after the language changed', async ({
  app,
}) => {
  const [first] = await app.listStories('fr', 'A1')
  await app.open('/practice')
  await app.action('open-story').click()
  await expect(app.view('setup-story')).toBeVisible()

  await app.action('choose-site-language').selectOption('es')
  await app.action('close-dialog').click()
  await expect(app.view('setup-story', first?.id)).toBeVisible()
  await app.action('continue').click()

  await expect(app.action('type-word')).toBeFocused()
  await expect(app.page).toHaveURL(`/practice/fr/a1?story=${first?.id}`)
})

test('a new language after a finished story leads to its stories', async ({ app }) => {
  const [first] = await app.listStories('es', 'A0')
  await app.pickLevel('A0')
  const story = await app.startStory('fr', 'A0')
  await app.skipWords(listAllWords(story).length)
  await expect(app.action('next-story')).toBeVisible()

  await app.action('choose-site-language').selectOption('es')
  await expect(app.action('next-story')).toHaveCount(0)
  await app.action('open-chosen-stories').click()

  await expect(app.action('pick-story', first?.id)).toBeVisible()
})
