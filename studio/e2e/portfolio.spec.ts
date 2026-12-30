import { test as base, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'

const test = base.extend<{ clean: void }>({
  clean: [
    async ({ page, context, baseURL }, use) => {
      const errors: string[] = []
      const origin = new URL(baseURL!)
      await context.route('**/*', (route) => {
        const url = new URL(route.request().url())
        if (
          url.protocol === 'blob:' ||
          (url.origin === origin.origin && url.pathname.startsWith(origin.pathname))
        )
          return route.continue()
        errors.push('外部リクエスト ' + url.host)
        return route.abort()
      })
      const listen = (p: Page) => {
        p.on('pageerror', (e) => errors.push(e.message.slice(0, 120)))
        p.on('console', (message) => {
          if (message.type() === 'error') errors.push(message.text().slice(0, 140))
        })
        p.on('response', (response) => {
          if (response.status() >= 400) errors.push(response.status() + ' ' + response.url())
        })
      }
      listen(page)
      context.on('page', listen)
      await use()
      expect(errors).toEqual([])
    },
    { auto: true },
  ],
})
async function fits(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(
      [...document.images].map((el) => {
        el.loading = 'eager'
        return el.decode()
      }),
    )
  })
  const result = await page.evaluate(() => {
    const D = document.documentElement
    const x = Array.from(document.querySelectorAll<HTMLElement>('button,a,select,summary'))
      .filter((el) => {
        if (!el.checkVisibility() || el.closest('dialog:not([open])') || el.classList.contains('skip'))
          return false
        const box = el.getBoundingClientRect()
        return box.width > 0 && (box.left < -1 || box.right > D.clientWidth + 1)
      })
      .map((el) => el.innerText || el.getAttribute('aria-label'))
    return {
      extra: D.scrollWidth - D.clientWidth,
      outside: x,
      dead: [...document.images].filter((el) => !el.naturalWidth || !el.hasAttribute('alt')).length,
    }
  })
  expect(result).toEqual({ extra: 0, outside: [], dead: 0 })
}
const byName = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const close = async (page: Page) => {
  await byName(page, '閉じる').click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
}
const getSelected = async (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('open-yard:2030:v1') || '[]'))
const glass = (page: Page) => page.locator('#venue-glass .oy-slot')
const forge = (page: Page) => page.locator('#venue-forge .oy-slot')

