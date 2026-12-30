import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import { join, basename } from 'node:path'
import { writeDraft } from './draft'
import { getJson } from '../yard/proposal'
import { origin, offline } from './browser'
import { ready } from '../edition/browser'
import { json } from '../yard/stock'
import stock from '../../registry/v4/index.json'

const dest = process.argv.includes('--save')
  ? 'studio/specimens'
  : '.artifacts/v6/specimens-' + Date.now()
// A new part has no thumbnails yet. In that case build just the three event pages first.
const fresh = process.argv.includes('--fresh')
const source = fresh ? await writeDraft(getJson('works/afternoon/answer.json')) : 'studio/out'
const mount = fresh ? '/' + basename(source) + '/' : new URL(origin).pathname
const connect = await offline(source, mount)
const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-gpu'] })
const captured = new Set<string>()
const samples: Record<string, { label: string; file: string }[]> = {}
await mkdir(dest, { recursive: true })
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    locale: 'ja-JP',
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  })
  page.setDefaultTimeout(5000)
  const errors = await connect(page)
  const visit = async (path = '') => ready(page, new URL(mount + 'open-yard/' + path, origin).href)
  const shot = async (id: string, selector: string, label = '実画面') => {
    if (!stock.parts.some((p) => p.id === id)) throw Error('未登録の部品 ' + id)
    const element = page.locator(selector).first()
    const examples = (samples[id] ??= [])
    const file = id + (examples.length ? '-' + examples.length : '') + '.jpg'
    const path = join(dest, file)
    await element.waitFor({ state: 'visible' })
    const box = await element.boundingBox()
    if (!box) throw Error('撮影対象がありません ' + id)
    const scale = box.width > 780 || box.height > 720 ? 'css' : 'device'
    const options = { path, animations: 'disabled' as const, type: 'jpeg' as const, quality: 94 }
    if (id === 'SlideCounter') {
      // The absolutely positioned counter spans the whole photo. Capture the right-aligned number.
      const right = box.x + box.width
      await page.screenshot({
        ...options,
        clip: { x: right - 102, y: box.y - 8, width: 112, height: box.height + 16 },
      })
    } else await element.screenshot({ ...options, scale })
    captured.add(id)
    examples.push({ label, file })
  }
  await visit()
  await shot('YardHeader', '.oy-header')
  await shot('Mark', '.oy-header .oy-mark')
  await shot('SectionNav', '.oy-header nav')
  await shot('Poster', '.oy-poster')
  await shot('PhotoCarousel', '.oy-lead', '金工')
  await shot('SlideCounter', '.oy-number')
  await shot('DateRange', '.oy-dates')
  await shot('IconButton', '.oy-swipe button')
  await shot('CarouselControls', '.oy-swipe')
  await page.locator('.oy-swipe button').last().click()
  await page.locator('.oy-lead img').evaluate((el: HTMLImageElement) => el.decode())
  await shot('PhotoCarousel', '.oy-lead', 'ガラス')
  await page.mouse.move(1, 1)
  await shot('EventRibbon', '.oy-ribbon')
  await shot('Schedule', '#program')
  await shot('ScheduleFilters', '.oy-tabs')
  await shot('ChoiceGroup', '.oy-tabs > div:first-child', '日付')
  await shot('ChoiceGroup', '.oy-tabs > div:last-child', '種類')
  await shot('ActionLink', '.oy-course-link', 'テキスト')
  await shot('PhotoTrigger', '#venue-glass .oy-still', '通常')
  await shot('PhotoLabel', '#venue-glass .oy-bug')
  await shot('VisitCard', '#venue-forge', '通常')
  await shot('TimeSlot', '#venue-forge .oy-slot', '追加')
  await shot('TimeSlot', '#venue-letter .oy-slot', '満席')
  await shot('FirstVisit', '#courses')
  await shot('ActionLink', '.oy-first a', '塗り')
  await shot('FieldGuide', '#info')
  await shot('FactList', '#info dl')
  await shot('SectionHeading', '#info .oy-title')
  await shot('Disclosure', '#info details', '閉じる')
  await page.locator('#info summary').first().click()
  await shot('Disclosure', '#info details', '開く')
  await shot('YardFooter', 'footer')
  await page.locator('.oy-bookmark').click()
  await shot('EmptyState', '.oy-empty')
  await shot('PlanSheet', '.oy-panel-wrap', '未選択')
  await shot('Panel', '.oy-panel-head', '予定表の見出し')
  await page.keyboard.press('Escape')
  await page.locator('#venue-glass .oy-still').click()
  await page.locator('.oy-detail-image').evaluate((el: HTMLImageElement) => el.decode())
  await shot('VisitDetails', '.oy-panel-wrap')
  await shot('Panel', '.oy-panel-head', '詳細の見出し')
  await page.keyboard.press('Escape')
  await page.locator('#venue-forge .oy-slot').first().click()
  await shot('Toast', '.oy-signal.visible')
  await shot('TimeSlot', '#venue-forge .oy-slot', '選択中')
  await shot('TimeSlot', '#venue-forge .oy-slot:nth-child(2)', '入替')
  await shot('TimeSlot', '#venue-glass .oy-slot', '移動不足')
  await shot('TimeSlot', '#venue-forge .oy-hours', '一覧')
  await page.locator('#venue-glass .oy-slot').first().click()
  await shot('Advice', '.oy-advice')
  await shot('VisitCard', '#venue-glass', '移動不足')
  await page.getByRole('button', { name: '11:30の回を追加' }).click()
  await shot('PlanButton', '.oy-bookmark')
  await page.locator('.oy-bookmark').click()
  await shot('PlanSheet', '.oy-panel-wrap', '選択後')
  await shot('PlanTotals', '.oy-subtotal')
  await shot('PlanItem', '.oy-stop')
  await shot('Transfer', '.oy-transfer', '予定表')
  await shot('DownloadButton', '.oy-itinerary .oy-dark')
  await page.keyboard.press('Escape')
  // A separate, empty plan for the two course pages.
  await page.evaluate(() => localStorage.removeItem('open-yard:2030:v1'))
  await visit('guide/')
  await shot('MorningWalk', '.oy-morning')
  await shot('ActionButton', '.oy-route .oy-dark', '塗り')
  await shot('ActionButton', '.oy-visit .oy-text', 'テキスト')
  await shot('JourneyCard', '.oy-visit')
  await shot('TravelNote', '.oy-route-leg')
  await visit('afternoon/')
  await shot('FeatureCover', '.af-lead')
  await shot('CourseCompare', '.af-options')
  await shot('ChoiceGroup', '.af-tools [role=group]', '並べ替え')
  await shot('CoursePair', '.af-row')
  await shot('CourseStop', '.af-stop')
  await shot('PhotoTrigger', '.af-image', '小型')
  await shot('Transfer', '.af-walk', '比較')
  const missing = stock.parts.filter((p) => !captured.has(p.id))
  if (missing.length || errors.length)
    throw Error('不足 ' + missing.map((p) => p.id).join(',') + ' / ' + errors.join(','))
  await writeFile(
    join(dest, '../' + (dest.startsWith('studio/') ? 'samples.json' : dest.split('/').at(-1) + '.json')),
    json(samples),
  )
  console.log(dest, captured.size + '部品', Object.values(samples).flat().length + 'カット')
} finally {
  await browser.close()
}
