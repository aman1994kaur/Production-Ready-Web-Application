/**
 * PLAYWRIGHT CONFIG: end-to-end tests in a REAL browser (Chromium).
 * -----------------------------------------------------------------
 * Before the tests run, Playwright builds the app in "demo" mode (production build + mock API)
 * and serves it, so we test exactly what users would get, minus the real backend.
 *
 *   npm run e2e          run the browser tests
 *   npm run e2e:ui       open Playwright's visual test runner
 */
import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI), // fail CI if someone left a `test.only`
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure', // keep a step-by-step recording when a test fails
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `npm run build:demo && npx vite preview --mode demo --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
