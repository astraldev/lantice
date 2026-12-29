import { devices } from '@playwright/test'

import { DEMO_PHRASES } from '#shared/data/demo-phrases'
import { expect, test } from '#tests/support/browser/behavior-test.ts'
import { listAllWords } from '#tests/support/browser/story-words.ts'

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
  await app.open('/settings')
  await app.action('type-name').fill('Ada')
  await app.action('save-details').click()
  await expect(app.action('save-details')).toBeDisabled()

  await app.action('delete-profile').click()
  await app.action('keep').click()
  await app.page.reload()

  await expect(app.action('type-name')).toHaveValue('Ada')
})

test('deleting the profile removes the name and the progress', async ({ app }) => {
  const story = await app.startStory('fr', 'A0')
  await app.typeWords(listAllWords(story).slice(0, 1))
  await app.open('/settings')
  await app.action('type-name').fill('Ada')
  await app.action('save-details').click()
  await expect(app.action('save-details')).toBeDisabled()

  await app.action('delete-profile').click()
  await app.action('confirm').click()
  await app.page.waitForURL('/')

  await app.open('/settings')
  await expect(app.action('type-name')).toHaveValue('')
  await app.open('/profile')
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
  await app.action('open-page', '/settings').first().click()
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
  await app.open('/settings')
  await app.action('type-name').fill('Ada')
  await app.action('save-details').click()
  await expect(app.action('save-details')).toBeDisabled()

  await app.action('reset-progress').click()
  await app.action('confirm').click()
  await expect(app.action('confirm')).toHaveCount(0)

  await app.open('/settings')
  await expect(app.action('type-name')).toHaveValue('Ada')
  await app.open('/profile')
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

test('offline stories say that they are not ready without the service worker', async ({
  app,
}) => {
  await app.open('/settings')
  await app.action('open-offline-stories').click()

  await expect(app.view('offline-not-ready')).toBeVisible()
})

test.describe('installing the app', () => {
  test('the Install button opens the prompt that the browser offered', async ({ app }) => {
    await app.open('/settings')
    await app.page.evaluate(() => {
      const offer = Object.assign(new Event('beforeinstallprompt'), {
        prompt: () => {
          document.documentElement.dataset.prompted = ''
        },
        userChoice: Promise.resolve({ outcome: 'dismissed' }),
      })
      window.dispatchEvent(offer)
    })
    await expect(app.view('install')).toHaveAttribute('data-state', 'ready')

    await app.action('install-app').click()

    await expect(app.page.locator('html')).toHaveAttribute('data-prompted')
    await expect(app.view('install')).toHaveAttribute('data-state', 'browser-menu')
  })

  test('without an offer, Chrome points to its own menu', async ({ app }) => {
    await app.open('/settings')

    await expect(app.view('install')).toHaveAttribute('data-state', 'browser-menu')
    await expect(app.action('install-app')).toHaveCount(0)
  })

  test.describe('on an iPhone', () => {
    const iphone = devices['iPhone 15'].userAgent
    test.use({ userAgent: iphone, hasTouch: true, isMobile: true })
    test.beforeEach(async ({ page }) => {
      // Only iPhones and iPads have it, and Chrome does not add it for their user agent.
      await page.addInitScript(() => {
        Object.defineProperty(Navigator.prototype, 'standalone', { value: false })
      })
    })

    test('Safari points to the Share menu', async ({ app }) => {
      await app.open('/settings')

      await expect(app.view('install')).toHaveAttribute('data-state', 'share-menu')
    })

    test.describe('in the browser of another app', () => {
      // Those browsers leave Safari out of their user agent.
      test.use({ userAgent: iphone.replace(/ Safari\/\S+$/, '') })

      test('asks to open the page in a browser', async ({ app }) => {
        await app.open('/settings')

        await expect(app.view('install')).toHaveAttribute('data-state', 'in-app-browser')
      })
    })
  })
})
