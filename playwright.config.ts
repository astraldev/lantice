import { defineConfig, devices } from '@playwright/test'

const baseURL = process.env.BASE_URL ?? 'http://localhost:3000'

export default defineConfig({
  testDir: 'tests/behavior',
  testMatch: '**/*.test.ts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  // Each worker opens its own Chrome, which is too much for a laptop in use.
  workers: process.env.CI ? undefined : 1,
  reporter: 'list',
  // GitHub's machines are slower than a laptop. A check that passes does not wait any longer.
  timeout: 60_000,
  expect: { timeout: 20_000 },
  use: { baseURL, trace: 'retain-on-failure', serviceWorkers: 'block' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], channel: 'chrome' } }],
  // Uses the app that is already running, and starts one only when there is none.
  webServer: {
    command: process.env.CI ? 'pnpm preview' : 'pnpm dev',
    url: baseURL,
    reuseExistingServer: true,
  },
})
