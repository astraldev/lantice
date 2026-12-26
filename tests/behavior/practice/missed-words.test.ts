import type { App } from '#tests/support/browser/app.ts'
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

/** Open a story to type in English, with a dictionary that can be turned off. */
async function openEnglishStory(app: App) {
  const [item] = await app.listStories('fr', 'A1')
  const story = item && (await app.readStory(item))
  const [first = '', second = ''] = story?.sentences[0]?.sourceText.match(/[\w']+/g) ?? []
  const french = story?.sentences[0]?.tokens.at(-1)?.text ?? ''
  const dictionary = { isAvailable: true, brokenWord: '', firstWord: first }
  await app.page.route('**/api/dictionary/**', (route) => {
    const word = new URL(route.request().url()).searchParams.get('word') ?? ''
    if (!dictionary.isAvailable || word === dictionary.brokenWord) {
      return route.fulfill({ status: 502 })
    }
    const definition = word === french ? `${first} ${second}` : 'something else'
    return route.fulfill({
      json: [{ word, partOfSpeech: 'noun', definitions: [definition], sourceUrl: '' }],
    })
  })
  await app.open(`/practice/fr/a1?story=${item?.id}&to=en`)
  await expect(app.action('type-word')).toBeFocused()
  return dictionary
}

test('a word missed in English without a connection is saved once there is one', async ({
  app,
  context,
}) => {
  const dictionary = await openEnglishStory(app)
  dictionary.isAvailable = false
  await context.setOffline(true)
  await app.skipWords(1)
  await expect(app.words('skipped')).toHaveCount(1)
  dictionary.isAvailable = true
  await context.setOffline(false)
  await app.open('/profile')

  await expect(app.action('open-skipped-word')).toHaveCount(1)
})

test('a word missed in English while the dictionary is down is saved later', async ({
  app,
}) => {
  const dictionary = await openEnglishStory(app)
  dictionary.isAvailable = false
  await app.skipWords(1)
  await expect(app.words('skipped')).toHaveCount(1)
  // A new page forgets what was not saved, so the word has to wait in the browser.
  await app.open('/settings')

  dictionary.isAvailable = true
  await app.open('/profile')

  await expect(app.action('open-skipped-word')).toHaveCount(1)
})

test('a missed word that can never be looked up does not hold up the next one', async ({
  app,
}) => {
  const dictionary = await openEnglishStory(app)
  dictionary.brokenWord = dictionary.firstWord
  await app.skipWords(2)
  await expect(app.words('skipped')).toHaveCount(2)

  // Each visit tries the waiting words until one fails.
  await expect(async () => {
    await app.open('/profile')
    await expect(app.action('open-skipped-word')).toHaveCount(1)
  }).toPass()
})
