import { basename, join } from 'node:path'
import { writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { getJson, approveProposal } from '../yard/proposal'
import { options } from '../../registry/v3.1/choices'
import { visits } from '../../registry/v3/plan'
import { data } from '../yard/compile'
import { ready, viewports } from '../edition/browser'
import { inspectScreen } from '../yard/layout'
import { offline } from './browser'
import { writeDraft } from './draft'
import { json } from '../yard/stock'

// Controlled change to a stored response. Never call a model or modify the public default.
const prior = approveProposal(getJson('works/afternoon/answer.json'))
const test = {
  ...prior,
  candidate: null,
  story: {
    ...prior.story,
    heading: ['午後二時の、', '工房めぐり。'],
    tone: 'fire',
    title: '午後二時以降の特集',
    sort: 'start',
    lead: '午後二時以降に始まる見学と体験を、一軒ずつ選びました。',
  },
  match: { ...prior.match, starts: '14:00' },
}
const output = await writeDraft(test)
const folder = join('.artifacts/v6', basename(output))
const mount = '/' + basename(output) + '/'
const connect = await offline(output, mount)
const browser = await chromium.launch({ channel: 'chrome' })
const { ops } = data()
const before = options(visits(ops), ops, prior.match).length
const results = []
try {
  for (const viewport of viewports) {
    const page = await browser.newPage({
      locale: 'ja-JP',
      viewport,
      isMobile: viewport.width < 600,
      hasTouch: viewport.width < 600,
      reducedMotion: 'reduce',
    })
    const errors = await connect(page)
    await ready(page, 'https://preview.invalid' + mount + 'open-yard/afternoon/')
    const count = await page.locator('.af-row').count()
    const report = await inspectScreen(page)
    const title = await page.locator('h1').textContent()
    if (count !== 2 || before !== 3 || title !== test.story.heading.join(''))
      throw Error('変更した条件の反映に失敗')
    await page.screenshot({
      path: join(folder, viewport.width + '.jpg'),
      fullPage: true,
      animations: 'disabled',
    })
    await page.locator('.af-pick button').first().click()
    await page.locator('dialog').waitFor({ timeout: 5000 })
    const selected = await page.locator('.oy-stop').count()
    if (report.issues.length || errors.length || selected !== 2)
      throw Error('操作または表示の不一致 ' + report.issues.join('/') + errors.join('/'))
    results.push({ width: viewport.width, before, count, title, selected, issues: report.issues })
    await page.close()
  }
  await writeFile(
    join(folder, 'evidence.json'),
    json({ source: 'edited-fixture', modelCalls: 0, browser: browser.version(), results }),
  )
  console.log(folder, results)
} finally {
  await browser.close()
}
