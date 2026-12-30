import { test, expect } from '@playwright/test'
import { click, panel, noOverflow, ready, site } from './support'
import { registryURL } from '../src/director/registry'

test('a broken manifest blocks all generation until a good retry', async ({ page: p, baseURL }) => {
  const target = process.env.STUDIO_URL
    ? registryURL + 'library.json'
    : new URL('registry/v1/library.json', baseURL!).href
  await p.route(
    target,
    (route) =>
      route.fulfill({
        body: '{}',
        contentType: 'application/json',
        headers: { 'access-control-allow-origin': '*' },
      }),
    { times: 1 },
  )
  await p.goto('./')
  await expect(p.getByRole('status')).toContainText('ハッシュが一致しません')
  await expect(p.locator('iframe')).toHaveCount(0)
  await click(p, '再試行')
  await ready(p, 1)
})
test('unavailable external library falls back to the byte-checked copy', async ({ page: p }) => {
  test.skip(!process.env.STUDIO_URL, 'External delivery is only used on the public site')
  await p.route(registryURL + '*', (r) => r.abort('failed'))
  await p.goto('./?demo=coffee')
  await ready(p, 1)
  await expect(site(p).locator('h1')).toContainText('一杯')
  await click(p, '判断の根拠')
  await expect(p.locator('.registry-line')).toContainText('同一版の控えを利用')
})
test('photo corruption does not allow approval or poison the retry cache', async ({ page: p }) => {
  await p.route(
    '**/photographs/cape.jpg',
    (r) => r.fulfill({ contentType: 'image/jpeg', body: 'bad image' }),
    { times: 1 },
  )
  await p.goto('./')
  await expect(p.locator('.surface .welcome')).toContainText('写真の版が一致しません')
  await expect(p.locator('.bottom button.primary')).toBeDisabled()
  await click(p, '読み込みを再試行')
  await ready(p, 1)
})
test('storage denial falls back to the current tab and still allows verified reuse', async ({
  page: p,
}) => {
  await p.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw Error('denied')
      },
    }),
  )
  await p.goto('./?demo=family')
  await ready(p, 1)
  await panel(p)
  await expect(p.locator('aside .warning')).toContainText('このタブ')
  await click(p, '別の企画でこの部品を使う')
  await ready(p, 2)
  await click(p, '判断の根拠')
  await expect(p.locator('.choices-list')).toContainText('ストックから再利用')
})
test('all app views fit narrow, tablet and desktop widths without clipped controls', async ({
  page: p,
}, info) => {
  const mobile = info.project.name === 'mobile'
  const widths = mobile
    ? [320, 360, 390, 412, 600, 768, 820]
    : [821, 850, 920, 980, 1024, 1141, 1240, 1440]
  await p.goto('./?demo=photo-class')
  await ready(p, 1)
  await expect(site(p).locator('h1')).toContainText('一枚')
  for (const label of ['サイト生成', '判断の根拠', 'ライブラリ', '実行状況']) {
    await click(p, label)
    for (const width of widths) {
      await p.setViewportSize({ width, height: mobile ? 800 : 880 })
      await noOverflow(p)
      if (label === 'サイト生成' && width <= 820) {
        await panel(p)
        await noOverflow(p)
        await click(p, 'パネルを閉じる')
      }
    }
  }
  await p.setViewportSize({ width: widths[0], height: 700 })
  await click(p, '使い方')
  await expect(p.locator('dialog')).toContainText('記録デモと新規依頼')
  await noOverflow(p)
  await click(p, '閉じる')
  await click(p, 'サイト生成')
  await panel(p)
  await click(p, '依頼例を選ぶ')
  await noOverflow(p)
  await click(p, '閉じる')
})
