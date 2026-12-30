import { readFile } from 'node:fs/promises'
import { test, expect, byName, fits, type Page } from './support'

async function open(page: Page, id: string) {
  await page.goto('./work/' + id + '/')
  await expect(page.locator('.commission')).toHaveAttribute('data-ready', 'true')
  await fits(page)
}
async function save(page: Page, label: string, file: string, lines: string[]) {
  const [attachment] = await Promise.all([page.waitForEvent('download'), byName(page, label).click()])
  expect(attachment.suggestedFilename()).toBe(file + '.txt')
  const value = await readFile(await attachment.path(), 'utf8')
  for (const needle of ['架空', ...lines]) expect(value).toContain(needle)
  return value
}
test('制作デモは依頼主の事情から始まり、訪問者、採用した部品、動作確認に進める', async ({
  page,
  isMobile,
}) => {
  await page.goto('./')
  await expect(page.locator('[data-project=tomachi]')).toHaveAttribute('data-project-ready', 'true')
  await expect(page.locator('h1')).toHaveText('依頼の背景から、サイトを設計する。')
  await expect(page.locator('.ss-card,input,textarea,[contenteditable=true]')).toHaveCount(0)
  await expect(page.locator('main')).toContainText('金曜の空室')
  await expect(page.getByRole('img', { name: /灯待.*PC/ })).toBeVisible()
  await fits(page)
  if (isMobile) await byName(page, '依頼書の全文').tap()
  else await byName(page, '依頼書の全文').click()
  const brief = page.getByRole('dialog')
  await expect(brief).toContainText('森下 澄江')
  await expect(brief).toContainText('矢野 杏')
  await expect(brief).toContainText('事業で追う指標')
  await fits(page)
  await page.keyboard.press('Escape')
  await expect(brief).not.toBeVisible()
  await expect(byName(page, '依頼書の全文')).toBeFocused()
  await byName(page, '訪問者を知る').click()
  await expect(page.getByRole('img', { name: /灯待.*スマホ/ })).toBeVisible()
  await byName(page, '設計を見る').click()
  await byName(page, '02 夜から朝の時刻表').click()
  await expect(page.getByRole('img', { name: /夜から朝の時刻表/ })).toBeVisible()
  await expect(page.getByRole('link', { name: '部品の仕様を見る' })).toHaveAttribute(
    'href',
    /section\/ArrivalStory\/$/,
  )
  await byName(page, '画面を拡大').click()
  await expect(brief).toBeVisible()
  await byName(page, '拡大表示を閉じる').click()
  await byName(page, '動作を確かめる').click()
  await expect(page.locator('main')).toContainText('2名39,600円')
  await fits(page)
  const [tab] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByRole('link', { name: 'ここから試す' }).click(),
  ])
  await expect(tab).toHaveURL(/work\/tomachi\/#plan/)
  await expect(byName(tab, '旅程メモを保存')).toBeVisible()
  await fits(tab)
  await tab.close()
  for (const [id, person, title, goal] of [
    ['kasane', '岡野 理央', '仕入れ', '12客'],
    ['misakino', '戸倉 修', '見学', '最初の90日'],
    ['tomachi', '森下 澄江', '一泊', '車なし'],
  ]) {
    await page.getByRole('combobox', { name: '依頼を切り替え' }).selectOption(id)
    await expect(page.locator('[data-project="' + id + '"]')).toHaveAttribute(
      'data-project-ready',
      'true',
    )
    await expect(page.locator('main')).toContainText(person)
    await expect(page.locator('main')).toContainText(title)
    await byName(page, '依頼書の全文').click()
    await expect(brief).toContainText(goal)
    await byName(page, '依頼書を閉じる').click()
    await fits(page)
    for (const label of ['訪問者', '設計と部品', '動作確認']) {
      await byName(page, label).click()
      await fits(page)
    }
    for (const label of ['スマホ', '操作例', 'PC']) {
      await byName(page, label).click()
      await expect(byName(page, label)).toHaveAttribute('aria-pressed', 'true')
      await fits(page)
    }
  }
})
test('灯待　送迎できない便で保存を止め、二人分の夕食を含む旅程を持ち帰る', async ({
  page,
  isMobile,
}) => {
  await open(page, 'tomachi')
  const pager = byName(page, '次の宿の写真')
  if (isMobile) await pager.tap()
  else await pager.click()
  await expect(page.locator('.dusk-photo img')).toHaveAttribute('data-photo', 'gable')
  await byName(page, '前の宿の写真').click()
  await page.getByText('別々の列車で到着する場合は？', { exact: true }).click()
  await expect(page.locator('#stay details[open]')).toContainText('一便')
  await page.getByRole('link', { name: '旅程と料金を確かめる' }).click()
  await page.getByRole('combobox', { name: '宿泊する金曜日' }).selectOption('2027-04-23')
  await byName(page, '21:18着').click()
  await expect(page.locator('.ticket')).toContainText('送迎の時間外')
  await expect(byName(page, '旅程メモを保存')).toBeDisabled()
  await fits(page)
  await byName(page, '19:12着').click()
  await expect(page.locator('.ticket')).toContainText('19:35')
  await byName(page, '20:42着').click()
  await byName(page, 'スープとパン').click()
  await expect(page.locator('.ticket')).toContainText('¥39,600')
  const memo = await save(page, '旅程メモを保存', 'tomachi-friday', [
    '4月23日（金）',
    '20:50',
    '21:05',
    'スープとパン',
    '11:15',
    '¥39,600',
    '予約は行われていません',
  ])
  expect(memo).not.toContain('19:12')
  await byName(page, '持ち込み').click()
  await expect(page.locator('.ticket')).toContainText('¥36,000')
  await fits(page)
})
test('かさね製陶　選んだ型と数量を初回と補充で比較し、入力の不備や送料を確かめる', async ({
  page,
  isMobile,
}) => {
  await open(page, 'kasane')
  const pager = byName(page, '次のカップ')
  if (isMobile) await pager.tap()
  else await pager.click()
  await expect(page.locator('.merch-photo img')).toHaveAttribute('data-photo', 'steep')
  await expect(page.locator('.invoice-head')).toContainText('K-02')
  await page.getByText('初回に2型を6客ずつ注文できますか？', { exact: true }).click()
  await expect(page.locator('#range details[open]')).toContainText('一つの型ごと')
  await page.getByRole('button', { name: /K-03 で試算/ }).click()
  await expect(page.locator('.invoice-head')).toContainText('丸小')
  await byName(page, 'K-01').click()
  await expect(byName(page, '1客減らす')).toBeDisabled()
  await expect(page.locator('.breakdown')).toContainText('¥880')
  await byName(page, '1客増やす').click()
  await expect(page.locator('.totals')).toContainText('¥22,880')
  await expect(page.locator('.breakdown')).toContainText('無料')
  await byName(page, '補充（1客〜）').click()
  await expect(page.getByRole('spinbutton')).toHaveValue('1')
  await expect(page.locator('.totals')).toContainText('¥2,640')
  const input = page.getByRole('spinbutton')
  for (const value of ['61', '2.5', '0', '']) {
    await input.fill(value)
    await expect(page.locator('#quote').getByRole('alert')).toContainText('1〜60客の整数')
    await expect(byName(page, '両方の試算を保存')).toBeDisabled()
  }
  await byName(page, '初回（12客〜）').click()
  await expect(input).toHaveValue('13')
  await expect(byName(page, '両方の試算を保存')).toBeDisabled()
  await byName(page, '補充の数量を修正する').click()
  await input.fill('1')
  await save(page, '両方の試算を保存', 'kasane-estimate', [
    'K-01',
    '13客',
    '送料 ¥0',
    '¥22,880',
    '1客',
    '¥2,640',
    '約2週間',
    '発注や送信は行っていません',
  ])
  await fits(page)
})
test('岬野鍛造所　研修から質問を引き継ぎ、見学だけのメモを保存できる', async ({ page, isMobile }) => {
  await open(page, 'misakino')
  await expect(byName(page, '見学メモを保存')).toBeDisabled()
  const phase = byName(page, '31 — 60日')
  if (isMobile) await phase.tap()
  else await phase.click()
  await expect(page.locator('.job-task')).toContainText('仕上げの補助')
  await page.locator('.job-task button').click()
  await expect(page.locator('.ask button[aria-pressed=true]')).toHaveCount(1)
  await byName(page, '61 — 90日').click()
  await page.locator('.job-task button').click()
  await byName(page, '4月21日（水）').click()
  await expect(page.getByRole('status')).toContainText('質問 2件')
  await page.locator('.ask button').last().click()
  await expect(page.locator('.job-task button')).toHaveAttribute('aria-pressed', 'false')
  const memo = await save(page, '見学メモを保存', 'misakino-visit', [
    '4月21日（水）',
    '09:30',
    '10:15',
    '音や暑さ',
    '月給23万円',
    '応募は行われていません',
  ])
  expect(memo).not.toContain('90日を過ぎた後')
  await page.locator('.ask button[aria-pressed=true]').click()
  await expect(byName(page, '見学メモを保存')).toBeDisabled()
  await fits(page)
})
test('カテゴリから部品、根拠、共用部品と完成サイトを往復する', async ({ page, isMobile }) => {
  await page.goto('./')
  await page.getByRole('link', { name: '部品ライブラリ', exact: true }).click()
  const category = page.getByRole('combobox', { name: '部品カテゴリ' })
  if (isMobile) await category.selectOption('sections')
  else await page.locator('nav[aria-label="部品カテゴリ"] a[href$="/sections/"]').click()
  await page.getByRole('searchbox').fill('補充')
  await expect(page.locator('a[data-part=SupplyQuote]')).toBeVisible()
  await page.locator('a[data-part=SupplyQuote]').click()
  await expect(page.locator('h1')).toHaveText('初回と補充の見積もり')
  await byName(page, '操作後').click()
  await expect(page.locator('[data-preview] img')).toHaveAttribute('src', /kasane-action.jpg$/)
  await expect(page.getByRole('link', { name: /品番カード/ }).first()).toHaveAttribute(
    'href',
    /section\/CupRange\/$/,
  )
  const [example] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByRole('link', { name: '使用箇所を開く' }).click(),
  ])
  await expect(example).toHaveURL(/work\/kasane\/#quote/)
  await fits(example)
  await example.close()
  await page.locator('aside a[href$="/ChoiceGroup/"]').click()
  await expect(page.locator('aside a[href$="/SupplyQuote/"]')).toBeVisible()
  await fits(page)
})
test('設計図で依頼の背景と技術を行き来し、同じ条件で判定を比較する', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('link', { name: '設計図', exact: true }).click()
  await expect(page).toHaveURL(/approach\.html$/)
  await expect(page.locator('#result')).toContainText('送迎の対象外')
  await byName(page, '20:42着').click()
  await expect(page.locator('#result')).toContainText('39,600')
  await byName(page, '技術とデータ').click()
  await expect(page.locator('#sections')).toContainText('StayPlanner')
  await expect(page.locator('#scope')).toContainText('ChoiceGroup')
  await page.getByRole('combobox', { name: '設計図の依頼' }).selectOption('kasane')
  await expect(page.locator('#result')).toContainText('送料 ¥880')
  await byName(page, '初回 13客').click()
  await expect(page.locator('#result')).toContainText('送料 ¥0')
  await fits(page)
  await page.reload()
  await expect(page.locator('#sections')).toContainText('SupplyQuote')
  await byName(page, '依頼と設計').click()
  await page.getByRole('combobox', { name: '設計図の依頼' }).selectOption('misakino')
  await byName(page, '質問 1件').click()
  await expect(page.locator('#result')).toContainText('4月21日')
  await page.getByRole('link', { name: '使った部品' }).click()
  await expect(page.locator('h1')).toHaveText('見学日の質問メモ')
  await fits(page)
})
