import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { createHash } from 'node:crypto'
import { button, capture, click, panel, ready, site, pick, noOverflow } from './support'
import { registryURL, libraryDigest } from '../src/director/registry'
import { model } from '../src/director/contracts'
import { briefOf, cases, matchRecording, replay } from '../src/director/replay'
const live = !!process.env.STUDIO_URL
const failures = new WeakMap<Page, string[]>()
test.beforeEach(async ({ page: p, baseURL }) => {
  const errors: string[] = []
  failures.set(p, errors)
  const origin = new URL(baseURL!).origin
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 150))
  })
  p.on('request', (req) => {
    if (!/^https?:/.test(req.url())) return
    const url = new URL(req.url())
    if (
      req.method() !== 'GET' ||
      url.search.includes('依頼') ||
      url.pathname.includes('/api/') ||
      (url.origin !== origin &&
        ![registryURL + 'library.json', registryURL + 'surface.css'].includes(req.url()))
    )
      errors.push('Unexpected ' + req.method() + ' ' + req.url())
  })
  await p.goto('./')
  await ready(p, 1)
  await expect(site(p).locator('h1')).toContainText('灯台')
})
test.afterEach(async ({ page }) => expect(failures.get(page)).toEqual([]))

test('prompt → price change → create → stock → reuse → approve → offline HTML', async ({
  page: p,
}, info) => {
  await noOverflow(p)
  await capture(p, 'builder')
  await click(p, 'PC')
  await expect(site(p).locator('html')).toHaveJSProperty('clientWidth', 1200)
  await click(p, 'スマホ')
  await expect(site(p).locator('html')).toHaveJSProperty('clientWidth', 390)
  if (info.project.name === 'desktop') await click(p, 'PC')
  await click(p, '拡大表示')
  await expect(p.locator('.top')).toBeHidden()
  await click(p, '通常表示')
  await panel(p)
  const input = p.locator('#request')
  await input.fill((await input.inputValue()).replace('2,400', '3,100').replace('1,200', '900'))
  await expect(button(p, '設計を再生')).toBeEnabled()
  await click(p, '設計を再生')
  await ready(p, 2)
  await expect(site(p).locator('#part-3')).toContainText('3,100円')
  await panel(p)
  await click(p, '親子の合計料金を比べたい')
  await ready(p, 3)
  const fares = site(p).locator('[data-part="party-fares"]')
  await expect(fares).toBeInViewport()
  await expect(fares.locator('.option:visible')).toContainText('4,000円')
  await fares.locator('.choice').last().click()
  await expect(fares.locator('.option:visible')).toContainText('8,000円')
  await capture(p, 'change')
  await click(p, '判断の根拠')
  await expect(p.locator('.choices-list')).toContainText('新規設計')
  await expect(p.locator('.registry-line')).toContainText(
    live ? 'GitHub の正本と照合済み' : 'ローカル版',
  )
  await capture(p, 'compare')
  await p.locator('.decision').nth(1).getByText('表示位置へ').click()
  await expect(fares).toBeInViewport()
  await panel(p)
  await click(p, '別の企画でこの部品を使う')
  await ready(p, 4)
  await expect(site(p).locator('h1')).toContainText('夕陽')
  await expect(fares.locator('.option:visible')).toContainText('9,600円')
  await click(p, '判断の根拠')
  await expect(p.locator('.choices-list')).toContainText('ストックから再利用')
  await click(p, 'サイト生成')
  await expect(site(p).locator('#hero')).toBeVisible()
  await site(p).locator('#hero .action').click()
  await expect(site(p).locator('#cta')).toBeInViewport()
  await site(p).locator('#cta summary').click()
  await expect(site(p).locator('details.finish p')).toContainText('架空')
  await click(p, '承認・書き出し')
  await expect(button(p, 'HTML を保存')).toHaveCount(0)
  await click(p, 'v4 を承認')
  await capture(p, 'review')
  const [log] = await Promise.all([p.waitForEvent('download'), click(p, '記録を保存')])
  const record = JSON.parse(await readFile(await log.path(), 'utf8'))
  expect(record.approved).toBe(4)
  expect(record.origin).toBe('recorded')
  expect(record.registry.hash).toEqual(libraryDigest)
  expect(record.result.directive.model).toEqual(model)
  expect(record.result.usedStock).toEqual(['party-fares'])
  expect(record.reports.mobile.choices).toBe(3)
  const [download] = await Promise.all([p.waitForEvent('download'), click(p, 'HTML を保存')])
  const html = await readFile(await download.path(), 'utf8')
  expect(createHash('sha256').update(html).digest('hex')).toBe(record.hash)
  expect(html).toContain('data:image/jpeg;base64,')
  expect(html).not.toMatch(/<script|https?:|<form/i)
  const local = await p.context().newPage()
  const remote: string[] = []
  local.on('request', (r) => {
    if (/^https?:/.test(r.url())) remote.push(r.url())
  })
  expect(download.suggestedFilename()).toBe('portolan-v4.html')
  const saved = info.outputPath(download.suggestedFilename())
  await download.saveAs(saved)
  await local.goto(pathToFileURL(saved).href)
  await expect(local.locator('h1')).toContainText('夕陽')
  await local.locator('.choice').last().click()
  await expect(local.locator('.option:visible')).toContainText('13,200円')
  expect(
    await local.evaluate(() => Array.from(document.images, (i) => i.naturalWidth > 0).every(Boolean)),
  ).toBe(true)
  expect(remote).toEqual([])
  await local.close()
  await click(p, '閉じる')
  await p.reload()
  await ready(p, 1)
  await click(p, 'ライブラリ')
  await expect(p.locator('.library-info')).toContainText('ストック 1 件')
  await expect(p.locator('.component').first()).toContainText('人数別の合計料金')
})

