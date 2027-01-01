import { DEMO_PHRASES } from '#shared/data/demo-phrases'
import type { App } from '#tests/support/browser/app.ts'
import { expect, test } from '#tests/support/browser/behavior-test.ts'
import { listAllWords, listWords } from '#tests/support/browser/story-words.ts'

test('hiding word lengths removes them from stories', async ({ app }) => {
  await app.startStory('fr', 'A0')
  await expect(app.view('word-length').first()).toBeVisible()

  await app.open('/settings')
  await app.action('switch-word-lengths').click()
  await expect(app.action('switch-word-lengths')).toHaveAttribute('data-state', 'unchecked')
  await app.startStory('fr', 'A0')

  await expect(app.view('word-length')).toHaveCount(0)
})

test('exact accents refuse a plain letter and offer the accented ones', async ({ app }) => {
  await app.open('/settings')
  await app.action('switch-exact-accents').click()
  await expect(app.action('switch-exact-accents')).toHaveAttribute('data-state', 'checked')
  const story = await app.startStory('fr', 'A0')
  const words = listAllWords(story)
  const position = words.findIndex((word) => word.includes('é'))
  const [before = '', after = ''] = words[position]?.split('é') ?? []
  await app.typeWords(words.slice(0, position))

  await app.type(`${before}e`)
  await expect(app.words('active')).not.toContainText(`${before}é`)
  await app.action('insert-accent', 'é').click()
  await app.type(after)

  await expect(app.words('active')).toContainText(words[position] ?? '')
})

test('keeping the profile leaves everything as it was', async ({ app }) => {
  await app.open('/profile')
  await app.action('type-name').fill('Ada')
  await app.action('save-details').click()
  await expect(app.action('save-details')).toHaveCount(0)

  await app.action('delete-profile').click()
  await app.action('keep').click()
  await app.page.reload()

  await expect(app.action('type-name')).toHaveValue('Ada')
})

test('deleting the profile removes the name and the progress', async ({ app }) => {
  const story = await app.startStory('fr', 'A0')
  await app.typeWords(listAllWords(story).slice(0, 1))
  await app.open('/profile')
  await app.action('type-name').fill('Ada')
  await app.action('save-details').click()
  await expect(app.action('save-details')).toHaveCount(0)

  await app.action('delete-profile').click()
  await app.action('confirm').click()
  await app.page.waitForURL('/')

  await app.open('/profile')
  await expect(app.action('type-name')).toHaveValue('')
  await expect(app.view('stat', 'stories-finished')).toBeVisible()
  await expect(app.action('open-recent-story')).toHaveCount(0)
})

test('progress that could not be saved is gone with the profile', async ({ app }) => {
  const story = await app.startStory('fr', 'A0')
  const words = listAllWords(story)
  const readUnsaved = () =>
    app.page.evaluate(() => localStorage.getItem('unsaved-progress') ?? '{}')
  await app.typeWords(words.slice(0, 1))
  await expect.poll(readUnsaved).toBe('{}')
  await app.page.evaluate(() => {
    IDBObjectStore.prototype.put = () => {
      throw new DOMException('The disk is full', 'QuotaExceededError')
    }
  })
  await app.typeWords(words.slice(1, 2))
  await expect.poll(readUnsaved).not.toBe('{}')

  // Moves by links, because a reload would save the progress.
  await app.action('leave-story').click()
  await app.action('open-page', '/profile').first().click()
  await app.action('delete-profile').click()
  await app.action('confirm').click()
  await app.page.waitForURL('/')
  // The next page would save what is left here to a new profile.
  await expect.poll(readUnsaved).toBe('{}')

  await app.open('/profile')
  await expect(app.view('stat', 'stories-finished')).toBeVisible()
  await expect(app.action('open-recent-story')).toHaveCount(0)
})

test('resetting the progress keeps the name', async ({ app }) => {
  const story = await app.startStory('fr', 'A0')
  await app.typeWords(listAllWords(story).slice(0, 1))
  await app.open('/profile')
  await app.action('type-name').fill('Ada')
  await app.action('save-details').click()
  await expect(app.action('save-details')).toHaveCount(0)

  await app.open('/settings')
  await app.action('reset-progress').click()
  await app.action('confirm').click()
  await expect(app.action('confirm')).toHaveCount(0)

  await app.open('/profile')
  await expect(app.action('type-name')).toHaveValue('Ada')
  await expect(app.view('stat', 'stories-finished')).toBeVisible()
  await expect(app.action('open-recent-story')).toHaveCount(0)
})

test('turning effects off stops the confetti, also after a reload', async ({ app }) => {
  const [first, second, third] = DEMO_PHRASES
  const confetti = app.page.locator('body > canvas')
  await app.open('/')
  await app.action('choose-language').selectOption('es')
  await app.type(first?.translations.es ?? '')
  await expect(confetti).toBeVisible()

  await app.open('/settings')
  await app.action('switch-effects').click()
  await app.open('/')
  const wasThrown = confetti.waitFor({ state: 'attached', timeout: 3000 }).then(
    () => true,
    () => false,
  )
  await app.type(second?.translations.es ?? '')
  await expect(app.view('demo-phrase')).toContainText(third?.sourceText ?? '')

  expect(await wasThrown).toBe(false)
  await expect(app.page.locator('html')).toHaveClass(/no-effects/)
})

