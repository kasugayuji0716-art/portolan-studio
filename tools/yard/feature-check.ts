import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { sha } from '../edition/astra'
import { ready } from '../edition/browser'
import { mockOrigin, sizes, inspectScreen } from './layout'

export async function featureCheck(roots: string[], record: string) {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-gpu'] })
  const results = []
  await mkdir(record, { recursive: true })
  try {
    for (const viewport of sizes) {
      const snapshots: string[] = []
      const issues: string[] = []
      let count = 0,
        height = 0
      for (const [i, root] of roots.entries()) {
        const page = await browser.newPage({
          viewport,
          locale: 'ja-JP',
          isMobile: viewport.width < 600,
          hasTouch: viewport.width < 600,
          serviceWorkers: 'block',
          reducedMotion: 'reduce',
        })
        const { domain, errors } = await mockOrigin(page, root)
        await ready(page, domain + '/afternoon/')
        const info = await inspectScreen(page)
        height = info.height
        issues.push(...info.issues)
        const shot = await page.screenshot({ fullPage: true, animations: 'disabled' })
        await writeFile(join(record, 'afternoon-' + viewport.width + '-' + i + '.png'), shot)
        snapshots.push(sha(shot))
        const rows = page.locator('.af-row')
        count = await rows.count()
        const first = rows.first()
        if (count !== 3 || (await first.getAttribute('data-choice')) !== '0-glass-1430/0-wood-1515')
          throw Error('徒歩順が異なります。')
        await page.getByRole('button', { name: '開始が早い順' }).click()
        if ((await first.getAttribute('data-choice')) !== '0-clay-1220/0-wood-1310')
          throw Error('開始順が異なります。')
        await page.getByRole('button', { name: '徒歩が短い順' }).click()
        await first.locator('.af-pick button').click()
        await page.locator('dialog[open]').waitFor()
        issues.push(...(await inspectScreen(page)).issues)
        if (!(
          (await page.locator('.oy-subtotal').innerText()).includes('600円') &&
          (await page.locator('.oy-transfer').innerText()).includes('徒歩 4分')
        ))
          issues.push('追加結果不一致')
        await page.getByRole('button', { name: '閉じる', exact: true }).click()
        await page.evaluate(() => window.scrollTo(0, 0))
        const failed = rows.nth(1)
        if (!(await failed.locator('.af-pick').innerText()).includes('今のプランを残しています。'))
          issues.push('競合を検知できません')
        await failed.locator('.af-pick button').click()
        if ((await page.locator('.oy-stop').count()) !== 2) issues.push('競合後の件数不一致')
        const selected = await page.evaluate(() => localStorage.getItem('open-yard:2030:v1'))
        if (selected !== JSON.stringify(['0-glass-1430', '0-wood-1515']))
          issues.push('元の予定を失いました')
        issues.push(...errors)
        await page.close()
      }
      if (new Set(snapshots).size !== 1) issues.push('分解前後で表示が一致しません')
      results.push({
        page: 'afternoon',
        width: viewport.width,
        height,
        count,
        issues: [...new Set(issues)],
        png: snapshots[0],
        compared: snapshots.slice(1),
      })
    }
    return { browser: browser.version(), renderer: 'chrome --disable-gpu', results }
  } finally {
    await browser.close()
  }
}
