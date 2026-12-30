import { chromium, type Page } from '@playwright/test'
import { join } from 'node:path'
import { mkdir } from 'node:fs/promises'
import { mockOrigin } from './layout'
import { ready } from '../edition/browser'
import { supply, writeEdition } from './edition'

const run = '.artifacts/v5/photos-' + Date.now()
const target = process.argv[2] ?? run + '/images'
const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-gpu'] })
const settings = { type: 'jpeg', quality: 91, animations: 'disabled', caret: 'hide' } as const
async function capture(p: Page, id: string, selector?: string) {
  const options = { ...settings, path: join(target, id + '.jpg') }
  await p.mouse.move(0, 0)
  await p.evaluate(async () => {
    await Promise.all([...document.images].map((img) => img.decode()))
  })
  if (selector) {
    const item = p.locator(selector).first()
    await item.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await item.screenshot(options)
  } else await p.screenshot(options)
}
try {
  await mkdir(target, { recursive: true })
  await writeEdition(run + '/site', await supply())
  for (const width of [1440, 390]) {
    const mobile = width === 390
    const form = mobile ? 'mobile' : 'desktop'
    const p = await browser.newPage({
      viewport: { width, height: mobile ? 844 : 900 },
      deviceScaleFactor: mobile ? 2 : 1,
      locale: 'ja-JP',
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion: 'reduce',
    })
    const { domain, errors } = await mockOrigin(p, run + '/site')
    await ready(p, domain + '/')
    await capture(p, 'home-' + form)
    if (!mobile) {
      await capture(p, 'YardHeader', '.oy-header')
      await capture(p, 'FirstVisit', '.oy-first')
      await capture(p, 'FieldGuide', '.oy-info')
      await capture(p, 'YardFooter', '.oy-footer')
      await p.evaluate(() => scrollTo(0, 0))
      await capture(p, 'Poster', '.oy-poster')
      await p.locator('#program .oy-title').evaluate((el) => {
        el.scrollIntoView({ block: 'start' })
        window.scrollBy(0, -22)
      })
      await capture(p, 'Schedule')
    }
    await p.locator('#venue-forge .oy-slot').first().click()
    await p.locator('#venue-glass .oy-slot').first().click()
    await p.locator('.oy-advice').waitFor()
    await p.locator('.oy-signal.visible').waitFor({ state: 'hidden' })
    if (!mobile) await capture(p, 'VisitCard', '#venue-glass')
    await p.locator(mobile ? '#venue-glass' : '.oy-grid').evaluate((el) => {
      el.scrollIntoView({ block: 'start' })
      window.scrollBy(0, -20)
    })
    await capture(p, 'conflict-' + form)
    await p.getByRole('button', { name: '11:30の回を追加' }).click()
    await p.locator('.oy-bookmark').click()
    await p.locator('dialog[open]').waitFor()
    if (!mobile) await capture(p, 'PlanSheet', 'dialog')
    await capture(p, 'plan-' + form)
    await p.getByRole('button', { name: '閉じる', exact: true }).click()
    await p.locator('#venue-forge .oy-still').click()
    await p.locator('dialog[open]').waitFor()
    if (!mobile) await capture(p, 'VisitDetails', 'dialog')
    await p.evaluate(() => localStorage.removeItem('open-yard:2030:v1'))
    await ready(p, domain + '/guide/')
    await capture(p, 'guide-' + form)
    if (!mobile) await capture(p, 'MorningWalk', '.oy-route')
    await ready(p, domain + '/afternoon/')
    await capture(p, 'afternoon-' + form)
    if (!mobile) {
      await p.locator('.af-tools').evaluate((el) => {
        el.scrollIntoView({ block: 'start' })
        window.scrollBy(0, -12)
      })
      await capture(p, 'CourseCompare')
    }
    if (errors.length) throw Error(errors.join(','))
    await p.close()
  }
  console.log(target)
} finally {
  await browser.close()
}
