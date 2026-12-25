import type { Locator } from '@playwright/test'
import type { CefrLevel, LanguageCode } from '~~/shared/types/corpus'

import { listAllWords, listWords } from '../support/app'
import type { App } from '../support/app'
import { expect, test } from '../support/behavior-test'

/** A narrow phone with its keyboard open. */
const PHONE_WITH_KEYBOARD = { width: 350, height: 410 }
/** An iPhone 11 Pro with Safari's bars showing, the shortest phone screen without a keyboard. */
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
  await app.typeWords([...listWords(story, 0), listWords(story, 1)[0] ?? ''])
  await expect(app.words('completed')).toHaveCount(1)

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
  await app.action('pick-story', story.id).click()
  await app.action('open-story').click()

  await expect(app.view('sentence-position')).toContainText('1 /')
  await expect(app.view('read-sentence')).toHaveText(story.sentences[0]?.targetText ?? '')
  await expect(app.action('type-word')).toBeFocused()
  await app.typeWords((story.sentences[0]?.sourceText ?? '').match(/[\p{L}']+/gu) ?? [])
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
  const story = await app.startStory('fr', 'A0')
  await app.typeWords([...listWords(story, 0), listWords(story, 1)[0] ?? ''])
  await expect(app.words('completed')).toHaveCount(1)

  await app.action('type-word').press('Escape')
  await app.action('start-over').click()

  await expect(app.view('sentence-position')).toContainText('1 /')
  await expect(app.words('completed')).toHaveCount(0)
  await expect(app.action('type-word')).toBeEnabled()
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

test('a story that no longer exists says so and leads back', async ({ app }) => {
  await app.open('/practice/fr/a0?story=gone')

  await expect(app.view('story-error')).toBeVisible()
  await app.action('back-to-stories').click()

  await expect(app.view('story-preview')).toBeVisible()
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
  await expect(app.view('part-position')).toHaveText(/^Part 1 of \d+$/)
  const position = (await app.view('sentence-position').textContent()) ?? ''
  const sentenceCount = Number(position.split('/')[1])
  const firstPart = story.sentences.slice(0, sentenceCount)

  await app.skipWords(firstPart.reduce((sum, item) => sum + item.tokens.length, 0))
  await expect(app.view('part-break')).toBeVisible()
  await app.action('next-part').click()

  await expect(app.view('part-position')).toHaveText(/^Part 2 of \d+$/)
  await expect(app.action('type-word')).toBeFocused()
})

test('a beginner story lists the words no finished story used', async ({ app }) => {
  await app.pickLevel('A1')
  await app.open('/practice')

  await expect(app.view('new-words')).toBeVisible()
  await expect(app.action('open-new-word').first()).toBeVisible()
})

test('a finished English word opens the French word it stands for', async ({ app }) => {
  // The meanings come from an outside service. Only cœur means heart here.
  await app.page.route('**/api/dictionary/**', (route) => {
    const word = new URL(route.request().url()).searchParams.get('word') ?? ''
    const definition = word === 'cœur' ? 'heart' : `meaning of ${word}`
    return route.fulfill({
      json: [{ word, partOfSpeech: 'noun', definitions: [definition], sourceUrl: '' }],
    })
  })
  await app.open('/practice/fr/a1?story=fr-gasp-0030-feelings&to=en')
  await expect(app.action('type-word')).toBeFocused()

  await app.typeWords(['My', 'heart'])
  await app.words('completed').nth(1).click()

  await expect(app.page.getByRole('dialog')).toContainText('cœur')
  await expect(app.view('reference')).toContainText('heart')
})
