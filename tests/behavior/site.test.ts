import { DEMO_PHRASES, DEMO_STORY } from '#shared/data/demo-phrases'
import { expect, test } from '#tests/support/browser/behavior-test.ts'

const PAGES = [
  '/',
  '/languages',
  '/onboarding',
  '/practice',
  '/practice/words',
  '/practice/level',
  '/practice/setup',
  '/practice/custom',
  '/practice/read',
  '/dictionary',
  '/profile',
  '/settings',
  '/privacy',
  '/terms',
]

test('every page opens without an error', async ({ app }) => {
  const errors: string[] = []
  app.page.on('pageerror', (error) => errors.push(`${app.page.url()} ${error.message}`))

  for (const path of PAGES) {
    const response = await app.page.goto(path)
    expect(response?.status(), path).toBe(200)
    await app.waitUntilReady()
  }

  expect(errors).toEqual([])
})

test('a page opens even when the browser is never idle', async ({ app }) => {
  await app.page.addInitScript(() => {
    window.requestIdleCallback = () => 0
  })

  await app.open('/settings')

  await expect(app.action('switch-word-lengths')).toBeVisible()
})

test('the menu on a phone opens a page and closes', async ({ app }) => {
  await app.page.setViewportSize({ width: 390, height: 844 })
  await app.open('/')

  await app.action('open-menu').click()
  await app.action('open-menu-page', '/dictionary').click()

  await expect(app.action('search-word')).toBeVisible()
  await expect(app.action('close-menu')).toHaveCount(0)
})

test('finishing the phrase on the home page brings the next one', async ({ app }) => {
  const [first, second] = DEMO_PHRASES
  await app.open('/')
  await app.action('choose-language').selectOption('es')
  await expect(app.view('demo-phrase')).toContainText(first?.sourceText ?? '')

  await app.type(first?.translations.es ?? '')

  await expect(app.view('demo-phrase')).toContainText(second?.sourceText ?? '')
})

test('the story on the home page opens where it was left and can start over', async ({
  app,
}) => {
  const [first, second] = DEMO_PHRASES
  await app.open('/')
  await app.action('choose-language').selectOption('es')
  await expect(app.action('restart-demo')).toHaveCount(0)
  await app.type(first?.translations.es ?? '')
  await expect(app.view('demo-phrase')).toContainText(second?.sourceText ?? '')

  await app.open('/')
  await expect(app.view('demo-phrase')).toContainText(second?.sourceText ?? '')

  await app.action('restart-demo').click()
  await expect(app.view('demo-phrase')).toContainText(first?.sourceText ?? '')
  await expect(app.action('restart-demo')).toHaveCount(0)
})

test('the story on the home page opens where it was left after a visit to another page', async ({
  app,
}) => {
  const [first, second] = DEMO_PHRASES
  await app.open('/')
  await app.action('choose-language').selectOption('es')
  await app.type(first?.translations.es ?? '')
  await expect(app.view('demo-phrase')).toContainText(second?.sourceText ?? '')
  await app.open('/privacy')

  await app.action('open-home').click()

  await expect(app.view('demo-phrase')).toContainText(second?.sourceText ?? '')
})

test('words of the home page story fold again after an earlier phrase was shown whole', async ({
  app,
}) => {
  const [current, last] = DEMO_PHRASES.slice(-2)
  await app.page.setViewportSize({ width: 1280, height: 800 })
  await app.open('/')
  await app.action('choose-language').selectOption('de')
  await app.page.evaluate(
    (phraseIndex) =>
      localStorage.setItem(
        'demo-places',
        JSON.stringify({ de: { phraseIndex, sentenceIndex: 0, wordIndex: 5 } }),
      ),
    DEMO_PHRASES.length - 2,
  )
  await app.open('/')
  await app.action('show-earlier').click()

  await app.typeWords(current?.translations.de.split(' ').slice(5) ?? [])
  await expect(app.view('demo-phrase')).toContainText(last?.sourceText ?? '')
  await app.typeWords(last?.translations.de.split(' ').slice(0, 5) ?? [])

  await expect(app.action('show-earlier')).toBeVisible()
})

test('the home page story goes on with only the Show next letter button', async ({ app }) => {
  const [, second, third] = DEMO_PHRASES
  await app.open('/')
  await app.action('choose-language').selectOption('es')
  const phrase = app.view('demo-phrase')
  const button = app.action('show-demo-letter')

  for (const [current, next] of [
    ['Hello', second],
    [second?.sourceText ?? '', third],
  ] as const) {
    await expect(phrase).toContainText(current)
    await expect(async () => {
      await button.click()
      await expect(phrase).toContainText(next?.sourceText ?? '', { timeout: 100 })
    }).toPass()
  }
})

test('a phrase finished with one shown letter brings the next one', async ({ app }) => {
  const [first, second] = DEMO_PHRASES
  await app.open('/')
  await app.action('choose-language').selectOption('es')

  await app.type(first?.translations.es.slice(0, -1) ?? '')
  await app.action('show-demo-letter').click()

  await expect(app.view('demo-phrase')).toContainText(second?.sourceText ?? '')
})

test('the story on the home page keeps its height on desktop', async ({ app }) => {
  await app.page.setViewportSize({ width: 1280, height: 800 })
  await app.open('/')
  await app.action('choose-language').selectOption('de')
  const demo = app.view('typing-demo')
  const first = await demo.boundingBox()

  await app.page.evaluate(
    (phraseIndex) =>
      localStorage.setItem(
        'demo-places',
        JSON.stringify({ de: { phraseIndex, sentenceIndex: 0, wordIndex: 4 } }),
      ),
    DEMO_PHRASES.length - 1,
  )
  await app.open('/')
  await expect(app.view('demo-phrase')).toContainText(DEMO_PHRASES.at(-1)?.sourceText ?? '')
  await expect(app.action('show-earlier')).toBeVisible()
  expect((await demo.boundingBox())?.height).toBe(first?.height)
})

