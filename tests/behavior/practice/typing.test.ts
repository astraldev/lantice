import type { Story } from '#shared/types/corpus'
import { expect, test } from '#tests/support/browser/behavior-test.ts'
import { listAllWords, listWords } from '#tests/support/browser/story-words.ts'

test('a wrong letter blocks the word until it is deleted, and an unaccented one is accepted', async ({
  app,
}) => {
  const story = await app.startStory('fr', 'A0')
  const accented = story.sentences.findIndex((sentence) =>
    sentence.tokens.some((token) => /[éèê]/.test(token.text)),
  )
  for (let index = 0; index < accented; index += 1) {
    await app.typeWords(listWords(story, index))
  }

  const words = listWords(story, accented)
  await app.type(`#${words[0]}`)
  await expect(app.view('wrong-letter')).toHaveText('#')
  await expect(app.words('completed')).toHaveCount(0)
  await app.action('type-word').press('Backspace')
  await app.typeWords(words.map((word) => word.normalize('NFD').replace(/\p{M}/gu, '')))

  await expect(app.view('sentence-position')).toContainText(`${accented + 2} /`)
})

test('the caret shows only while the field takes keys', async ({ app }) => {
  await app.startStory('fr', 'A0')
  await expect(app.view('caret')).toBeVisible()

  await app.action('type-word').blur()
  await expect(app.view('caret')).toBeHidden()

  await app.action('type-word').focus()
  await expect(app.view('caret')).toBeVisible()

  await app.action('pause').click()
  await expect(app.view('caret')).toBeHidden()
})

test('other correct wording is accepted in place of a word', async ({ app }) => {
  const [item] = await app.listStories('fr', 'A0')
  await app.page.route(`**/corpus/fr/a0/${item?.id}.json`, async (route) => {
    const response = await route.fetch()
    const story: Story = await response.json()
    const word = story.sentences[0]?.tokens[0]
    if (word) {
      word.ext = { alternatives: [{ words: 'zut alors', span: 1 }] }
    }
    await route.fulfill({ response, json: story })
  })
  const story = await app.startStory('fr', 'A0')
  const [, ...rest] = listWords(story, 0)

  await app.typeWords(['zut', 'alors'])
  await expect(app.words('completed')).toHaveText([/zut/i, /alors/])

  await app.typeWords(rest)
  await expect(app.view('sentence-position')).toContainText('2 /')
})

test('the letter button gives away one letter at a time', async ({ app }) => {
  const story = await app.startStory('fr', 'A0')
  const [word = ''] = listWords(story, 0)

  await app.action('show-letter').click()
  await expect(app.words('active')).toContainText(word.slice(0, 1))
  await app.type(`${word.slice(1)} `)

  await expect(app.words('completed')).toHaveCount(1)
})

test('the last word of a sentence stays on show when skipped, until the person moves on', async ({
  app,
}) => {
  const story = await app.startStory('fr', 'A0')
  const words = listWords(story, 0)

  await app.skipWords(words.length - 1)
  await expect(app.words('active')).toHaveCount(1)
  await app.action('skip-word').click()

  await expect(app.words('skipped').last()).toContainText(words.at(-1) ?? '')
  await expect(app.words('active')).toHaveCount(0)
  await expect(app.action('show-letter')).toBeDisabled()
  await app.page.reload()
  await app.action('next-sentence').click()

  await expect(app.words('active')).toHaveCount(1)
  await expect(app.action('type-word')).toBeFocused()
})

test('a finished word opens its meaning without losing the place', async ({ app }) => {
  await app.page.route('**/api/dictionary/**', (route) => route.fulfill({ json: [] }))
  const story = await app.startStory('fr', 'A0')
  await app.typeWords(listWords(story, 0).slice(0, 1))

  await app.words('completed').click()
  await expect(app.view('word-panel')).toBeVisible()
  await app.page.keyboard.press('Escape')

  await expect(app.view('word-panel')).toHaveCount(0)
  await expect(app.words('completed')).toHaveCount(1)
  await expect(app.action('type-word')).toBeFocused()
})

