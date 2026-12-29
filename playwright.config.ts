import { defineConfig } from '@playwright/test'
const live = process.env.STUDIO_URL
const native = process.env.PORTOLAN_APPLE_TEST === '1'
if (native && live) throw new Error('実モデルのテストはローカル開発版だけで実行できます。')
export default defineConfig({
  testDir: './e2e',
  testMatch: native ? '**/real-apple.ts' : '**/*.spec.ts',
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: native ? 'http://localhost:5176/' : live || 'http://localhost:4176/',
    channel: 'chrome',
    locale: 'ja-JP',
    acceptDownloads: true,
    actionTimeout: 6000,
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  webServer: native
    ? [
        { command: 'npm run ai', port: 4319, reuseExistingServer: true },
        { command: 'npm run dev', url: 'http://localhost:5176/', reuseExistingServer: true },
      ]
    : live
      ? undefined
      : { command: 'npm run preview', url: 'http://localhost:4176', reuseExistingServer: false },
})
