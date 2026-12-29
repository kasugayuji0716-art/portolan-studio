import { defineConfig } from '@playwright/test'
const live = process.env.STUDIO_URL
export default defineConfig({
  testDir: './e2e',
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: live || 'http://localhost:4176/',
    channel: 'chrome',
    locale: 'ja-JP',
    acceptDownloads: true,
    actionTimeout: 6000,
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  webServer: live
    ? undefined
    : { command: 'npm run preview', url: 'http://localhost:4176', reuseExistingServer: false },
})
