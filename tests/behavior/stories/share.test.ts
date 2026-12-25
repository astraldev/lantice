import { readFile } from 'node:fs/promises'

import type { Download } from '@playwright/test'

import { expect, test } from '#tests/support/browser/behavior-test.ts'
import { listAllWords } from '#tests/support/browser/story-words.ts'

/** Width and height, which a PNG states at a fixed place near its start. */
async function readImageSize(download: Download) {
  const image = await readFile(await download.path())
  return [image.readUInt32BE(16), image.readUInt32BE(20)]
}

test('a finished story can be saved as a picture', async ({ app }) => {
  const story = await app.startStory('fr', 'A0')
  await app.typeWords(listAllWords(story))

  await app.action('open-share').click()
  await expect(app.view('share-picture')).toContainText(story.title)
  const downloading = app.page.waitForEvent('download')
  await app.action('save-picture').click()

  expect(await readImageSize(await downloading)).toEqual([1080, 1350])
})

test('the picture is saved in the theme that was picked', async ({ app }) => {
  const story = await app.startStory('fr', 'A0')
  await app.typeWords(listAllWords(story))
  await app.action('open-share').click()
  const before = app.page.waitForEvent('download')
  await app.action('save-picture').click()
  const firstImage = await readFile(await (await before).path())

  await app.action('pick-theme', 'yellow').press('Space')
  const after = app.page.waitForEvent('download')
  await app.action('save-picture').click()

  expect(await readFile(await (await after).path())).not.toEqual(firstImage)
})

test('every theme keeps its colors on a light and on a dark page', async ({ app }) => {
  const story = await app.startStory('fr', 'A0')
  await app.typeWords(listAllWords(story))
  await app.action('open-share').click()
  const card = app.view('share-picture').locator('[style*="color-scheme"]')
  const readColors = () =>
    card.evaluate((element) => {
      const style = getComputedStyle(element)
      const roles = ['--share-accent', '--art-ink', '--art-skin', '--art-accent']
      return [
        style.color,
        style.backgroundColor,
        ...roles.map((role) => style.getPropertyValue(role)),
      ]
    })

  for (const theme of await app.action('pick-theme').all()) {
    await theme.press('Space')
    await app.page.emulateMedia({ colorScheme: 'light' })
    const onLightPage = await readColors()
    await app.page.emulateMedia({ colorScheme: 'dark' })

    expect(await readColors()).toEqual(onLightPage)
  }
})

test('the profile shares overall progress once a story is finished', async ({ app }) => {
  await app.open('/profile')
  await expect(app.action('continue-practice')).toBeVisible()
  await expect(app.action('open-share')).toHaveCount(0)
  const story = await app.startStory('fr', 'A0')
  await app.typeWords(listAllWords(story))
  await expect(app.view('story-summary')).toBeVisible()

  await app.open('/profile')
  await app.action('open-share').click()

  await expect(app.view('share-picture')).toContainText('French')
  await expect(app.view('share-picture')).not.toContainText(story.title)
  await expect(app.action('save-picture')).toBeEnabled()
})
