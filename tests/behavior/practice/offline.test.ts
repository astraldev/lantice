import type { App } from '#tests/support/browser/app.ts'
import { expect, test } from '#tests/support/browser/behavior-test.ts'
import { listAllWords } from '#tests/support/browser/story-words.ts'

const STORIES_IN_A_ROW = 6

test.use({ serviceWorkers: 'allow' })

test.beforeEach(async ({ request }) => {
  // The browser first saves the whole app.
  test.slow()
  const worker = await request.get('/service-worker.js')
  const isBuilt = worker.headers()['content-type']?.includes('javascript') ?? false
  test.skip(!isBuilt, 'Only a build works offline')
})

/** Wait until every story of the default level is on the device. */
async function waitUntilSaved(app: App) {
  const stories = await app.listStories('fr', 'A1')
  const paths = stories.map((story) => `/corpus/fr/a1/${story.id}.json`)
  await expect
    .poll(
      () =>
        app.page.evaluate(async (urls) => {
          const answers = await Promise.all(urls.map((url) => caches.match(url)))
          return answers.every(Boolean)
        }, paths),
      { timeout: 60_000 },
    )
    .toBe(true)
  return stories
}

test('stories that were never opened can be finished in a row without a connection', async ({
  app,
  context,
}) => {
  await app.open('/')
  const items = (await waitUntilSaved(app)).slice(0, STORIES_IN_A_ROW)
  const stories = await Promise.all(items.map((item) => app.readStory(item)))
  await context.setOffline(true)
  await app.open(`/practice/fr/a1?story=${stories[0]?.id}`)

  for (const [index, story] of stories.entries()) {
    await expect(app.view('read-sentence')).toHaveText(story.sentences[0]?.sourceText ?? '')
    await expect(app.action('type-word')).toBeFocused()
    await app.typeWords(listAllWords(story))
    await expect(app.view('story-summary')).toBeVisible()
    expect(await app.readStat('words-typed')).toEqual([story.wordCount])
    if (index < stories.length - 1) {
      await app.action('next-story').click()
    }
  }

  await context.setOffline(false)
  await app.open('/profile')
  await expect.poll(() => app.readStat('stories-finished')).toEqual([STORIES_IN_A_ROW])
})

test('a language saved in settings opens offline, and its saved stories can be removed', async ({
  app,
  context,
}) => {
  const stories = await app.listStories('ru', 'B1')
  const button = app.action('save-language', 'ru')
  await app.open('/settings')
  await app.action('open-offline-stories').click()
  await expect(button).toHaveAttribute('data-state', 'missing')

  await button.click()
  // The download goes on after the dialog closes.
  await app.action('close-dialog').click()
  await app.action('open-offline-stories').click()
  await expect(button).toHaveAttribute('data-state', 'saved', { timeout: 60_000 })

  await context.setOffline(true)
  await expect(button).toBeDisabled()
  // Moves by links, because a page opened by its address brings its own data.
  await app.action('close-dialog').click()
  await app.action('open-page', '/languages').first().click()
  await app.action('pick-language', 'ru').click()
  await expect(app.view('level-story-count', 'B1')).toHaveAttribute(
    'data-amount',
    String(stories.length),
  )
  await app.action('pick-level', 'B1').click()
  await app.action('read-story').click()
  await expect(app.view('story-text')).toBeVisible()
  await app.action('open-page', '/dictionary').click()
  await expect(app.action('pick-word').first()).toBeVisible()
  await app.action('open-page', '/practice').click()
  await app.action('open-custom-practice').click()
  await app.action('continue').click()
  await expect(app.view('read-sentence')).toBeVisible()

  await context.setOffline(false)
  await app.open('/settings')
  await app.action('open-offline-stories').click()
  await button.click()
  await expect(button).toHaveAttribute('data-state', 'missing')
})