test('mobile overflow blocks approval, records retry and restores an earlier version with no approval', async ({
  page: p,
}) => {
  await click(p, '承認・書き出し')
  await click(p, 'v1 を承認')
  await click(p, '閉じる')
  await click(p, '実行状況を開く')
  await click(p, '不具合を再現')
  await expect(p.locator('.check-result').last()).toContainText('67 px 超過')
  await expect(p.locator('.check-result').first()).toContainText('合格')
  await expect(button(p, '承認・書き出し')).toHaveCount(0)
  await capture(p, 'console')
  await click(p, '同じ版で再試行')
  await expect(p.locator('.pagehead')).toContainText('検証 2 回')
  await expect(p.locator('.check-result').last()).toContainText('67 px 超過')
  await click(p, '正本に戻して再検証')
  await expect(p.locator('.check-result').last()).toContainText('修正後の超過 0 px')
  await expect(button(p, '承認・書き出し')).toBeEnabled()
  await click(p, '版履歴')
  await click(p, 'v1')
  await click(p, 'v1 を復元')
  await ready(p, 4)
  await click(p, '承認・書き出し')
  await expect(button(p, 'v4 を承認')).toBeEnabled()
  await expect(button(p, 'HTML を保存')).toHaveCount(0)
  await click(p, '修正を依頼')
  await expect(p.locator('#request')).toBeVisible()
  await expect(p.getByLabel('現在の案を引き継ぐ')).toBeChecked()
  await click(p, '現在の依頼に戻す')
})

test('rebuilds an extracted example, stores only the structure, reuses it and adds a missing part', async ({
  page: p,
}) => {
  await click(p, 'ライブラリ')
  await click(p, '参考サイトを追加')
  await click(p, '自作の見本を読み込む')
  await click(p, '構造を抽出')
  await expect(p.locator('dialog pre')).toContainText('article(img,time,h2,details(summary,p))')
  await expect(p.locator('dialog pre')).not.toContainText('朝の木立')
  await capture(p, 'source')
  await click(p, '写真教室の設計を再生')
  await ready(p, 2)
  const cards = site(p).locator('[data-part="slot-photo-tips"]')
  await expect(cards.locator('img')).toHaveCount(2)
  await cards.locator('summary').first().click()
  await expect(cards.locator('details p').first()).toBeVisible()
  await expect(cards.locator('details p').last()).toBeHidden()
  await capture(p, 'generated')
  await click(p, '判断の根拠')
  await expect(p.locator('.choices-list')).toContainText('参考から再構成')
  await expect(p.locator('.choices-list')).toContainText('山の手帖')
  await click(p, 'サイト生成')
  await panel(p)
  await click(p, '野鳥観察会で再利用する')
  await ready(p, 3)
  await expect(cards).toContainText('昼の回')
  await site(p).locator('.choice').last().click()
  await expect(site(p).locator('.option:visible')).toContainText('前回の観察ノート')
  const saved = await p.evaluate(() => localStorage.getItem('portolan-recipes-v1')!)
  expect(JSON.parse(saved)).toHaveLength(2)
  expect(saved).not.toMatch(/朝の木立|岬の写真教室|森の聴き歩き|参加費|3,200|1,600/)
  await click(p, '判断の根拠')
  await expect(p.locator('.choices-list')).toContainText('ストックから再利用')
  await expect(p.locator('.choices-list')).toContainText('新規設計')
  await click(p, 'ライブラリ')
  await expect(p.locator('.library-info')).toContainText('ストック 2 件')
  await click(p, '参考元 11')
  await expect(p.locator('.ref-card')).toHaveCount(11)
  await p.getByRole('searchbox').fill('山の手帖')
  await expect(p.locator('.ref-card')).toHaveCount(1)
})