test('read-only presentation, device preview, enlargement and three actual sites', async ({
  page,
  isMobile,
}) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('OPEN YARD')
  await expect(page.locator('input,textarea,[contenteditable=true]')).toHaveCount(0)
  await fits(page)
  if (isMobile) await byName(page, 'スマホの表示').tap()
  else await byName(page, 'スマホの表示').click()
  await expect(page.locator('.screen img')).toHaveAttribute('src', /home-mobile/)
  await byName(page, '実画面を拡大').click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await byName(page, 'PCの表示').click()
  for (const [tab, path] of [
    ['イベント本体', 'open-yard/'],
    ['午前コース', 'open-yard/guide/'],
    ['午後の特集', 'open-yard/afternoon/'],
  ]) {
    await page.getByRole('link', { name: tab, exact: true }).click()
    const open = page.getByRole('link', { name: '完成サイトを開く' })
    await expect(open).toHaveAttribute('href', './' + path)
    const promise = page.waitForEvent('popup')
    await open.click()
    const other = await promise
    await other.waitForLoadState('load')
    expect(new URL(other.url()).pathname.endsWith('/' + path)).toBeTruthy()
    await expect(other.locator('h1')).toBeVisible()
    await fits(other)
    await other.close()
  }
  await page.locator('.stock-link').click()
  await expect(page.locator('.piece h2')).toHaveText('予算と時間でコースを比較')
})
test('production log and component sources are readable from either navigation', async ({
  page,
  isMobile,
}) => {
  await page.goto('./#studio/facts')
  await expect(page.locator('.runtime .failed')).toContainText('forge:glass')
  await fits(page)
  const select = async (id: string, view = 'studio') => {
    if (isMobile) await page.locator('.select-mobile select').selectOption(id)
    else await page.locator('.browse nav a[href="#' + view + '/' + id + '"]').click()
    await expect(page).toHaveURL(new RegExp('#' + view + '/' + id + '$'))
  }
  await select('layout')
  await expect(page.locator('.metrics')).toContainText('43.78')
  await expect(page.locator('.metrics')).toContainText('48')
  await select('design')
  await expect(page.locator('.cli-proof a')).toHaveCount(4)
  await select('compare')
  await expect(page.locator('.matrix td .pass')).toHaveCount(15)
  await fits(page)
  await select('campaign')
  await page.locator('.runtime a[href="#library/CourseCompare"]').click()
  await expect(page.locator('.piece-usage a')).toHaveCount(1)
  await select('PlanSheet', 'library')
  await expect(page.locator('.piece-usage a')).toHaveCount(3)
  await expect(page.locator('.part-source a')).toHaveAttribute('href', /1c629092.+PlanSheet\.tsx$/)
  await select('VisitCard', 'library')
  await page.locator('.artboard button').click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await byName(page, '拡大表示を閉じる').click()
  await fits(page)
  await page.locator('.external-nav a').first().click()
  await expect(page.locator('h1')).toContainText('部品')
})
test('diagram connects both briefs and three recorded states', async ({ page }) => {
  await page.goto('architecture.html')
  await expect(page.locator('#stock')).toContainText('10個')
  await byName(page, '追加の依頼').click()
  await expect(page.locator('#stock')).toContainText('v3.1')
  await expect(page.locator('#flow svg>path')).toHaveCount(8)
  await fits(page)
  await byName(page, 'データフロー').click()
  await byName(page, '回答待ち').click()
  await expect(page.locator('#facts .status')).toHaveText('停止')
  await expect(page.locator('#draft .status')).toHaveText('待機')
  await byName(page, '検査で停止').click()
  await expect(page.locator('#layout .status')).toHaveText('停止')
  await expect(page.locator('#design .status')).toHaveText('完了')
  await byName(page, '再検査後').click()
  await expect(page.locator('[data-state=passed]')).toHaveCount(9)
  await fits(page)
  await byName(page, '判断と制約').click()
  await expect(page.locator('#why')).toContainText('Codex CLI')
  await page.goto('architecture.html#tech')
  await expect(page.locator('#network')).toBeVisible()
  await page.getByRole('link', { name: /制作記録に戻る/ }).click()
  await expect(page.locator('.record-view')).toBeVisible()
})
test('7 minute warning, valid alternative, persistence, download and removal', async ({
  page,
  isMobile,
}) => {
  await page.goto('open-yard/#program')
  await fits(page)
  if (isMobile) await forge(page).first().tap()
  else await forge(page).first().click()
  await expect(glass(page).first()).toContainText('7分不足')
  await glass(page).first().click()
  await expect(page.locator('.oy-advice')).toContainText('10:52')
  await expect.poll(() => getSelected(page)).toEqual(['0-forge-1000'])
  await byName(page, '11:30の回を追加').click()
  await expect.poll(() => getSelected(page)).toEqual(['0-forge-1000', '0-glass-1130'])
  await page.reload()
  await expect(glass(page).nth(1)).toHaveAttribute('aria-pressed', 'true')
  await page.locator('.oy-bookmark').click()
  await expect(page.locator('.oy-transfer')).toContainText('余裕 38分')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: /予定表を保存/ }).click()
  const file = await download
  expect(file.suggestedFilename()).toBe('open-yard-plan.txt')
  const text = await readFile(await file.path(), 'utf8')
  for (const part of ['10:00–10:40', '徒歩 12分', '11:30–12:05', '架空', '無料'])
    expect(text).toContain(part)
  await page.locator('.oy-stop button').first().click()
  await expect(page.locator('.oy-stop')).toHaveCount(1)
  await close(page)
  await expect.poll(() => getSelected(page)).toEqual(['0-glass-1130'])
})
test('carousel, focus return, sold out, filters and changing a visit', async ({ page }) => {
  await page.goto('open-yard/')
  await byName(page, '次の工房写真').click()
  await expect(page.locator('.oy-lead-tools a')).toContainText('六号炉')
  await page.locator('.oy-lead-tools a').click()
  await expect(page).toHaveURL(/#venue-glass$/)
  const trigger = page.locator('#venue-glass .oy-still')
  await trigger.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toContainText('硝子室')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(trigger).toBeFocused()
  await page.locator('.oy-tabs button').last().click()
  await expect(page.locator('.oy-card')).toHaveCount(3)
  const sold = page.locator('#venue-letter .oy-slot').first()
  await expect(sold).toContainText('満席')
  await sold.click()
  await expect(page.locator('.oy-advice')).toContainText('満席')
  expect(await getSelected(page)).toEqual([])
  await page.locator('.oy-tabs button').nth(2).click()
  await forge(page).first().click()
  await forge(page).nth(1).click()
  await byName(page, '13:20の回に変更').click()
  await expect.poll(() => getSelected(page)).toEqual(['0-forge-1320'])
  await page.locator('.oy-tabs button').nth(1).click()
  await forge(page).first().click()
  await page.locator('.oy-bookmark').click()
  await expect(page.locator('.oy-stop')).toHaveCount(2)
  await expect(page.locator('.oy-transfer')).toHaveCount(0)
  await close(page)
  await page.locator('.oy-info summary').last().click()
  await expect(page.locator('.oy-info details[open]')).toContainText('通信せず')
  await fits(page)
})
test('the guide and the new feature share the schedule, conflicts are atomic', async ({ page }) => {
  await page.goto('open-yard/guide/')
  await byName(page, 'このコースをプランに追加').click()
  await expect(page.locator('.oy-transfer')).toContainText('徒歩 12分')
  await close(page)
  await page.getByRole('link', { name: '午後の工房を探す' }).click()
  await expect(page.locator('.oy-bookmark b')).toHaveText('2')
  await page.goto('open-yard/afternoon/')
  await expect(page.locator('.oy-bookmark b')).toHaveText('2')
  await expect(page.locator('.af-row')).toHaveCount(3)
  await expect(page.locator('.af-row').first()).toContainText('今のプラン')
  await page.locator('.af-pick button').first().click()
  await expect(page.locator('.oy-stop')).toHaveCount(2)
  await close(page)
  await byName(page, '料金が安い順').click()
  await expect(page.locator('.af-row').first()).toHaveAttribute('data-choice', '0-clay-1220/0-wood-1310')
  await byName(page, '開始が早い順').click()
  const second = page.locator('.af-row').nth(1)
  await expect(second).toHaveAttribute('data-choice', '0-letter-1400/0-clay-1500')
  await second.locator('.af-image').first().click()
  await expect(page.locator('dialog')).toContainText('活版')
  await close(page)
  await second.locator('.af-pick button').click()
  await expect(page.locator('.oy-stop')).toHaveCount(4)
  await close(page)
  await page.goto('open-yard/guide/')
  await expect(page.locator('.oy-bookmark b')).toHaveText('4')
  await expect(page.getByRole('button', { name: '追加済みのプランを開く' })).toBeVisible()
})
test('blocked storage still allows a plan without losing the session', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('denied')
      },
    })
  })
  await page.goto('open-yard/guide/')
  await byName(page, 'このコースをプランに追加').click()
  await expect(page.locator('.oy-storage')).toContainText('端末の保存が使えない')
  await expect(page.locator('.oy-stop')).toHaveCount(2)
  await close(page)
  await page.locator('.oy-bookmark').click()
  await expect(page.locator('.oy-stop')).toHaveCount(2)
})

test('the independently opened event and course pages follow one plan', async ({ page, context }) => {
  await page.goto('open-yard/')
  const feature = await context.newPage()
  await feature.goto('open-yard/afternoon/')
  await expect(feature.locator('.oy-bookmark b')).toHaveText('0')
  await forge(page).first().click()
  await expect(feature.locator('.oy-bookmark b')).toHaveText('1')
  await feature.locator('.af-pick button').first().click()
  await expect(page.locator('.oy-bookmark b')).toHaveText('3')
  await feature.locator('.oy-stop button').first().click()
  await expect(page.locator('.oy-bookmark b')).toHaveText('2')
  await feature.close()
  await page.reload()
  await expect(forge(page).first()).toHaveAttribute('aria-pressed', 'false')
  await expect(glass(page).last()).toHaveAttribute('aria-pressed', 'true')
})
