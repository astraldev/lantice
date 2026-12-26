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

/**
 * Wait until the last story of the default level is on the device, since they are saved in
 * order.
 */
async function waitUntilSaved(app: App) {
  const stories = await app.listStories('fr', 'A1')
  const path = `/corpus/fr/a1/${stories.at(-1)?.id}.json`
  await expect
    .poll(() => app.page.evaluate(async (url) => Boolean(await caches.match(url)), path), {
      timeout: 60_000,
    })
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
  const [item] = await app.listStories('ru', 'B1')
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
  await app.open(`/practice/ru/b1?story=${item?.id}`)
  await expect(app.view('read-sentence')).toBeVisible()

  await context.setOffline(false)
  await app.open('/settings')
  await app.action('open-offline-stories').click()
  await button.click()
  await expect(button).toHaveAttribute('data-state', 'missing')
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