test('exercises all stock examples, library browsing, preview and component export', async ({
  page: p,
}) => {
  await panel(p)
  await click(p, '依頼例を選ぶ')
  await expect(p.locator('.sample-list button')).toHaveCount(8)
  await noOverflow(p)
  await click(p, '閉じる')
  await pick(p, '珈琲焙煎')
  await site(p).locator('.choice').last().click()
  await expect(site(p).locator('.option:visible')).toContainText('4,200円')
  await site(p).locator('.qa summary').first().click()
  await expect(site(p).locator('.qa details p').first()).toBeVisible()
  await panel(p)
  await click(p, '陶芸の2コースにも応用')
  await ready(p, 3)
  await expect(site(p).locator('h1')).toContainText('土')
  await click(p, '判断の根拠')
  await expect(p.locator('.choices-list')).toContainText('ストックから再利用')
  await click(p, 'サイト生成')
  await pick(p, 'ガラス工房')
  const process = site(p).locator('[data-part="craft-steps"]')
  await process.locator('summary').nth(1).click()
  await expect(process.locator('details[open] img')).toBeVisible()
  await pick(p, '森林散策')
  await expect(site(p).locator('[data-part="weather-pair"]')).toContainText('雨')
  await pick(p, '親子の料金')
  await click(p, 'ライブラリ')
  await expect(p.locator('.library-info')).toContainText('ストック 4 件')
  await expect(p.locator('.component .canvas iframe')).toHaveCount(14)
  await capture(p, 'library')
  await p.getByRole('searchbox').fill('GOV.UK')
  await expect(p.locator('.component').first()).toContainText('体験コースの切り替え')
  await click(p, '体験コースの切り替えを試す')
  await p.frameLocator('dialog iframe').locator('.choice').nth(1).click()
  await expect(p.frameLocator('dialog iframe').locator('.option:visible')).toContainText('4,200')
  const [json] = await Promise.all([p.waitForEvent('download'), click(p, '定義 JSON')])
  expect(JSON.parse(await readFile(await json.path(), 'utf8')).basis).toBe('uk-tabs')
  const [html] = await Promise.all([p.waitForEvent('download'), click(p, '部品 HTML を保存')])
  expect(await readFile(await html.path(), 'utf8')).toContain('data-part="course-switch"')
  await click(p, '閉じる')
  await click(p, '実写 15')
  await expect(p.locator('.photo-card')).toHaveCount(15)
  await click(p, '参考元 10')
  await p.getByRole('searchbox').fill('Tabs')
  await p.locator('.ref-card summary').click()
  await expect(p.locator('.ref-card pre')).toContainText('ul(')
  await click(p, '再利用例を開く')
  await ready(p)
  await expect(site(p).locator('h1')).toContainText('一杯')
})

