import { defineConfig } from '@playwright/test'
const live = process.env.STUDIO_URL
const bridge = process.env.PORTOLAN_BRIDGE_TEST === '1'
if (bridge && live) throw Error('ファイル連携テストはローカル開発版で実行してください。')
if (live && live !== 'https://kasugayuji0716-art.github.io/portolan-studio/')
  throw Error('テスト対象はこの作品の公開URLに限定しています。')
export default defineConfig({
  testDir: './e2e',
  testMatch: bridge ? '**/file-bridge.ts' : '**/*.spec.ts',
  workers: 1,
  reporter: 'list',
  timeout: live ? 90000 : 45000,
  expect: { timeout: live ? 15000 : 7000 },
  use: {
    baseURL: bridge ? 'http://localhost:5176/' : live || 'http://localhost:4176/',
    channel: 'chrome',
    locale: 'ja-JP',
    acceptDownloads: true,
    actionTimeout: live ? 15000 : 6500,
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  webServer: bridge
    ? [
        { command: 'npm run bridge', port: 4319, reuseExistingServer: true },
        { command: 'npm run dev:archive', url: 'http://localhost:5176/', reuseExistingServer: true },
      ]
    : live
      ? undefined
      : { command: 'npm run preview:archive', url: 'http://localhost:4176/', reuseExistingServer: false },
})
