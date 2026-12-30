import { entries } from '../../registry/v6/catalog'
import { demoIds } from '../../studio/src/demoIds'
import { chromium, type Page } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import { offline, origin } from '../next/browser'
import { getJson } from './proposal'
import stock from '../../registry/v4/index.json'
import { json } from './stock'

const widths = [
  320, 375, 390, 460, 476, 620, 701, 768, 791, 911, 1001, 1024, 1101, 1161, 1191, 1281, 1440, 1920,
]
const artifacts = '.artifacts/v6/screens-' + Date.now()
const connect = await offline()
const problems = new Set<string>()
const browser = await chromium.launch({ channel: 'chrome' })
const jobs = (getJson('works/trace.json') as { jobs: { id: string }[] }).jobs
const surfaces = [
  ...['home', 'guide', 'afternoon'].map((id) => ({
    path: '#preview/' + id,
    selector: '.screen img[src*="' + id + '-desktop"]',
  })),
  { path: 'library/', selector: 'a[data-part]' },
  {
    path: 'library/?demo=1',
    selector: 'a[data-part]:first-child:nth-last-child(' + demoIds.length + ')',
  },
  ...Object.keys(stock.categories).map((g) => ({
    path: 'library/category/' + g + '/',
    selector: 'a[data-part]',
  })),
  ...entries.map((id) => ({
    path: 'library/section/' + id + '/',
    selector: '[data-preview="' + id + '"]',
  })),
  ...stock.parts.map((p) => ({
    path: 'library/' + p.id + '/',
    selector: '[data-preview="' + p.id + '"]',
  })),
  ...demoIds.map((id) => ({
    path: 'library/' + id + '/',
    selector: '[data-preview="' + id + '"]',
    live: id,
  })),
  ...jobs.map((j) => ({ path: 'record/' + j.id + '/', selector: '.record-view' })),
  ...['overview', 'tech', 'why', 'parts'].map((s) => ({
    path: 'architecture.html#' + s,
    selector: '#' + s,
  })),
] as { path: string; selector: string; live?: string }[]
const pictures: Record<string, string> = {
  '#preview/home': 'studio',
  'record/layout/': 'validation',
  'library/': 'stock',
  'library/TimeSlot/': 'slot',
  'library/category/actions/': 'actions',
  'architecture.html#overview': 'architecture',
  'architecture.html#parts': 'map',
}
async function inspect(page: Page) {
  return page.evaluate(() => {
    const d = document.documentElement,
      faults: string[] = []
    const items = [...document.querySelectorAll<HTMLElement>('button,a,summary,select,input')].filter(
      (n) => n.checkVisibility() && !n.classList.contains('skip'),
    )
    if (d.scrollWidth > d.clientWidth + 1) faults.push('画面幅 ' + d.scrollWidth)
    // Keep the browser function standalone when tsx preserves function names.
    const [title] = [
      (n: HTMLElement) => (n.getAttribute('aria-label') || n.innerText || n.className).slice(0, 22),
    ]
    for (const [k, el] of items.entries()) {
      const box = el.getBoundingClientRect()
      if (box.left < -1 || box.right > d.clientWidth + 1) faults.push('画面外 ' + title(el))
      if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth && el.tagName !== 'SELECT')
        faults.push('欠け ' + title(el))
      for (const other of items.slice(k + 1)) {
        if (el.contains(other) || other.contains(el)) continue
        const r = other.getBoundingClientRect()
        if (
          Math.min(box.right, r.right) - Math.max(box.left, r.left) > 1 &&
          Math.min(box.bottom, r.bottom) - Math.max(box.top, r.top) > 1
        )
          faults.push('重なり ' + title(el) + ' / ' + title(other))
      }
    }
    for (const img of document.images)
      if (!img.hasAttribute('alt') || !img.naturalWidth) faults.push('画像 ' + img.alt)
    return faults
  })
}
try {
  const page = await browser.newPage({
    locale: 'ja-JP',
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  })
  await mkdir(artifacts, { recursive: true })
  const errors = await connect(page)
  for (const { path, selector, live } of surfaces) {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(origin + path)
    await page.locator(selector).first().waitFor({ timeout: 6000 })
    if (live) {
      await page.getByRole('button', { name: '動作を試す' }).click()
      await page.locator('[data-live="' + live + '"]').waitFor()
    }
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all(
        [...document.images].map((i) => {
          i.loading = 'eager'
          return i.decode()
        }),
      )
    })
    for (const width of widths) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 960 })
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r(true))))
      const findings = await inspect(page)
      if (findings.length)
        problems.add(width + ' ' + path + (live ? ' live ' : ' ') + findings.join('/'))
      if (pictures[path] && [1440, 390].includes(width)) {
        await page.evaluate(
          () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
        )
        await page.screenshot({
          path: artifacts + '/' + pictures[path] + (live ? '-live' : '') + '-' + width + '.jpg',
          type: 'jpeg',
          quality: 92,
          fullPage: path !== 'library/',
        })
      }
    }
  }
  for (const err of errors) problems.add(err)
  const report = {
    browser: browser.version(),
    states: surfaces.length,
    widths,
    total: widths.length * surfaces.length,
    issues: [...problems],
  }
  await writeFile(artifacts + '/results.json', json(report))
  console.log(artifacts, '検査数', report.total, '問題', report.issues)
  if (problems.size) process.exitCode = 1
} finally {
  await browser.close()
}
