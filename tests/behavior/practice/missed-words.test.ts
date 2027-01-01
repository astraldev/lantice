import { ENGLISH } from '#shared/data/languages'
import { findLanguageRules } from '#shared/utils/tokenizer/language-rules'
import type { App } from '#tests/support/browser/app.ts'
import { expect, test } from '#tests/support/browser/behavior-test.ts'
import { listAllWords, listWords } from '#tests/support/browser/story-words.ts'

test('a skipped word lowers accuracy, and opens its meaning in the story and in the profile', async ({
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
  await app.action('open-review-word', skipped).click()
  await expect(app.view('word-panel', skipped)).toBeVisible()
  await app.open('/profile')
  await app.action('open-skipped-word', skipped).click()
  await expect(app.view('word-panel', skipped)).toBeVisible()
  await expect(app.page).toHaveURL(/\/profile$/)
})

/** Positions of the first word of a story, each time it comes back. */
function findUses(words: string[]) {
  return words.flatMap((word, index) =>
    word.toLowerCase() === words[0]?.toLowerCase() ? index : [],
  )
}

test('a known word is practiced again only after its second miss, and stays known', async ({
  app,
}) => {
  await app.page.route('**/api/dictionary/**', (route) => route.fulfill({ json: [] }))
  const items = await app.listStories('fr', 'A0')
  const stories = await Promise.all(items.map((item) => app.readStory(item)))
  const texts = stories.map((story) => listAllWords(story))
  const position = texts.findIndex((words) => findUses(words).length > 2)
  const words = texts[position] ?? []
  const [first = 0, second = 0, third = 0] = findUses(words)

  await app.startStory('fr', 'A0', position)
  const known = new Set(words.slice(0, third).map((word) => word.toLowerCase()))
  await app.typeWords(words.slice(first, second))
  await app.skipWords(1)
  // A new page could close before the word is saved, so this goes by link.
  await app.action('leave-story').click()
  await app.action('open-page', '/profile').first().click()
  await expect(app.action('open-known-words', 'fr')).toBeVisible()
  await expect(app.action('open-skipped-word')).toHaveCount(0)

  await app.startStory('fr', 'A0', position)
  await app.typeWords(words.slice(second + 1, third))
  await app.skipWords(1)
  await app.action('leave-story').click()
  await app.action('open-page', '/profile').first().click()
  await expect(app.action('open-skipped-word')).toHaveCount(1)
  expect(await app.readStat('fr')).toEqual([known.size])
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
  await expect(app.view('sentence-position')).toHaveText('1 / 6')
  await expect(app.words('active')).toHaveCount(1)
  await expect(app.words('pending')).toHaveCount(0)
  await app.typeWords([skipped])
  await expect(app.view('sentence-position')).toHaveText('2 / 6')
  // The sentence before could hold the answer.
  await expect(app.view('previous-sentence')).toHaveCount(0)
  await app.typeWords([shown, skipped, shown, skipped, shown])

  await expect(app.view('round-result')).toHaveText(/^6 of 6 /)
  await expect(app.view('cleared-words')).toContainText(shown)
  await app.open('/profile')
  await expect(app.action('open-known-words', 'fr')).toBeVisible()
  await expect(app.action('open-skipped-word')).toHaveCount(0)
})

/**
 * Open a French story to type in English. Its first English word has a link to the word it translates,
 * and its second has none, though it is a word that could be practiced. The dictionary defines every
 * French word with the whole English sentence, so a guess would name a word for both.
 */
async function openHalfLinkedStory(app: App) {
  const stopWords = findLanguageRules(ENGLISH.code).stopWords
  for (const item of await app.listStories('fr', 'A1')) {
    const story = await app.readStory(item)
    const [sentence] = story.sentences
    const [, unlinked = ''] = sentence?.sourceText.match(/[\p{L}'’]+/gu) ?? []
    const [link] = sentence?.sourceExt?.[0]?.translates ?? []
    if (
      !link ||
      sentence?.sourceExt?.[1]?.translates ||
      stopWords.has(unlinked.toLowerCase())
    ) {
      continue
    }
    await app.page.route('**/api/dictionary/**', (route) => {
      const word = new URL(route.request().url()).searchParams.get('word') ?? ''
      const definitions = [sentence.sourceText]
      return route.fulfill({
        json: [{ word, partOfSpeech: 'noun', definitions, sourceUrl: '' }],
      })
    })
    await app.open(`/practice/fr/a1?story=${item.id}&to=en`)
    await expect(app.action('type-word')).toBeFocused()
    return { linkedWord: link.words }
  }
  throw new Error(
    'No French A1 story starts with a linked English word and then an unlinked one',
  )
}

test('a word missed in English saves the word its link names, and one with no link saves nothing', async ({
  app,
}) => {
  const { linkedWord } = await openHalfLinkedStory(app)
  await app.skipWords(2)
  await expect(app.words('skipped')).toHaveCount(2)
  // A new page could close before the word is saved, so this goes by link.
  await app.action('leave-story').click()
  await app.action('open-page', '/profile').first().click()

  await expect(app.action('open-skipped-word', linkedWord)).toBeVisible()
  await expect(app.action('open-skipped-word')).toHaveCount(1)
})

test('a word missed in English without a connection is saved once there is one', async ({
  app,
  context,
}) => {
  const { linkedWord } = await openHalfLinkedStory(app)
  await context.setOffline(true)
  await app.skipWords(1)
  await expect(app.words('skipped')).toHaveCount(1)
  await context.setOffline(false)
  await app.open('/profile')

  await expect(app.action('open-skipped-word', linkedWord)).toBeVisible()
})

test('a tapped English word opens the word it translates while the dictionary is down', async ({
  app,
}) => {
  await app.page.route('**/api/dictionary/**', (route) => route.fulfill({ status: 502 }))
  const [item] = await app.listStories('fr', 'A1')
  const story = item && (await app.readStory(item))
  const [position, ext] =
    Object.entries(story?.sentences[0]?.sourceExt ?? {}).find(
      ([, value]) => value.translates,
    ) ?? []
  await app.open(`/practice/fr/a1?story=${item?.id}&to=en`)
  await expect(app.action('type-word')).toBeFocused()
  await app.skipWords(Number(position) + 1)

  await app.words('skipped').nth(Number(position)).click()

  await expect(app.view('word-panel', ext?.translates?.[0]?.words)).toBeVisible()
})
