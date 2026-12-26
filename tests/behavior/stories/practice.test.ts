import type { Locator } from '@playwright/test'

import type { CefrLevel, LanguageCode, Story } from '#shared/types/corpus'
import type { App } from '#tests/support/browser/app.ts'
import { expect, test } from '#tests/support/browser/behavior-test.ts'
import { listAllWords, listWords } from '#tests/support/browser/story-words.ts'

/** A narrow phone with its keyboard open. */
const PHONE_WITH_KEYBOARD = { width: 350, height: 410 }
/**
 * An iPhone 11 Pro with Safari's bars showing, the shortest phone screen without a keyboard.
 */
const SHORT_PHONE = { width: 375, height: 635 }

interface StoryLevel {
  language: LanguageCode
  level: CefrLevel
}

/** Open the story of a level whose first sentence has the most words. */
async function startLongestStory(app: App, place: StoryLevel) {
  const stories = await Promise.all(
    (await app.listStories(place.language, place.level)).map((item) => app.readStory(item)),
  )
  const lengths = stories.map((story) => listWords(story, 0).length)
  return app.startStory(place.language, place.level, lengths.indexOf(Math.max(...lengths)))
}

/** Whether a person can see the top of the element, with nothing drawn over it. */
function isTopShown(locator: Locator): Promise<boolean> {
  return locator.evaluate((element) => {
    const box = element.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + Math.min(box.height / 2, 16)
    return (
      y >= 0 && y <= window.innerHeight && element.contains(document.elementFromPoint(x, y))
    )
  })
}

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

test('tapping a story selects it, and tapping it again opens its settings', async ({
  app,
}) => {
  await app.pickLevel('A0')
  const second = (await app.listStories('fr', 'A0'))[1]
  await app.open('/practice')

  await app.action('pick-story', second?.id).click()
  await expect(app.view('story-preview')).toContainText(second?.title ?? '')
  await app.action('pick-story', second?.id).click()
  await expect(app.action('pick-first-story')).toHaveCount(1)
  await app.action('check-timer').click()
  await app.action('continue').click()

  await expect(app.view('timer')).toHaveCount(0)
  await expect(app.view('page-title')).toContainText(second?.title ?? '')
  await expect(app.action('type-word')).toBeFocused()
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

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: SHORT_PHONE })

  test('a story can be typed without a space between words', async ({ app }) => {
    const story = await app.startStory('fr', 'A0')

    for (const word of listAllWords(story)) {
      await app.type(word)
    }

    await expect(app.view('story-summary')).toBeVisible()
    expect(await app.readStat('accuracy')).toEqual([100])
  })

  test('a wrong letter shows while the keyboard is still composing the word', async ({
    app,
  }) => {
    const story = await app.startStory('fr', 'A0')
    const keyboard = await app.page.context().newCDPSession(app.page)
    const first = listWords(story, 0)[0]?.charAt(0) ?? ''

    for (const text of [first, `${first}#`]) {
      await keyboard.send('Input.imeSetComposition', {
        text,
        selectionStart: text.length,
        selectionEnd: text.length,
      })
    }

    await expect(app.view('wrong-letter')).toHaveText('#')
  })

  test('a keyboard suggestion replaces a mistyped word', async ({ app }) => {
    const story = await app.startStory('fr', 'A0')
    const keyboard = await app.page.context().newCDPSession(app.page)
    const [word = ''] = listWords(story, 0)
    const mistyped = `${word.charAt(0)}#`

    for (const text of [mistyped, `${mistyped}x`]) {
      await keyboard.send('Input.imeSetComposition', {
        text,
        selectionStart: text.length,
        selectionEnd: text.length,
      })
    }
    await keyboard.send('Input.insertText', { text: `${word} ` })

    await expect(app.words('completed')).toHaveText(word)
    await expect(app.view('wrong-letter')).toHaveCount(0)
  })

  test('a word that the keyboard is still composing moves on when it is finished', async ({
    app,
  }) => {
    const story = await app.startStory('fr', 'A0')
    const keyboard = await app.page.context().newCDPSession(app.page)

    const [word = ''] = listWords(story, 0)
    for (let length = 1; length <= word.length; length += 1) {
      await keyboard.send('Input.imeSetComposition', {
        text: word.slice(0, length),
        selectionStart: length,
        selectionEnd: length,
      })
    }

    await expect(app.words('completed')).toHaveText(word)
  })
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

