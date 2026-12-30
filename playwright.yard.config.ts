import { defineConfig } from '@playwright/test'
const live = process.env.PORTOLAN_LIVE === '1'
export default defineConfig({
  testDir: 'studio/e2e',
  reporter: 'list',
  workers: live ? 1 : 2,
  timeout: live ? 100000 : 45000,
  expect: { timeout: live ? 15000 : 6000 },
  use: {
    baseURL: live
      ? 'https://kasugayuji0716-art.github.io/portolan-studio/'
      : 'http://localhost:4185/portolan-studio/',
    channel: 'chrome',
    locale: 'ja-JP',
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
    acceptDownloads: true,
    actionTimeout: live ? 16000 : 7000,
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'PC', use: { viewport: { width: 1440, height: 900 } } },
    {
      name: 'mobile',
      use: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      },
    },
  ],
  webServer: live
    ? undefined
    : {
        command: 'PORTOLAN_PREVIEW_PORT=4185 npm run preview',
        url: 'http://localhost:4185/portolan-studio/',
        reuseExistingServer: false,
      },
})