test('free input, inert HTML, matched ticket, malformed and novel imported response', async ({
  page: p,
}) => {
  await click(p, 'ライブラリ')
  await click(p, '参考サイトを追加')
  await p.getByLabel('出典 URL').fill('https://example.org/fictional/')
  await p
    .getByLabel('部品の HTML')
    .fill(
      '<section><h2>Original marker</h2><script>unsafe()</script><img src="https://test.invalid/image"><div onclick="unsafe()"><p>Hidden original</p></div></section>',
    )
  await p.getByRole('checkbox').check()
  await click(p, '構造を抽出')
  await expect(p.locator('dialog pre')).toHaveText('section(h2,img,div(p))')
  await click(p, 'この構造で新しい依頼を書く')
  await expect(p.locator('#request')).toBeVisible()
  await p.locator('#request').fill('架空の手仕事展。参考の並びで2つの手法を大きな写真で見せたい。')
  await click(p, 'Astra に依頼')
  await expect(button(p, '連携を開始')).toHaveCount(0)
  await expect(button(p, 'Codex に送信')).toHaveCount(0)
  const [packet] = await Promise.all([p.waitForEvent('download'), click(p, '依頼を保存')])
  const prompt = await readFile(await packet.path(), 'utf8')
  expect(prompt).not.toMatch(/unsafe|example.org|Original marker|test.invalid|Hidden original/)
  const context = JSON.parse(prompt.split('\n').at(-1)!)
  const sample = cases.find((c) => c.id === 'pottery')!
  const directive = replay(matchRecording(briefOf(sample))!, [])
  const draft = directive.create[0].recipe
  draft.id = 'test-handwork'
  draft.name = '検証用の制作手法'
  draft.basis = context.requestedReference
  draft.tree = [
    'stack',
    ['intro', 'eyebrow', 'heading', 'body'],
    ['pair', ['each', ['panel', 'media', 'label', 'note', 'text']]],
  ]
  directive.project = '検証用の架空展'
  directive.sections[1].use = draft.id
  const typed = p.locator('dialog textarea')
  await typed.fill(JSON.stringify({ ticket: crypto.randomUUID(), directive }))
  await click(p, '回答を検査して生成')
  await expect(p.locator('dialog [role=alert]')).toContainText('別の依頼')
  await typed.fill(
    JSON.stringify({ ticket: context.ticket, directive: { ...directive, model: 'wrong' } }),
  )
  await click(p, '回答を検査して生成')
  await expect(p.locator('dialog [role=alert]')).toContainText('model')
  expect(await p.evaluate(() => localStorage.getItem('portolan-recipes-v1'))).toBeNull()
  await p
    .getByLabel('回答ファイル')
    .setInputFiles({
      name: 'answer.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({ ticket: context.ticket, directive })),
    })
  await click(p, '回答を検査して生成')
  await ready(p, 2)
  await expect(site(p).locator('[data-part="test-handwork"] img')).toHaveCount(2)
  await click(p, '判断の根拠')
  await expect(p.locator('.pagehead')).toContainText('回答を読込')
  await expect(p.locator('.audit')).toContainText('認証していません')
  await click(p, 'サイト生成')
  await panel(p)
  await click(p, '追加の依頼を書く')
  await p.locator('#request').fill('色合いを変え、会場と参加条件は残してください。')
  await click(p, 'Astra に依頼')
  const updated = JSON.parse((await p.locator('dialog pre').textContent())!.split('\n').at(-1)!)
  expect(updated.previous.project).toBe('検証用の架空展')
  expect(updated.recipes.some((item: { id: string }) => item.id === draft.id)).toBe(true)
})

test('attaching a pinned source preserves the request and all structured constraints', async ({
  page: p,
}) => {
  await panel(p)
  await click(p, '新しい依頼を書く')
  const copy = '海辺の小さな道具店の架空サイト。コースごとの使い方を見比べたい。'
  await p.locator('#request').fill(copy)
  await click(p, '参考元を添える')
  await p.getByRole('searchbox').fill('Tabs')
  await click(p, 'この構造を参考に依頼')
  await expect(p.locator('#request')).toHaveValue(copy)
  await expect(p.locator('.reference-tag')).toContainText('GOV.UK / Tabs')
  await click(p, 'Astra に依頼')
  const ctx = JSON.parse((await p.locator('dialog pre').textContent())!.split('\n').at(-1)!)
  expect(ctx.requestedReference).toBe('uk-tabs')
  expect(ctx.brief).toEqual(copy)
  expect(ctx.references.filter((r: { id: string }) => r.id === 'uk-tabs')).toHaveLength(1)
  await click(p, '閉じる')
  await click(p, '現在の依頼に戻す')
})
test('architecture works offline, switches examples, explains failures and links to the implementation', async ({
  page: p,
}) => {
  const [doc] = await Promise.all([
    p.waitForEvent('popup'),
    p.getByRole('link', { name: '設計図' }).click(),
  ])
  await doc.waitForLoadState('load')
  const assertWidth = async () =>
    expect(await doc.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(
      true,
    )
  await assertWidth()
  await expect(doc.locator('#reason')).toContainText('写真カード')
  await doc.getByRole('button', { name: '野鳥観察会' }).click()
  await expect(doc.locator('#newpart')).toContainText('参加回数')
  await doc.getByRole('button', { name: '親子料金' }).click()
  await expect(doc.locator('#reason')).toContainText('暗算')
  await doc.getByRole('button', { name: '失敗例を見る' }).click()
  await expect(doc.locator('#gate')).toContainText('67 px')
  await doc.getByRole('button', { name: '合格時に戻す' }).click()
  await doc.getByRole('button', { name: 'データフロー' }).click()
  await expect(doc.locator('#tech')).toBeVisible()
  await expect(doc).toHaveURL(/architecture.html#tech$/)
  await assertWidth()
  await doc.getByRole('button', { name: '設計判断と制約' }).click()
  await expect(doc.locator('#why')).toBeVisible()
  await assertWidth()
  await expect(doc.getByRole('link', { name: '実測処理' })).toHaveAttribute('href', /measure.ts$/)
  expect(await doc.locator('script[src],link[rel="stylesheet"],img[src^="http"]').count()).toBe(0)
  await doc.close()
})