test('the last story of a level leads to the choice of a new one', async ({ app }) => {
  const story = await app.startStory('fr', 'A0', -1)
  await app.skipWords(listAllWords(story).length)

  await app.action('pick-new-level').click()

  await expect(app.action('pick-language', 'fr')).toBeVisible()
})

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

test('the picked story is still open after reading it or leaving its settings', async ({
  app,
}) => {
  await app.pickLevel('A0')
  const third = (await app.listStories('fr', 'A0'))[2]
  await app.open('/practice')
  await app.action('pick-story', third?.id).click()

  await app.action('read-story').click()
  await app.action('back-to-stories').click()
  await expect(app.view('story-preview')).toContainText(third?.title ?? '')

  await app.action('open-story').click()
  await app.action('back').click()
  await expect(app.view('story-preview')).toContainText(third?.title ?? '')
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

test('the custom practice card on the stories page opens its settings', async ({ app }) => {
  await app.pickLevel('A0')
  await app.open('/practice')

  await app.action('open-custom-practice').click()

  await expect(app.action('pick-sentence-count').first()).toBeVisible()
})

test('on a phone, the page moves to the next story by itself', async ({ app }) => {
  await app.page.setViewportSize(PHONE_WITH_KEYBOARD)
  await app.pickLevel('A0')
  await app.open('/practice')

  await expect(app.action('open-story')).toBeInViewport({ ratio: 1 })
})

test('on a phone, a tapped story opens in the list and closes again', async ({ app }) => {
  await app.page.setViewportSize(SHORT_PHONE)
  await app.pickLevel('A0')
  const last = (await app.listStories('fr', 'A0')).at(-1)
  await app.open('/practice')

  await app.action('pick-story', last?.id).click()
  await expect(app.action('pick-story', last?.id)).toHaveAttribute('aria-expanded', 'true')
  await expect(app.view('story-preview')).toHaveCount(1)
  await expect(app.action('open-story')).toBeInViewport({ ratio: 1 })
  await expect(app.action('read-story')).toBeInViewport({ ratio: 1 })

  await app.action('pick-story', last?.id).click()
  await expect(app.view('story-preview')).toHaveCount(0)
})

test('a story that no longer exists says so and leads back', async ({ app }) => {
  for (const path of ['/practice/fr/a0', '/practice/read']) {
    await app.open(`${path}?story=gone`)

    await expect(app.view('story-error')).toBeVisible()
    await app.action('back-to-stories').click()

    await expect(app.view('story-preview')).toBeVisible()
  }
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

test('typing on a phone does not scroll the page to the word field', async ({ app }) => {
  await app.page.setViewportSize(PHONE_WITH_KEYBOARD)
  const story = await startLongestStory(app, { language: 'no', level: 'B2' })

  await app.type(listWords(story, 0)[0]?.slice(0, 2) ?? '')

  expect(await app.page.evaluate(() => window.scrollY)).toBe(0)
})

test('the story stays in view while typing a word far down a long sentence', async ({
  app,
}) => {
  await app.page.setViewportSize(PHONE_WITH_KEYBOARD)
  const story = await startLongestStory(app, { language: 'no', level: 'B2' })
  const words = listWords(story, 0)
  const last = words.at(-1)
  // Past the words shown around the active one, so the earlier words are folded away.
  expect(words.length).toBeGreaterThan(10)

  for (let index = 0; index < words.length - 1; index += 1) {
    // A tap does not scroll the page first, as Playwright's click does to centre its target.
    await app.action('skip-word').dispatchEvent('click')
  }
  await app.type(last?.charAt(0) ?? '')

  await expect.poll(() => isTopShown(app.view('read-sentence'))).toBe(true)
  await expect.poll(() => isTopShown(app.words('active'))).toBe(true)
})

test('a long sentence is folded only while it does not fit the screen', async ({ app }) => {
  const story = await startLongestStory(app, { language: 'no', level: 'B2' })
  const words = listWords(story, 0)
  await app.skipWords(words.length - 2)

  await expect(app.view('word')).toHaveCount(words.length)
  await expect(app.action('show-earlier')).toHaveCount(0)

  await app.page.setViewportSize(PHONE_WITH_KEYBOARD)
  await app.action('show-earlier').click()

  await expect(app.view('word')).toHaveCount(words.length)
})

test('the footer is out of the way while typing on a phone, and back after', async ({
  app,
}) => {
  await app.page.setViewportSize(SHORT_PHONE)
  const story = await app.startStory('fr', 'A0')

  await expect(app.view('site-footer')).toBeHidden()
  await app.skipWords(listAllWords(story).length)

  await expect(app.view('site-footer')).toBeVisible()
})

test('a finished story on a short phone is not drawn under the footer', async ({ app }) => {
  await app.page.setViewportSize(SHORT_PHONE)
  const story = await app.startStory('fr', 'A0')
  await app.skipWords(listAllWords(story).length)
  await expect(app.view('story-summary')).toBeVisible()

  const summaryBottom = await app
    .view('story-summary')
    .evaluate((element) => element.getBoundingClientRect().bottom)
  const footerTop = await app
    .view('site-footer')
    .evaluate((element) => element.getBoundingClientRect().top)
  expect(footerTop).toBeGreaterThanOrEqual(summaryBottom)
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

test('a finished English word opens the word whose meaning names it', async ({ app }) => {
  const [item] = await app.listStories('fr', 'A1')
  const story = item && (await app.readStory(item))
  const [english = ''] = story?.sentences[0]?.sourceText.match(/[\w']+/) ?? []
  const french = story?.sentences[0]?.tokens.at(-1)?.text ?? ''
  await app.page.route('**/api/dictionary/**', (route) => {
    const word = new URL(route.request().url()).searchParams.get('word') ?? ''
    const definition = word === french ? english : 'something else'
    return route.fulfill({
      json: [{ word, partOfSpeech: 'noun', definitions: [definition], sourceUrl: '' }],
    })
  })
  await app.open(`/practice/fr/a1?story=${item?.id}&to=en`)
  await expect(app.action('type-word')).toBeFocused()

  await app.typeWords([english])
  await app.words('completed').first().click()

  await expect(app.view('word-panel')).toHaveAttribute('data-value', french)
  await expect(app.view('reference')).toContainText(english)
})

test('a meaning that arrives after the story was left opens nothing', async ({ app }) => {
  const left = Promise.withResolvers<void>()
  await app.page.route('**/api/dictionary/**', async (route) => {
    await left.promise
    await route.fulfill({ json: [] })
  })
  const [item] = await app.listStories('fr', 'A1')
  const story = item && (await app.readStory(item))
  await app.open(`/practice/fr/a1?story=${item?.id}&to=en`)
  await app.typeWords([story?.sentences[0]?.sourceText.match(/[\w']+/)?.[0] ?? ''])
  await app.words('completed').first().click()

  await app.action('pause').click()
  await app.action('leave-paused-story').click()
  await expect(app.action('choose-direction')).toBeVisible()
  left.resolve()
  await app.page.waitForLoadState('networkidle')

  await expect(app.view('word-panel')).toHaveCount(0)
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

test('custom practice has the number of sentences that was picked, and can start another round', async ({
  app,
}) => {
  await app.pickLevel('A0')
  await app.action('pick-practice-kind', 'custom').click()
  await app.action('pick-sentence-count', '5').click()
  await app.action('continue').click()

  await expect(app.view('sentence-position')).toHaveText('1 / 5')
  while (!(await app.view('round-summary').isVisible())) {
    await app.page.keyboard.press('Tab')
  }
  await expect(app.view('stat', 'words-typed')).toBeVisible()

  await app.action('practice-more').click()
  await expect(app.view('sentence-position')).toHaveText('1 / 5')
  await expect(app.action('type-word')).toBeFocused()
})

test('custom practice that follows a story stays within one story, in order', async ({
  app,
}) => {
  const stories = await Promise.all(
    (await app.listStories('fr', 'A0')).map((item) => app.readStory(item)),
  )
  await app.pickLevel('A0')
  await app.action('pick-practice-kind', 'custom').click()
  await app.action('pick-sentence-count', '50').click()
  await app.action('pick-order', 'story').click()
  await expect(app.action('pick-sentence-count', '15')).toBeDisabled()
  await expect(app.action('pick-sentence-count', '10')).toHaveAttribute('aria-pressed', 'true')
  await app.action('continue').click()

  await expect(app.view('sentence-position')).toHaveText('1 / 10')

  await expect(app.view('read-sentence')).not.toHaveText('')
  const first = await app.view('read-sentence').textContent()
  const story = stories.find((item) => item.sentences[0]?.sourceText === first?.trim())
  expect(story).toBeDefined()
  await app.typeWords(story?.sentences[0]?.tokens.map((token) => token.text) ?? [])
  await expect(app.view('read-sentence')).toHaveText(story?.sentences[1]?.sourceText ?? '')
})
