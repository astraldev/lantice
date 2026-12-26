import type { CefrLevel, LanguageCode } from '#shared/types/corpus'
import type { App } from '#tests/support/browser/app.ts'
import { expect, test } from '#tests/support/browser/behavior-test.ts'
import { SHORT_PHONE } from '#tests/support/browser/screens.ts'

async function findFirstStory(app: App, language: LanguageCode, level: CefrLevel) {
  const [item] = await app.listStories(language, level)
  if (!item) {
    throw new Error(`No story in ${language} ${level}`)
  }
  const query = `lang=${language}&level=${level.toLowerCase()}&story=${item.id}`
  return {
    id: item.id,
    typePath: `/practice/${language}/${level.toLowerCase()}?story=${item.id}`,
    readPath: `/practice/read?${query}`,
  }
}

test('a link to a story in another language asks once, and leaves the course alone', async ({
  app,
}) => {
  const [french, russian] = [
    await findFirstStory(app, 'fr', 'A2'),
    await findFirstStory(app, 'ru', 'B1'),
  ]
  await app.pickLevel('A2')

  await app.open(russian.typePath)
  await expect(app.view('language-notice')).toBeVisible()
  await expect(app.action('type-word')).toHaveCount(0)
  await app.action('keep-story').click()
  await expect(app.action('type-word')).toBeFocused()

  await app.open(russian.typePath)
  await expect(app.action('type-word')).toBeFocused()

  await app.action('leave-story').click()
  await expect(app.action('pick-story', french.id)).toBeVisible()
})

test('a story language allowed once is remembered after another one', async ({ app }) => {
  const russian = await findFirstStory(app, 'ru', 'B1')
  const spanish = await findFirstStory(app, 'es', 'A1')
  await app.pickLevel('A2')
  for (const path of [russian.readPath, spanish.readPath]) {
    await app.open(path)
    await app.action('keep-story').click()
    await expect(app.view('story-text')).toBeVisible()
  }

  await app.open(russian.readPath)

  await expect(app.view('story-text')).toBeVisible()
  await expect(app.view('language-notice')).toHaveCount(0)
})

test('the language can be switched to that of the linked story', async ({ app }) => {
  const russian = await findFirstStory(app, 'ru', 'B1')
  await app.pickLevel('A2')

  await app.open(russian.readPath)
  await app.action('switch-language').click()
  await expect(app.view('story-text')).toBeVisible()

  await app.action('back-to-stories').click()
  await expect(app.action('pick-story', russian.id)).toBeVisible()
})

test('a new language leaves the story being read open, and is used after it', async ({
  app,
}) => {
  const [french, spanish] = [
    await findFirstStory(app, 'fr', 'A2'),
    await findFirstStory(app, 'es', 'A2'),
  ]
  await app.pickLevel('A2')
  await app.open(french.readPath)
  await expect(app.action('read-next-story')).toBeVisible()

  await app.action('choose-site-language').selectOption('es')
  await app.action('keep-reading').click()
  await expect(app.view('language-warning')).toHaveCount(0)
  await expect(app.view('story-text')).toBeVisible()
  await expect(app.action('read-next-story')).toHaveCount(0)

  await app.action('back-to-stories').click()
  await expect(app.action('pick-story', spanish.id)).toBeVisible()
})

test('a language changed while reading can be switched back', async ({ app }) => {
  const french = await findFirstStory(app, 'fr', 'A2')
  await app.pickLevel('A2')
  await app.open(french.readPath)

  await app.action('choose-site-language').selectOption('es')
  await app.action('switch-back').click()

  await expect(app.view('language-warning')).toHaveCount(0)
  await expect(app.action('choose-site-language')).toHaveValue('fr')
  await expect(app.view('story-text')).toBeVisible()
})

test('a link without a language keeps its story after a language change', async ({ app }) => {
  const french = await findFirstStory(app, 'fr', 'A2')
  await app.pickLevel('A2')
  await app.open(`/practice/read?story=${french.id}`)
  await expect(app.view('story-text')).toBeVisible()

  await app.action('choose-site-language').selectOption('es')
  await app.action('keep-reading').click()

  await expect(app.view('story-text')).toBeVisible()
})

test('on a phone, the warning takes the place of the menu', async ({ app }) => {
  await app.page.setViewportSize(SHORT_PHONE)
  const french = await findFirstStory(app, 'fr', 'A2')
  await app.pickLevel('A2')
  await app.open(french.readPath)

  await app.action('open-menu').click()
  await app.action('choose-menu-language').selectOption('es')

  await expect(app.view('language-warning')).toBeVisible()
  await expect(app.action('close-menu')).toHaveCount(0)
  await app.action('keep-reading').click()
  await expect(app.view('story-text')).toBeVisible()
})

test('the first story of a new person decides what they practice', async ({ app }) => {
  const russian = await findFirstStory(app, 'ru', 'B1')

  await app.open(`${russian.typePath}&to=en`)
  await expect(app.action('type-word')).toBeFocused()
  await app.skipWords(1)
  await expect(app.words('skipped')).toHaveCount(1)

  await app.action('leave-story').click()
  await expect(app.action('pick-story', russian.id)).toBeVisible()
  await app.action('open-story').click()
  await expect(app.page).toHaveURL(`${russian.typePath}&to=en`)
})

test('a saved language that the app does not have counts as no language', async ({ app }) => {
  const russian = await findFirstStory(app, 'ru', 'B1')
  await app.page.addInitScript(() => {
    if (!sessionStorage.getItem('is-set')) {
      sessionStorage.setItem('is-set', 'true')
      localStorage.setItem('course', JSON.stringify({ language: 'it', level: 'A1' }))
    }
  })

  await app.open('/practice')
  await expect(app.action('pick-story').first()).toBeVisible()

  await app.open(russian.typePath)
  await expect(app.action('type-word')).toBeFocused()
})