test('the theme stays the way it was switched', async ({ app }) => {
  await app.page.emulateMedia({ colorScheme: 'light' })
  await app.open('/')

  await app.action('switch-theme').click()
  await expect(app.page.locator('html')).toHaveClass(/dark/)
  await expect
    .poll(() => app.page.evaluate(() => localStorage.getItem('nuxt-color-mode')))
    .toBe('dark')
  await app.page.reload()

  await expect(app.page.locator('html')).toHaveClass(/dark/)
})

test('turning the timer off takes the clock out of stories', async ({ app }) => {
  await app.startStory('fr', 'A0')
  await expect(app.view('timer')).toBeVisible()

  await app.open('/settings')
  await app.action('switch-timer').click()
  await expect(app.action('switch-timer')).toHaveAttribute('data-state', 'unchecked')
  await app.startStory('fr', 'A0')

  await expect(app.view('timer')).toHaveCount(0)
})

/** Counts on the page what the browser plays. The app has no other sound. */
async function countSounds(app: App) {
  await app.page.addInitScript(() => {
    const { start } = AudioBufferSourceNode.prototype
    AudioBufferSourceNode.prototype.start = function (...args) {
      const { dataset } = document.documentElement
      dataset.playedSounds = String(Number(dataset.playedSounds ?? 0) + 1)
      start.apply(this, args)
    }
  })
  return app.page.locator('html')
}

test('a typed sentence ends with a sound, and none plays once the sound is off', async ({
  app,
}) => {
  const page = await countSounds(app)
  const loaded = app.page.waitForResponse('**/sounds/*.mp3')
  const story = await app.startStory('fr', 'A0')
  await loaded

  await app.typeWords(listWords(story, 0))
  await expect(page).toHaveAttribute('data-played-sounds', '1')
  await app.skipWords(listWords(story, 1).length)
  await app.typeWords(listWords(story, 2))
  await expect(page).toHaveAttribute('data-played-sounds', '2')

  await app.open('/settings')
  await app.action('pick-sound').selectOption('off')
  const quietStory = await app.startStory('fr', 'A0', 1)
  await app.typeWords(listWords(quietStory, 0))
  await expect(app.view('sentence-position')).toContainText('2 /')
  await expect(page).not.toHaveAttribute('data-played-sounds')
})

test('a sound plays when it is picked, and stays picked', async ({ app }) => {
  const page = await countSounds(app)
  await app.open('/settings')
  const loaded = app.page.waitForResponse('**/sounds/marimba.mp3')

  await app.action('pick-sound').selectOption('marimba')
  await loaded
  await expect(page).toHaveAttribute('data-played-sounds', '1')

  await app.page.reload()
  await app.waitUntilReady()
  await expect(app.action('pick-sound')).toHaveValue('marimba')
})

test('the picked color stays, and is there before the app starts', async ({ app }) => {
  const page = app.page.locator('html')
  await app.open('/settings')
  await expect(app.action('pick-accent', 'red')).toHaveAttribute('data-state', 'checked')

  await app.action('pick-accent', 'blue').click()
  await expect(page).toHaveAttribute('data-accent', 'blue')

  // Without the app's own scripts, only the one in the page can set the color.
  await app.page.route('**/_nuxt/**', (route) => route.abort())
  await app.page.goto('/practice', { waitUntil: 'commit' })
  await expect(page).toHaveAttribute('data-accent', 'blue')
})

test.describe('the Install button', () => {
  test('opens the window of the browser each time', async ({ app }) => {
    await app.page.addInitScript(() => {
      // Someone closes the window without installing.
      navigator.install = () => {
        const { dataset } = document.documentElement
        dataset.installs = String(Number(dataset.installs ?? 0) + 1)
        return Promise.reject(new DOMException('Cancelled', 'AbortError'))
      }
    })
    await app.open('/settings')

    await app.action('install-app').click()
    await app.action('install-app').click()

    await expect(app.page.locator('html')).toHaveAttribute('data-installs', '2')
    await expect(app.view('install-steps')).toHaveCount(0)
  })

  test('takes the offer of an older browser, then shows the steps', async ({ app }) => {
    await app.page.addInitScript(() => {
      navigator.install = undefined
    })
    await app.open('/settings')
    await app.page.evaluate(() => {
      const offer = Object.assign(new Event('beforeinstallprompt'), {
        prompt: () => document.body.setAttribute('data-prompted', ''),
        userChoice: Promise.resolve({ outcome: 'dismissed', platform: 'web' }),
      })
      window.dispatchEvent(offer)
    })

    await app.action('install-app').click()
    await expect(app.page.locator('body[data-prompted]')).toHaveCount(1)
    await expect(app.view('install-steps')).toHaveCount(0)

    await app.action('install-app').click()
    await expect(app.view('install-steps')).toBeVisible()
  })
})

test('offline stories say that they are not ready without the service worker', async ({
  app,
}) => {
  await app.open('/settings')
  await app.action('open-offline-stories').click()

  await expect(app.view('offline-not-ready')).toBeVisible()
})
