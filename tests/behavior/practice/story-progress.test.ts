import { expect, test } from '#tests/support/browser/behavior-test.ts'
import { listAllWords, listWords } from '#tests/support/browser/story-words.ts'

test('typing every word finishes the story and leads to the next one', async ({ app }) => {
  const story = await app.startStory('fr', 'A0')
  const [, next] = await app.listStories('fr', 'A0')

  await app.typeWords(listAllWords(story))

  await expect(app.view('story-summary')).toBeVisible()
  expect(await app.readStat('words-typed')).toEqual([story.wordCount])
  expect(await app.readStat('accuracy')).toEqual([100])
  await app.action('next-story').click()
  const nextStory = next && (await app.readStory(next))
  await expect(app.view('read-sentence')).toHaveText(nextStory?.sentences[0]?.sourceText ?? '')
})

test('the place in a story is saved for each word, not for each letter', async ({ app }) => {
  await app.page.addInitScript(() => {
    const put = IDBObjectStore.prototype.put
    IDBObjectStore.prototype.put = function (...args) {
      if (this.name === 'sessions') {
        performance.mark('session-saved')
      }
      return put.apply(this, args)
    }
  })
  const countSaves = () =>
    app.page.evaluate(() => performance.getEntriesByName('session-saved').length)
  const story = await app.startStory('fr', 'A0')
  const [first = '', second = ''] = listAllWords(story)
  await app.typeWords([first])
  await expect.poll(countSaves).toBeGreaterThan(0)
  await app.page.waitForTimeout(500)
  const saves = await countSaves()

  await app.type(second)
  await app.page.waitForTimeout(500)
  expect(await countSaves()).toBe(saves)
  await app.type(' ')
  await expect.poll(countSaves).toBeGreaterThan(saves)
})

test('a story with every word skipped shows zeros in its summary', async ({ app }) => {
  const story = await app.startStory('fr', 'A0')

  await app.skipWords(listAllWords(story).length)

  await expect(app.view('story-summary')).toBeVisible()
  for (const id of ['words-typed', 'accuracy', 'speed']) {
    expect(await app.readStat(id)).toEqual([0])
  }
})

test('a finished story is marked on the stories page and counted in the profile', async ({
  app,
}) => {
  const story = await app.startStory('fr', 'A0')
  await app.typeWords(listAllWords(story))
  await expect(app.view('story-summary')).toBeVisible()

  await app.action('open-page', '/practice').click()
  await app.action('change-level').click()
  await app.action('pick-level', 'A0').click()
  await app.open('/practice')

  await expect(app.action('pick-story', story.id)).toHaveAttribute('data-finished', 'true')
  await app.open('/profile')
  await expect.poll(() => app.readStat('stories-finished')).toEqual([1])
})

test('a half-finished story opens where it was left', async ({ app }) => {
  const story = await app.startStory('fr', 'A0')
  const [firstWord = ''] = listWords(story, 1)
  await app.typeWords([...listWords(story, 0), firstWord])
  // By its text, because the finished sentence is still fading out.
  await expect(app.words('completed')).toHaveText([new RegExp(firstWord, 'i')])

  await app.page.reload()

  await expect(app.view('sentence-position')).toContainText('2 /')
  await expect(app.words('completed')).toHaveCount(1)
})

test('the clock leaves out the time spent on the pause screen', async ({ app }) => {
  await app.page.clock.install()
  const story = await app.startStory('fr', 'A0')
  await app.typeWords([listWords(story, 0)[0] ?? ''])
  await app.page.clock.fastForward('01:00')
  await expect(app.view('timer')).toHaveText(/^1:/)

  await app.action('pause').click()
  await app.page.clock.fastForward('10:00')
  await app.action('keep-playing').click()

  await app.page.clock.fastForward('01:00')
  await expect(app.view('timer')).toHaveText(/^2:/)
})

test('nothing can be typed while the story is paused', async ({ app }) => {
  const story = await app.startStory('fr', 'A0')

  await app.action('pause').click()
  await expect(app.action('type-word')).toBeDisabled()
  await app.action('keep-playing').click()

  await expect(app.action('type-word')).toBeEnabled()
  await app.typeWords([listWords(story, 0)[0] ?? ''])
  await expect(app.words('completed')).toHaveCount(1)
})