test('Arabic runs from right to left and can be finished', async ({ app }) => {
  const story = await app.startStory('ar', 'A0')
  await expect(app.view('typed-sentence')).toHaveAttribute('dir', 'rtl')

  await app.typeWords(listAllWords(story))

  await expect(app.view('story-summary')).toBeVisible()
})

test('Japanese can be finished', async ({ app }) => {
  const story = await app.startStory('ja', 'A0')

  await app.typeWords(listAllWords(story))

  await expect(app.view('story-summary')).toBeVisible()
})

test('a problem with a sentence can be reported from the typing screen', async ({ app }) => {
  const story = await app.startStory('fr', 'A0')
  const reported = app.page.waitForRequest('**/api/reports')

  await app.type(listWords(story, 0)[0]?.charAt(0) ?? '')
  await app.page.evaluate(() =>
    setTimeout(() => Promise.reject(new Error('Broken on purpose'))),
  )
  await app.action('report-problem').click()
  await app.action('pick-report-kind', 'translation-wrong').click()
  await app.action('send-report').click()

  const body: unknown = (await reported).postDataJSON()
  expect(body).toMatchObject({
    kind: 'translation-wrong',
    storyId: story.id,
    sentence: 0,
    word: 0,
    errors: [expect.stringContaining('Broken on purpose')],
  })
  await expect(app.action('report-problem')).toHaveAttribute('data-state', 'sent')
  await expect(app.action('type-word')).toBeFocused()
})

// German stories do not name the translation of each word, so these words need the dictionary.
test('a finished English word opens the word whose meaning names it', async ({ app }) => {
  const [item] = await app.listStories('de', 'A1')
  const story = item && (await app.readStory(item))
  const [english = ''] = story?.sentences[0]?.sourceText.match(/[\w']+/) ?? []
  const translated = story?.sentences[0]?.tokens.at(-1)?.text ?? ''
  await app.page.route('**/api/dictionary/**', (route) => {
    const word = new URL(route.request().url()).searchParams.get('word') ?? ''
    const definition = word === translated ? english : 'something else'
    return route.fulfill({
      json: [{ word, partOfSpeech: 'noun', definitions: [definition], sourceUrl: '' }],
    })
  })
  await app.open(`/practice/de/a1?story=${item?.id}&to=en`)
  await expect(app.action('type-word')).toBeFocused()

  await app.typeWords([english])
  await app.words('completed').first().click()

  await expect(app.view('word-panel')).toHaveAttribute('data-value', translated)
  await expect(app.view('reference')).toContainText(english)
})

test('a tapped English word opens while the dictionary is down', async ({ app }) => {
  await app.page.route('**/api/dictionary/**', (route) => route.fulfill({ status: 502 }))
  const [item] = await app.listStories('fr', 'A1')
  const story = item && (await app.readStory(item))
  const [english = ''] = story?.sentences[0]?.sourceText.match(/[\w']+/) ?? []
  await app.open(`/practice/fr/a1?story=${item?.id}&to=en`)

  await app.typeWords([english])
  await app.words('completed').first().click()

  await expect(app.view('word-panel')).toBeVisible()
  await expect(app.action('retry-meaning')).toBeVisible()
})

test('a meaning that arrives after the story was left opens nothing', async ({ app }) => {
  const left = Promise.withResolvers<void>()
  await app.page.route('**/api/dictionary/**', async (route) => {
    await left.promise
    await route.fulfill({ json: [] })
  })
  const [item] = await app.listStories('de', 'A1')
  const story = item && (await app.readStory(item))
  await app.open(`/practice/de/a1?story=${item?.id}&to=en`)
  await app.typeWords([story?.sentences[0]?.sourceText.match(/[\w']+/)?.[0] ?? ''])
  await app.words('completed').first().click()

  await app.action('pause').click()
  await app.action('leave-paused-story').click()
  await expect(app.action('choose-direction')).toBeVisible()
  left.resolve()
  await app.page.waitForLoadState('networkidle')

  await expect(app.view('word-panel')).toHaveCount(0)
})