test('removing the language a person practices keeps the level they are on', async ({
  app,
  context,
}) => {
  const button = app.action('save-language', 'fr')
  await app.open('/settings')
  const [story] = await waitUntilSaved(app)
  await app.action('open-offline-stories').click()
  await button.click()
  await expect(button).toHaveAttribute('data-state', 'saved', { timeout: 60_000 })

  await button.click()
  await expect(button).toHaveAttribute('data-state', 'missing')

  await context.setOffline(true)
  await app.open(`/practice/fr/a1?story=${story?.id}`)
  await expect(app.view('read-sentence')).toBeVisible()
})

test('every page opens without a connection and says so', async ({ app, context }) => {
  await app.open('/')
  await waitUntilSaved(app)
  await expect(app.view('offline')).toHaveCount(0)
  await context.setOffline(true)
  await expect(app.view('offline')).toBeVisible()

  for (const path of ['/', '/practice', '/languages', '/dictionary', '/profile', '/terms']) {
    await app.open(path)
    await expect(app.view('page-title').first(), path).toBeVisible()
    await expect(app.view('offline'), path).toBeVisible()
  }

  await context.setOffline(false)
  await expect(app.view('offline')).toHaveCount(0)
})

test('the browser can install the app', async ({ app, request }) => {
  await app.open('/')
  const href = await app.page.locator('link[rel="manifest"]').getAttribute('href')
  const manifest = await (await request.get(href ?? '')).json()

  expect(manifest).toMatchObject({ name: 'Lantice', display: 'standalone' })
  for (const icon of manifest.icons) {
    expect((await request.get(icon.src)).headers()['content-type']).toBe('image/png')
  }
})

test('a new version waits for a reload, and never shows during a story', async ({ app }) => {
  const story = await app.startStory('fr', 'A1')
  await waitUntilSaved(app)
  await app.page.evaluate(async () => {
    const registration = await navigator.serviceWorker.register('/service-worker.js?next')
    const isWaiting = () => registration.waiting?.scriptURL.endsWith('?next')
    while (!isWaiting()) {
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
  })
  await expect(app.view('update-toast')).toHaveCount(0)

  await app.typeWords(listAllWords(story))
  await expect(app.view('story-summary')).toBeVisible()
  await expect(app.view('update-toast')).toBeVisible()

  const reloaded = app.page.waitForEvent('load')
  await app.action('reload-app').click()
  await reloaded
})

test('offline stories work after a forced reload', async ({ app, context }) => {
  await app.open('/settings')
  await waitUntilSaved(app)
  const browser = await context.newCDPSession(app.page)
  const reloaded = app.page.waitForEvent('load')
  await browser.send('Page.reload', { ignoreCache: true })
  await reloaded
  await app.waitUntilReady()

  await app.action('open-offline-stories').click()

  await expect(app.action('save-language', 'fr')).toBeVisible()
})

test('offline stories offer the new version when an older service worker runs', async ({
  app,
  context,
}) => {
  // Stands in for a release from before offline stories: it runs the page and knows no requests.
  const olderWorker = `
    self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))
  `
  await context.route('**/service-worker.js', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: olderWorker }),
  )
  await app.open('/settings')
  await app.page.waitForFunction(() => navigator.serviceWorker.controller !== null)
  await context.unroute('**/service-worker.js')
  await app.open('/settings')
  await app.action('open-offline-stories').click()

  const reload = app.view('offline-not-ready').locator('[data-action="reload-app"]')
  await expect(reload).toBeVisible({ timeout: 60_000 })
  const reloaded = app.page.waitForEvent('load')
  await reload.click()
  await reloaded
  await app.waitUntilReady()

  await app.action('open-offline-stories').click()
  await expect(app.action('save-language', 'fr')).toBeVisible()
})

test('settings offer to install the app when the browser can', async ({ app }) => {
  await app.open('/settings')
  await expect(app.view('install')).toHaveCount(0)
  await app.page.evaluate(() => {
    const event = Object.assign(new Event('beforeinstallprompt'), {
      prompt: () => document.body.setAttribute('data-prompted', ''),
      userChoice: Promise.resolve({ outcome: 'accepted', platform: 'web' }),
    })
    window.dispatchEvent(event)
  })

  await app.action('install-app').click()

  await expect(app.page.locator('body[data-prompted]')).toHaveCount(1)
  await expect(app.view('install')).toHaveCount(0)
})
