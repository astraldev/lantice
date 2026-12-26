import type { Locator } from '@playwright/test'

import type { CefrLevel, LanguageCode } from '#shared/types/corpus'
import type { App } from '#tests/support/browser/app.ts'
import { expect, test } from '#tests/support/browser/behavior-test.ts'
import { PHONE_WITH_KEYBOARD, SHORT_PHONE } from '#tests/support/browser/screens.ts'
import { listAllWords, listWords } from '#tests/support/browser/story-words.ts'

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
