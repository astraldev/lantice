import { expect, test } from '#tests/support/browser/behavior-test.ts'

test.beforeEach(async ({ page }) => {
  // The meanings come from an outside service.
  await page.route('**/api/dictionary/**', (route) => {
    const word = new URL(route.request().url()).searchParams.get('word') ?? ''
    return route.fulfill({
      json: [
        {
          word,
          partOfSpeech: 'noun',
          definitions: [`meaning of ${word}`],
          sourceUrl: 'https://example.com',
        },
      ],
    })
  })
})

test('words are listed by letter and open their meaning', async ({ app }) => {
  await app.open('/dictionary?lang=fr')

  await app.action('pick-letter', 'C').click()
  await app.action('pick-word', 'chat').click()

  await expect(app.view('meaning')).toContainText('meaning of chat')
})

test('on a phone a word opens its meaning in a dialog that steps to the next word', async ({
  app,
}) => {
  await app.page.setViewportSize({ width: 393, height: 873 })
  await app.open('/dictionary?lang=fr')

  await app.action('pick-letter', 'C').click()
  const words = await app
    .action('pick-word')
    .evaluateAll((buttons) => buttons.map((button) => button.getAttribute('data-value')))
  const next = words[words.indexOf('chat') + 1]
  await app.action('pick-word', 'chat').click()
  await expect(app.view('word-entry')).toContainText('meaning of chat')
  await app.action('next-word').click()

  await expect(app.view('word-entry')).toContainText(`meaning of ${next}`)
})

test('search finds accented words without accents, and looks up words no story uses', async ({
  app,
}) => {
  await app.open('/dictionary?lang=fr')

  await app.action('search-word').fill('cote')
  await expect(app.action('pick-word', 'côté')).toBeVisible()
  await expect(app.action('look-up-anyway')).toHaveCount(0)
  await app.action('search-word').fill('zzz')
  await app.action('look-up-anyway').click()

  await expect(app.view('meaning')).toContainText('meaning of zzz')
})

test('search forgives a spelling mistake and still offers the word as typed', async ({
  app,
}) => {
  await app.open('/dictionary?lang=fr')

  await app.action('search-word').fill('emerveilement')
  await expect(app.action('pick-word', 'émerveillement')).toBeVisible()
  await app.action('look-up-anyway').click()

  await expect(app.view('meaning')).toContainText('meaning of emerveilement')
})

test('picking another language lists its words', async ({ app }) => {
  await app.open('/dictionary?lang=fr')
  await app.action('pick-letter', 'C').click()
  await expect(app.action('pick-word', 'chat')).toBeVisible()

  await app.action('choose-dictionary-language').selectOption('es')
  await app.action('pick-letter', 'C').click()

  await expect(app.action('pick-word', 'casa')).toBeVisible()
  await expect(app.action('pick-word', 'chat')).toHaveCount(0)
})

test('a meaning that did not load can be asked for again', async ({ app }) => {
  // A failed request is sent once more before the app gives up.
  await app.page.route('**/api/dictionary/**', (route) => route.abort(), { times: 2 })
  await app.open('/dictionary?lang=fr&word=chat')

  await app.action('retry-meaning').click()

  await expect(app.view('meaning')).toContainText('meaning of chat')
})