test('the info button on the home page names the author of the story', async ({ app }) => {
  await app.open('/')
  await app.action('open-demo-credit').click()
  await expect(app.view('demo-credit')).toContainText(DEMO_STORY.author)
})

test('the next phrase on the home page appears without its word boxes sliding', async ({
  app,
}) => {
  const [first, second] = DEMO_PHRASES
  await app.open('/')
  await app.action('choose-language').selectOption('es')
  await app.type(first?.translations.es ?? '')

  // Watched until the next phrase is in, since a slide is short. A sliding box is taken out of
  // the flow while it moves.
  const sliding = await app.view('typing-demo').evaluate(
    (element, watchMs) =>
      new Promise<number>((resolve) => {
        let most = 0
        const started = performance.now()
        const look = () => {
          const slides = element.querySelectorAll('[data-layout-id][style*="absolute"]')
          most = Math.max(most, slides.length)
          if (performance.now() - started < watchMs) {
            requestAnimationFrame(look)
          } else {
            resolve(most)
          }
        }
        look()
      }),
    2500,
  )

  await expect(app.view('demo-phrase')).toContainText(second?.sourceText ?? '')
  expect(sliding).toBe(0)
})

test('links in the legal pages lead to the author, the licenses, and the app', async ({
  app,
}) => {
  await app.open('/terms')
  const text = app.view('legal-text')
  await expect(text.locator('a[href="https://github.com/astraldev"]').first()).toBeVisible()
  await expect(
    text.locator('a[href="https://creativecommons.org/licenses/by-nc/4.0/"]').first(),
  ).toBeVisible()

  await app.open('/privacy')
  await app.view('legal-text').locator('a[href="/settings"]').first().click()

  await expect(app.action('switch-word-lengths')).toBeVisible()
})

test('a page left open for hours does not reload by itself after a deploy', async ({
  app,
}) => {
  await app.page.clock.install()
  await app.page.route('**/builds/latest.json*', (route) =>
    route.fulfill({ json: { id: 'newer', timestamp: 0 } }),
  )
  await app.open('/')
  await app.page.clock.fastForward('03:00:00')
  await app.page.evaluate(() => document.body.setAttribute('data-same-page', ''))

  await app.action('open-page', '/dictionary').first().click()

  await expect(app.action('search-word')).toBeVisible()
  await expect(app.page.locator('body[data-same-page]')).toHaveCount(1)
})

test('every page has its own picture and description for a shared link', async ({ page }) => {
  const descriptions = new Set<string>()
  const paths = [...PAGES, '/practice/ja/b2']

  for (const path of paths) {
    const html = await (await page.request.get(path)).text()
    const image = /property="og:image" content="([^"]+)"/.exec(html)?.[1] ?? ''
    const picture = await page.request.get(new URL(image).pathname)

    expect(picture.headers()['content-type'], path).toBe('image/png')
    descriptions.add(/name="description" content="([^"]+)"/.exec(html)?.[1] ?? '')
  }

  expect(descriptions.size).toBe(paths.length)
})

test('a file that is missing during a deploy is not saved as missing', async ({ page }) => {
  for (const path of [
    '/_nuxt/missing.js',
    '/_nuxt/fonts/missing.woff2',
    '/_og/s/missing.png',
  ]) {
    const response = await page.request.get(path)

    expect(response.status(), path).toBe(404)
    expect(response.headers()['cache-control'], path).toMatch(/no-cache|no-store/)
  }
})

test('no page grows or shrinks as a phone hides its address bar on scroll', async ({
  app,
}) => {
  // `dvh` changes while the address bar slides away, which moves the footer.
  await app.page.setViewportSize({ width: 375, height: 667 })
  const sized: string[] = []

  // Custom practice opens on the typing screen, which follows the height above the keyboard.
  for (const path of PAGES.filter((item) => item !== '/practice/custom')) {
    await app.open(path)
    const selectors = await app.page.evaluate(() => {
      const found: string[] = []
      function read(rules: CSSRuleList) {
        for (const rule of rules) {
          if (rule instanceof CSSStyleRule) {
            const { height, minHeight } = rule.style
            if (
              /dvh/.test(`${height} ${minHeight}`) &&
              document.querySelector(rule.selectorText)
            ) {
              found.push(rule.selectorText)
            }
          }
          if ('cssRules' in rule && rule.cssRules instanceof CSSRuleList) {
            read(rule.cssRules)
          }
        }
      }
      for (const sheet of document.styleSheets) {
        read(sheet.cssRules)
      }
      return found
    })
    sized.push(...selectors.map((selector) => `${path} ${selector}`))
  }

  expect(sized).toEqual([])
})

test('the words on the home page stay in view when the phone keyboard opens', async ({
  app,
}) => {
  await app.page.setViewportSize({ width: 375, height: 667 })
  await app.open('/')
  await app.view('typing-demo').evaluate((demo) => demo.scrollIntoView({ block: 'end' }))
  await app.words('active').click()
  await expect(app.action('type-word')).toBeFocused()

  // Android shortens the page by the height of the keyboard.
  await app.page.setViewportSize({ width: 375, height: 370 })
  await app.type(DEMO_PHRASES[0]?.translations.fr.slice(0, 1) ?? '')

  await expect(app.view('demo-phrase')).toBeInViewport({ ratio: 1 })
  await expect(app.words('active')).toBeInViewport({ ratio: 1 })
})
