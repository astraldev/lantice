import { DEMO_PHRASES } from '~~/shared/data/demo-phrases'

import { expect, test } from '../support/behavior-test'

const PAGES = [
  '/',
  '/languages',
  '/onboarding',
  '/practice',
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

  await expect(app.action('type-name')).toBeVisible()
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

  await expect(app.action('type-name')).toBeVisible()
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
  // The dynamic viewport height changes while the address bar slides away, and moves the footer.
  await app.page.setViewportSize({ width: 375, height: 667 })
  const sized: string[] = []

  for (const path of PAGES) {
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
