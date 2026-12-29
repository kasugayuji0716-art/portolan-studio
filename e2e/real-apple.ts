import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { recordingSchema, assemble } from '../src/core/proposal'
import { samples } from '../src/core/catalog'

// Only invoked via the explicit local run. Uses the real executable, model and API.
test('端末内モデルの出力を両画面で測り、承認したHTMLを開く', async ({
  page,
  baseURL,
  isMobile,
}, info) => {
  test.setTimeout(90000)
  expect(baseURL).toBe('http://localhost:5176/')
  const external: string[] = []
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (url.protocol.startsWith('http') && url.origin !== 'http://localhost:5176')
      external.push(url.origin)
  })
  await page.goto('./')
  const action = (name: string) => page.getByRole('button', { name, exact: true }).click()
  if (isMobile) await action('依頼・編集')
  const index = isMobile ? 1 : 0
  await page.getByLabel('サンプルを選択').selectOption(String(index))
  await page.getByLabel('生成方式').selectOption('apple')
  const response = page.waitForResponse((r) => r.url() === 'http://localhost:5176/api/plan/on-device', {
    timeout: 70000,
  })
  await action('構成を生成')
  const result = await response
  const data = await result.json()
  expect(result.status(), data.error).toBe(200)
  const record = recordingSchema.parse(data)
  expect(record.brief).toEqual(samples[index])
  const plan = assemble(record.brief, record.proposal)
  await expect(page.frameLocator('.surface iframe').locator('h1')).toHaveText(plan.blocks[0].title)
  await action('レイアウトを検証')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('Mac で生成した AI 案')
  await expect(dialog.locator('.results .done')).toHaveCount(2)
  await action('v2 を承認')
  const output = page.waitForEvent('download')
  await action('HTML を保存')
  const path = info.outputPath('on-device.html')
  await (await output).saveAs(path)
  const file = await page.context().newPage()
  await file.goto(pathToFileURL(path).href)
  await expect(file.locator('#hero h1')).toHaveText(record.proposal.headline)
  await expect(file.locator('#hero a')).toHaveText(plan.action)
  if (isMobile) await expect(file.locator('#pricing')).toContainText('3,500円')
  await file.close()
  const log = page.waitForEvent('download')
  await action('記録を保存')
  const job = JSON.parse(await readFile(await (await log).path(), 'utf-8'))
  expect(job).toMatchObject({ source: 'apple', recording: record, approved: 2, revision: 2 })
  expect(external).toEqual([])
  console.log(record.brief.name, record.elapsedMs + ' ms', plan.blocks.map((b) => b.kind).join(', '))
})