test('switching to English shows the translation, and keeps its own progress', async ({
  app,
}) => {
  const story = await app.startStory('fr', 'A0')
  await app.typeWords(listWords(story, 0))
  await expect(app.view('sentence-position')).toContainText('2 /')

  await app.open('/onboarding?step=3')
  await app.action('pick-level', 'A0').click()
  await app.open('/practice')
  await app.action('choose-direction').selectOption('to-english')
  await app.action('open-story').click()
  await app.action('continue').click()

  await expect(app.view('sentence-position')).toContainText('1 /')
  await expect(app.view('read-sentence')).toHaveText(story.sentences[0]?.targetText ?? '')
  await expect(app.action('type-word')).toBeFocused()
  await app.typeWords((story.sentences[0]?.sourceText ?? '').match(/[\p{L}']+/gu) ?? [])
  await expect(app.view('sentence-position')).toContainText('2 /')
})

test('starting over from the pause screen clears the story', async ({ app }) => {
  const story = await app.startStory('fr', 'A1')
  await app.typeWords([...listWords(story, 0), listWords(story, 1)[0] ?? ''])
  await expect(app.words('completed')).toHaveCount(1)

  await app.action('type-word').press('Escape')
  await app.action('start-over').click()

  await expect(app.view('sentence-position')).toContainText('1 /')
  await expect(app.words('completed')).toHaveCount(0)
  await expect(app.action('type-word')).toBeEnabled()

  await app.open('/practice')
  await expect(app.view('story-preview')).toContainText(`${story.sentences.length} sentences`)
  await app.open('/profile')
  await expect(app.action('open-recent-story', story.id)).toHaveCount(0)
})

test('leaving from the pause screen keeps the place', async ({ app }) => {
  const story = await app.startStory('fr', 'A0')
  await app.typeWords(listWords(story, 0))

  await app.action('pause').click()
  await app.action('leave-paused-story').click()
  await app.page.waitForURL('/practice')
  await app.startStory('fr', 'A0')

  await expect(app.view('sentence-position')).toContainText('2 /')
})

test('a finished story can be played again from the start', async ({ app }) => {
  const story = await app.startStory('fr', 'A0')
  await app.typeWords(listAllWords(story))

  await app.action('play-again').click()

  await expect(app.view('sentence-position')).toContainText('1 /')
  await expect(app.action('type-word')).toBeFocused()
})

test('the last story of a level leads to the choice of a new level', async ({ app }) => {
  const story = await app.startStory('fr', 'A0', -1)
  await app.skipWords(listAllWords(story).length)

  await app.action('pick-new-level').click()

  await expect(app.action('pick-level').first()).toBeVisible()
})

test('leaving the tab with a dialog open does not open the pause dialog over it', async ({
  app,
}) => {
  await app.startStory('fr', 'A0')
  await app.action('show-letter').click()
  await app.action('report-problem').click()

  await app.page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { value: 'hidden' })
    document.dispatchEvent(new Event('visibilitychange'))
  })

  await expect(app.action('send-report')).toBeVisible()
  await expect(app.action('keep-playing')).toHaveCount(0)
})

test('the next story opens at its top after a summary that was scrolled', async ({ app }) => {
  const story = await app.startStory('fr', 'A1')
  await app.typeWords(listAllWords(story))
  await expect(app.view('story-summary')).toBeVisible()
  await app.page.evaluate(() => window.scrollTo({ top: 260 }))

  await app.action('next-story').click()

  await expect(app.action('type-word')).toBeFocused()
  await expect(app.view('read-sentence')).toBeInViewport({ ratio: 1 })
  expect(await app.page.evaluate(() => window.scrollY)).toBe(0)
})

test('a long story stops between its parts, and goes on from there', async ({ app }) => {
  const story = await app.startStory('de', 'B2')
  let finished = 0
  while (!(await app.view('part-break').isVisible())) {
    await app.skipWords(story.sentences[finished]?.tokens.length ?? 0)
    finished += 1
  }

  await app.action('next-part').click()

  await expect(app.view('sentence-position')).toHaveText(
    `${finished + 1} / ${story.sentences.length}`,
  )
  await expect(app.action('type-word')).toBeFocused()
})
