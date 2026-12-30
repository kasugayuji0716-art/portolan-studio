import { chromium } from '@playwright/test'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { sizes, inspectScreen, mockOrigin } from '../yard/layout'
import { verifyRelease } from '../yard/seal'
import { json } from '../yard/stock'
import { ready } from '../edition/browser'
import { sha } from '../edition/astra'
import { offline, origin } from './browser'

const { run, v4 } = JSON.parse(await readFile('studio/generated/build.json', 'utf8'))
const baseline = join(run, 'open-yard')
await verifyRelease(baseline)
const folder = process.argv.includes('--draft') ? 'studio/out' : 'release'
const connect = await offline(folder)
const location = join(run, 'parity-' + Date.now())
await mkdir(location, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-gpu'] })
const results = []
try {
  for (const route of ['', 'guide/', 'afternoon/']) {
    for (const viewport of sizes) {
      const label = (route.split('/')[0] || 'event') + '-' + viewport.width
      const mobile = viewport.width < 600
      const read = async (next: boolean) => {
        const page = await browser.newPage({
          viewport,
          isMobile: mobile,
          hasTouch: mobile,
          locale: 'ja-JP',
          reducedMotion: 'reduce',
          serviceWorkers: 'block',
        })
        try {
          const target = next
            ? { domain: origin + 'open-yard', errors: await connect(page) }
            : await mockOrigin(page, baseline)
          await ready(page, target.domain + '/' + route)
          const info = await inspectScreen(page)
          const shot = await page.screenshot({ fullPage: true, animations: 'disabled' })
          await writeFile(join(location, label + (next ? '-next' : '-prior') + '.png'), shot)
          if (next) {
            if (!route) {
              await page.locator('#venue-forge .oy-slot').first().click()
              await page.locator('#venue-glass .oy-slot').first().click()
              await page.locator('.oy-advice').waitFor({ timeout: 4000 })
              // Sticky headers stick to the viewport while the document scrolls. Inspect the whole document at its origin.
              await page.evaluate(() => window.scrollTo(0, 0))
              info.issues.push(...(await inspectScreen(page)).issues)
              await page.getByRole('button', { name: '11:30の回を追加' }).click()
              await page.locator('.oy-bookmark').click()
            } else if (route === 'guide/')
              await page.getByRole('button', { name: 'このコースをプランに追加' }).click()
            else await page.locator('.af-pick button').first().click()
            await page.getByRole('dialog').waitFor({ timeout: 4000 })
            // Sticky headers stick to the viewport while the document scrolls. Inspect the whole document at its origin.
            await page.evaluate(() => window.scrollTo(0, 0))
            info.issues.push(...(await inspectScreen(page)).issues)
            if ((await page.locator('.oy-stop').count()) !== 2) info.issues.push('予定の件数')
          }
          return { png: sha(shot), info: { ...info, issues: [...info.issues, ...target.errors] } }
        } finally {
          await page.close()
        }
      }
      const before = await read(false),
        after = await read(true)
      const match = before.png === after.png
      const issues = [...new Set([...before.info.issues, ...after.info.issues])]
      results.push({
        page: route || 'event/',
        ...after.info,
        issues,
        reference: before.png,
        next: after.png,
        match,
      })
      console.log(label, match ? '全画面一致' : '表示差分', issues.join(' / '))
    }
  }
  await writeFile(join(location, 'results.json'), json({ browser: browser.version(), v4, results }))
  console.log(location)
  if (results.some((r) => r.issues.length || !r.match)) process.exitCode = 1
} finally {
  await browser.close()
}
