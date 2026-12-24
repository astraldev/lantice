import { listAllWords } from '../support/app'
import type { App } from '../support/app'
import { expect, test } from '../support/behavior-test'

const STORIES_IN_A_ROW = 6

test.use({ serviceWorkers: 'allow' })

test.beforeEach(async ({ request }) => {
  const worker = await request.get('/service-worker.js')
  const isBuilt = worker.headers()['content-type']?.includes('javascript') ?? false
  test.skip(!isBuilt, 'Only a build works offline')
})

/** Wait until the last story of the default level is on the device, since they are saved in order. */
async function waitUntilSaved(app: App) {
  const stories = await app.listStories('fr', 'A1')
  const path = `/corpus/fr/a1/${stories.at(-1)?.id}.json`
  await expect
    .poll(() => app.page.evaluate(async (url) => Boolean(await caches.match(url)), path))
    .toBe(true)
  return stories
}

test('stories that were never opened can be finished in a row without a connection', async ({
  app,
  context,
}) => {
  test.slow()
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

  await app.open('/profile')
  await expect.poll(() => app.readStat('stories-finished')).toEqual([STORIES_IN_A_ROW])
  await context.setOffline(false)
  await app.open('/profile')
  await expect.poll(() => app.readStat('stories-finished')).toEqual([STORIES_IN_A_ROW])
})

test('every page opens without a connection and says so', async ({ app, context }) => {
  await app.open('/')
  await waitUntilSaved(app)
  await expect(app.view('offline')).toHaveCount(0)
  await context.setOffline(true)
  await expect(app.view('offline')).toBeVisible()

  for (const path of ['/', '/practice', '/languages', '/dictionary', '/profile', '/terms']) {
    await app.open(path)
    await expect(app.page.locator('h1').first(), path).toBeVisible()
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
