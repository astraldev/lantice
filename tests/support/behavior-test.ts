import { test as base } from '@playwright/test'

import { App } from './app'

/** Test with the app already wrapped, in a browser with nothing saved. */
export const test = base.extend<{ app: App }>({
  app: async ({ page }, provide) => {
    await provide(new App(page))
  },
})

export { expect } from '@playwright/test'
