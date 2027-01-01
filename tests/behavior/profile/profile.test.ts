import { expect, test } from '#tests/support/browser/behavior-test.ts'
import { listWords } from '#tests/support/browser/story-words.ts'

const WORD_PREVIEW_COUNT = 12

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
  await app.page.route('**/api/dictionary/**', (route) => route.fulfill({ json: [] }))
  await app.startStory('fr', 'A1', -1)
  await app.skipWords(WORD_PREVIEW_COUNT * 2)
  await app.open('/profile')
  await expect(app.action('open-skipped-word')).toHaveCount(WORD_PREVIEW_COUNT)

  await app.action('show-all-words').click()

  const list = app.view('word-list').locator('[data-action="open-skipped-word"]')
  await expect(list.nth(WORD_PREVIEW_COUNT)).toBeAttached()
  const word = (await list.last().getAttribute('data-value')) ?? ''
  await app.action('search-word-list').fill(word)
  await expect(list.first()).toHaveAttribute('data-value', word)
  await list.first().click()
  await expect(app.view('word-panel', word)).toBeVisible()
  await app.action('back-to-words').click()
  await expect(app.action('search-word-list')).toHaveValue(word)
  await app.action('close-dialog').click()
  await expect(app.action('open-skipped-word')).toHaveCount(WORD_PREVIEW_COUNT)
})

test('words typed without help are counted for their language, and skipped ones are not', async ({
  app,
}) => {
  const story = await app.startStory('fr', 'A0')
  const typed = listWords(story, 0).slice(1)
  await app.skipWords(1)
  await app.typeWords(typed)
  await expect(app.view('sentence-position')).toContainText('2 /')

  await app.open('/profile')

  const known = new Set(typed.map((word) => word.toLowerCase()))
  await expect(app.view('stat', 'fr').locator('[data-amount]')).toHaveAttribute(
    'data-amount',
    String(known.size),
  )

  await expect(app.action('pick-words-language')).toHaveValue('fr')
  await app.action('open-known-words', 'fr').click()
  await expect(app.action('open-known-word')).toHaveCount(known.size)
})

test('the words to practice of another language are picked on the profile', async ({
  app,
}) => {
  await app.page.route('**/api/dictionary/**', (route) => route.fulfill({ json: [] }))
  await app.startStory('fr', 'A0')
  await app.skipWords(2)
  const [german] = await app.listStories('de', 'A0')
  await app.open(`/practice/de/a0?story=${german?.id}`)
  await app.action('keep-story').click()
  await expect(app.action('type-word')).toBeFocused()
  await app.skipWords(1)
  await app.action('leave-story').click()
  await app.action('open-page', '/profile').click()
  const picker = app.action('pick-words-language')

  await expect(picker).toHaveValue('fr')
  await expect(app.action('open-skipped-word')).toHaveCount(2)
  await picker.selectOption('de')
  await expect(app.action('open-skipped-word')).toHaveCount(1)

  await app.action('practice-words').click()
  await expect(app.view('typed-sentence')).toHaveAttribute('lang', 'de')
})

test('known words saved by an older version are still counted', async ({ app }) => {
  const story = await app.startStory('fr', 'A0')
  await app.skipWords(1)
  // A new page could close before the progress is saved, so this goes by link.
  await app.action('leave-story').click()
  await app.action('open-page', '/profile').click()
  await expect(app.action('open-recent-story', story.id)).toBeVisible()

  // Older versions saved them in each story, and had no list of them.
  await app.page.evaluate(async () => {
    const opened = indexedDB.open('language-practice-db')
    await new Promise((resolve) => opened.addEventListener('success', resolve))
    const transaction = opened.result.transaction(['accounts', 'sessions'], 'readwrite')
    const [accounts, sessions] = ['accounts', 'sessions'].map((name) =>
      transaction.objectStore(name),
    )
    const saved = [accounts, sessions].map((store) => store?.getAll())
    saved[1]?.addEventListener('success', () => {
      const { knownWords: _, ...account } = saved[0]?.result[0] ?? {}
      accounts?.put(account)
      sessions?.put({ ...saved[1]?.result[0], typedWords: ['je', 'chat'] })
    })
    await new Promise((resolve) => transaction.addEventListener('complete', resolve))
    opened.result.close()
  })
  await app.open('/profile')

  await expect(app.action('open-known-words', 'fr')).toBeVisible()
  await expect.poll(() => app.readStat('fr')).toEqual([2])
})

test('an English meaning that an older version guessed is cleared, and its word stays', async ({
  app,
}) => {
  // Versions up to 1.7.1 guessed the meaning of a word missed in English, and saved the word with
  // the sentence in its own language. A word missed in its own language keeps the English sentence.
  await app.page.addInitScript(() => {
    const opened = indexedDB.open('language-practice-db', 1)
    opened.addEventListener('upgradeneeded', () => {
      const db = opened.result
      db.createObjectStore('accounts', { keyPath: 'id' })
      for (const name of ['sessions', 'skippedWords']) {
        db.createObjectStore(name, { keyPath: 'id' }).createIndex('by-account', 'accountId')
      }
      const nowMs = Date.now()
      const preferences = { strictAccents: false, showWordSlots: true }
      const account = { id: 'older', displayName: '', preferences, createdAtMs: nowMs }
      const word = { accountId: 'older', language: 'fr', skipCount: 1, updatedAtMs: nowMs }
      opened.transaction?.objectStore('accounts').put({ ...account, updatedAtMs: nowMs })
      const words = opened.transaction?.objectStore('skippedWords')
      words?.put({
        ...word,
        id: 'older:fr:veux',
        word: 'veux',
        gloss: 'Do',
        sourceSentence: 'Tu veux ?',
      })
      words?.put({
        ...word,
        id: 'older:fr:chat',
        word: 'chat',
        gloss: 'cat',
        sourceSentence: 'A cat.',
      })
    })
    opened.addEventListener('success', () => opened.result.close())
  })
  await app.pickLevel('A0')
  await app.open('/profile')
  const [guessed, linked] = ['veux', 'chat'].map((word) =>
    app.action('open-skipped-word', word),
  )

  await expect(guessed).toBeVisible()
  await expect(guessed.locator(app.view('gloss'))).toHaveCount(0)
  await expect(linked.locator(app.view('gloss'))).toBeVisible()
})
