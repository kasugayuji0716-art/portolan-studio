import { test, expect } from '@playwright/test'
import { readFile, writeFile } from 'node:fs/promises'
import { click, panel, ready, site } from './support'
import { cases, briefOf, matchRecording, replay } from '../src/director/replay'
test('file bridge delivers new request and checks a controlled test response without network inference', async ({
  page: p,
}) => {
  await p.goto('./')
  await ready(p)
  await panel(p)
  await click(p, '新しい依頼を書く')
  await p.locator('#request').fill('試験用の町の架空の陶芸工房。道具選びを写真で案内したい。')
  await click(p, 'Astra に依頼')
  await expect(p.locator('dialog .bridge')).toContainText('ローカルのファイル連携')
  await expect(p.getByText('Codex に送信')).toHaveCount(0)
  const prompt = (await p.locator('dialog pre').textContent())!
  const data = JSON.parse(prompt.split('\n').at(-1)!)
  expect(data.ticket).toMatch(/^[a-f0-9-]{36}$/)
  const folder = '.artifacts/astra/' + data.ticket
  await click(p, '連携を開始')
  await expect.poll(async () => readFile(folder + '/brief.txt', 'utf8').catch(() => '')).toBe(prompt)
  const sample = cases.find((c) => c.id === 'pottery')!
  const directive = replay(matchRecording(briefOf(sample))!, [])
  directive.project = '試験用工房'
  directive.sections[0].title = '試験用の案内'
  await writeFile(folder + '/answer.json', JSON.stringify({ ticket: data.ticket, directive }), {
    flag: 'wx',
  })
  await ready(p, 2)
  await expect(site(p).locator('h1')).toHaveText('試験用の案内')
  await click(p, '判断の根拠')
  await expect(p.locator('.pagehead')).toContainText('ローカル連携')
})
test('cancellation leaves the last accepted design intact and enables a new ticket', async ({
  page: p,
}) => {
  await p.goto('./')
  await ready(p)
  await panel(p)
  await click(p, '追加の依頼を書く')
  await p.locator('#request').fill('キャンセルを確認するための架空の依頼です。')
  await click(p, 'Astra に依頼')
  const previous = await p.locator('dialog pre').textContent()
  await click(p, '連携を開始')
  await click(p, 'キャンセル')
  await expect(p.locator('dialog pre')).not.toHaveText(previous!)
  await click(p, '閉じる')
  await click(p, '現在の依頼に戻す')
  if (await p.locator('.close-panel').isVisible()) await click(p, 'パネルを閉じる')
  await ready(p, 1)
  await expect(site(p).locator('h1')).toContainText('灯台')
})
