import { expect, test } from '#tests/support/browser/behavior-test.ts'
import { PHONE_WITH_KEYBOARD, SHORT_PHONE } from '#tests/support/browser/screens.ts'

test('tapping a story selects it, and tapping it again opens its settings', async ({
  app,
}) => {
  await app.pickLevel('A0')
  const second = (await app.listStories('fr', 'A0'))[1]
  await app.open('/practice')

  await app.action('pick-story', second?.id).click()
  await expect(app.view('story-preview')).toContainText(second?.title ?? '')
  await app.action('pick-story', second?.id).click()
  await expect(app.view('setup-story')).toHaveCount(1)
  await app.action('check-timer').click()
  await app.action('continue').click()

  await expect(app.view('timer')).toHaveCount(0)
  await expect(app.view('page-title')).toContainText(second?.title ?? '')
  await expect(app.action('type-word')).toBeFocused()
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
  for (const path of ['/practice/fr/a0', '/practice/read', '/practice/setup']) {
    await app.open(`${path}?story=gone`)

    await expect(app.view('story-error')).toBeVisible()
    await app.action('back-to-stories').click()

    await expect(app.view('story-preview')).toBeVisible()
  }
})
