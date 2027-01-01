import type { Browser } from '@playwright/test'

import { App } from '#tests/support/browser/app.ts'
import { expect, test } from '#tests/support/browser/behavior-test.ts'
import { listWords } from '#tests/support/browser/story-words.ts'

/** Peers can take a few seconds to find each other. */
const CONNECT = { timeout: 30_000 }

/** A browser with its own storage, like a second device. */
async function createDevice(browser: Browser) {
  const context = await browser.newContext()
  return new App(await context.newPage())
}

/** Go to a page by its link, which keeps the connection to the other device. */
async function visit(app: App, path: '/profile' | '/settings') {
  await app.action('open-page', path).first().click()
}

/** Save the name on the profile, and return to the settings. */
async function saveName(app: App, name: string) {
  await visit(app, '/profile')
  await app.action('type-name').fill(name)
  await app.action('save-details').click()
  await expect(app.action('save-details')).toHaveCount(0)
  await visit(app, '/settings')
}

/** Type the code of one device into the other. */
async function enterCode(sender: App, receiver: App) {
  await sender.action('open-sync').click()
  await sender.action('send-progress').click()
  const code = (await sender.view('pairing-code').textContent()) ?? ''
  await receiver.action('open-sync').click()
  await receiver.action('receive-progress').click()
  await receiver.action('type-pairing-code').fill(code.trim())
  await receiver.action('connect').click()
}

/** Connect two devices with the code, the way a person does. */
async function pair(sender: App, receiver: App) {
  await enterCode(sender, receiver)
  await sender.action('confirm-send').click(CONNECT)
  await sender.action('finish-sync').click(CONNECT)
  await receiver.action('finish-sync').click(CONNECT)
}

async function restore(app: App, file: string) {
  await app.action('open-sync').click()
  await app.action('receive-progress').click()
  const chooser = app.page.waitForEvent('filechooser')
  await app.action('restore-backup').click()
  await (await chooser).setFiles(file)
}

test.describe('two devices of one person', () => {
  test.setTimeout(120_000)

  test('copy progress once, then keep each other up to date without being asked', async ({
    app: laptop,
    browser,
  }) => {
    const phone = await createDevice(browser)
    await laptop.open('/settings')
    await phone.open('/settings')
    await saveName(laptop, 'Ada')

    await pair(laptop, phone)
    await visit(phone, '/profile')
    await expect(phone.action('type-name')).toHaveValue('Ada')
    await expect(laptop.view('sync-status')).toHaveAttribute('data-connected', 'true', CONNECT)

    await expect(laptop.view('sync-badge')).toBeVisible()

    await saveName(phone, 'Ada Lovelace')
    await visit(laptop, '/profile')
    await expect(laptop.action('type-name')).toHaveValue('Ada Lovelace', CONNECT)
  })

  test('catch up on what happened while one of them was closed', async ({
    app: laptop,
    browser,
  }) => {
    const phone = await createDevice(browser)
    await laptop.open('/settings')
    await phone.open('/settings')
    await pair(laptop, phone)
    await laptop.page.goto('about:blank')

    const story = await phone.startStory('fr', 'A0')
    await phone.typeWords(listWords(story, 0))
    await expect(phone.view('sentence-position')).toContainText('2 /')
    await laptop.open('/profile')

    await expect(laptop.action('open-recent-story')).toHaveCount(1, CONNECT)
  })

  test('stop once syncing is turned off', async ({ app: laptop, browser }) => {
    const phone = await createDevice(browser)
    await laptop.open('/settings')
    await phone.open('/settings')
    await saveName(laptop, 'Ada')
    await pair(laptop, phone)
    await expect(laptop.view('sync-status')).toHaveAttribute('data-connected', 'true', CONNECT)

    await phone.action('stop-syncing').click()
    await expect(phone.view('sync-status')).toHaveCount(0)
    await expect(laptop.view('sync-status')).not.toHaveAttribute(
      'data-connected',
      'true',
      CONNECT,
    )
    await saveName(laptop, 'Grace')

    await laptop.page.waitForTimeout(2000)
    await visit(phone, '/profile')
    await expect(phone.action('type-name')).toHaveValue('Ada')
  })

  test('share nothing when the request is refused', async ({ app: laptop, browser }) => {
    const phone = await createDevice(browser)
    await laptop.open('/settings')
    await phone.open('/settings')
    await saveName(laptop, 'Ada')
    await enterCode(laptop, phone)

    await laptop.action('refuse-send').click(CONNECT)

    await expect(phone.action('retry-sync')).toBeVisible(CONNECT)
    await expect(phone.view('sync-status')).toHaveCount(0)
    await phone.open('/profile')
    await expect(phone.action('type-name')).toHaveValue('')
  })
})

test('a backup file brings a profile to a browser that was never connected', async ({
  app: laptop,
  browser,
}, testInfo) => {
  const phone = await createDevice(browser)
  const file = testInfo.outputPath('backup.json')
  await laptop.open('/settings')
  await saveName(laptop, 'Ada')
  await laptop.action('open-sync').click()
  await laptop.action('send-progress').click()
  const download = laptop.page.waitForEvent('download')
  await laptop.action('save-backup').click()
  await (await download).saveAs(file)

  await phone.open('/settings')
  await restore(phone, file)
  await phone.action('finish-sync').click()

  await expect(phone.view('sync-status')).toHaveCount(0)
  await visit(phone, '/profile')
  await expect(phone.action('type-name')).toHaveValue('Ada')
})

test('a file that is not a backup is refused', async ({ app }) => {
  await app.open('/settings')

  await restore(app, 'package.json')

  await expect(app.action('retry-sync')).toBeVisible()
})

test('opening the link of a scanned code connects without typing it', async ({
  app: laptop,
  browser,
}) => {
  const phone = await createDevice(browser)
  await laptop.open('/settings')
  await laptop.action('open-sync').click()
  await laptop.action('send-progress').click()
  const code = (await laptop.view('pairing-code').textContent()) ?? ''

  await phone.open(`/settings#sync=${code.replace(/\s/g, '')}`)

  await laptop.action('confirm-send').click(CONNECT)
  await expect(phone.action('finish-sync')).toBeVisible(CONNECT)
})
