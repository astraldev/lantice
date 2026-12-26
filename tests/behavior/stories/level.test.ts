import { expect, test } from '#tests/support/browser/behavior-test.ts'

test('changing the level from the stories page returns to the stories', async ({ app }) => {
  const [easiest] = await app.listStories('fr', 'A0')
  await app.open('/practice')

  await app.action('change-level').click()
  await expect(app.action('pick-level', 'A0')).toBeVisible()
  await expect(app.view('step-position')).toHaveCount(0)
  await app.action('pick-level', 'A0').click()

  await expect(app.action('pick-story', easiest?.id)).toBeVisible()
})

test('continuing with the same level returns to the story that was picked', async ({
  app,
}) => {
  const [, second] = await app.listStories('fr', 'A1')
  await app.open('/practice')
  await app.action('pick-story', second?.id).click()
  await expect(app.view('story-preview')).toContainText(second?.title ?? '')

  await app.action('change-level').click()
  await app.action('continue').click()

  await expect(app.view('story-preview')).toContainText(second?.title ?? '')
})

test('going back after a level was picked does not ask for the level again', async ({
  app,
}) => {
  const [first] = await app.listStories('es', 'A2')
  await app.open('/languages')
  await app.action('pick-language', 'es').click()
  await app.action('pick-level', 'A2').click()
  await expect(app.action('pick-story', first?.id)).toBeVisible()

  await app.page.goBack()

  await expect(app.action('pick-language', 'es')).toBeVisible()
})

test('going back after changing the level leaves the stories page', async ({ app }) => {
  const [first] = await app.listStories('fr', 'A0')
  await app.open('/languages')
  await app.action('open-page', '/practice').click()
  await app.action('change-level').click()
  await app.action('pick-level', 'A0').click()
  await expect(app.action('pick-story', first?.id)).toBeVisible()

  await app.page.goBack()

  await expect(app.action('pick-language', 'es')).toBeVisible()
})
