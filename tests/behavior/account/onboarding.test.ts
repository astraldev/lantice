import { expect, test } from '#tests/support/browser/behavior-test.ts'

test('a new person gets from the home page into a story in the language they picked', async ({
  app,
}) => {
  const [, second] = await app.listStories('es', 'A0')

  await app.open('/')
  await app.action('get-started').click()
  await app.action('skip-details').click()
  await app.action('pick-language', 'es').click()
  await app.action('pick-level', 'A0').click()
  await app.action('pick-practice-kind', 'story').click()
  await app.action('pick-first-story', second?.id).click()
  await app.action('continue').click()

  const story = second && (await app.readStory(second))
  await expect(app.view('read-sentence')).toHaveText(story?.sentences[0]?.sourceText ?? '')
})

test('details typed during onboarding are in settings afterwards', async ({ app }) => {
  await app.open('/onboarding')
  await app.action('type-name').fill('Ada')
  await app.action('choose-place').selectOption('At work')
  await app.action('continue').click()
  await app.action('pick-language', 'fr').click()
  await app.action('continue').click()
  await app.action('continue').click()
  await app.action('continue').click()
  await expect(app.view('read-sentence')).toBeVisible()

  await app.open('/settings')

  await expect(app.action('type-name')).toHaveValue('Ada')
  await expect(app.action('choose-place')).toHaveValue('At work')
})

test('a language picked on the home page is used by stories and the dictionary', async ({
  app,
}) => {
  const [first] = await app.listStories('de', 'A1')

  await app.open('/')
  await app.action('choose-language').selectOption('de')

  await app.action('open-page', '/practice').click()
  await expect(app.action('pick-story', first?.id)).toBeVisible()
  await app.action('open-page', '/dictionary').click()
  await expect(app.action('choose-dictionary-language')).toHaveValue('de')
})

test('skipping the details leaves them blank, even after typing', async ({ app }) => {
  await app.open('/onboarding')
  await app.action('type-name').fill('Ada')
  await app.action('skip-details').click()
  await app.action('pick-language', 'fr').click()
  await app.action('continue').click()
  await app.action('continue').click()
  await app.action('continue').click()
  await expect(app.view('read-sentence')).toBeVisible()

  await app.open('/settings')

  await expect(app.action('type-name')).toHaveValue('')
})

test('going back keeps what was typed', async ({ app }) => {
  await app.open('/onboarding')
  await app.action('type-name').fill('Ada')
  await app.action('choose-age').selectOption({ index: 1 })
  const age = await app.action('choose-age').inputValue()
  await app.action('continue').click()

  await app.action('back').click()

  await expect(app.action('type-name')).toHaveValue('Ada')
  await expect(app.action('choose-age')).toHaveValue(age)
})

test('preferences checked before the first story apply to it', async ({ app }) => {
  await app.open('/onboarding?step=2')
  await app.action('pick-language', 'fr').click()
  await app.action('continue').click()
  await app.action('continue').click()
  await app.action('check-exact-accents').click()
  await app.action('check-word-lengths').click()
  await app.action('check-timer').click()

  await app.action('continue').click()

  await expect(app.action('insert-accent', 'é')).toBeVisible()
  await expect(app.view('word-length')).toHaveCount(0)
  await expect(app.view('timer')).toHaveCount(0)
})

test('someone who gave their details before starts at the language', async ({ app }) => {
  await app.open('/settings')
  await app.action('type-name').fill('Ada')
  await app.action('save-details').click()
  await expect(app.action('save-details')).toBeDisabled()

  await app.open('/onboarding')

  await expect(app.action('pick-language').first()).toBeVisible()
  await expect(app.view('step-position')).toHaveAttribute('data-value', '2')
})
