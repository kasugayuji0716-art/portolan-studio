import { chromium, type Page } from '@playwright/test'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { getJson } from './proposal'
import { tree } from './seal'
import { json } from './stock'

const widths = [
  320, 375, 390, 460, 476, 620, 701, 768, 791, 911, 1001, 1024, 1101, 1161, 1191, 1281, 1440, 1920,
]
const origin = 'https://preview.invalid/'
const artifacts = '.artifacts/v5/screens-' + Date.now()
const output = await tree('release')
const mime: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
}
const problems = new Set<string>()
const browser = await chromium.launch({ channel: 'chrome' })
const jobs = (getJson('works/trace.json') as { jobs: { id: string }[] }).jobs
const parts = (getJson('registry/v3/index.json') as { parts: { id: string }[] }).parts
const surfaces = [
  ...['home', 'guide', 'afternoon'].map((id) => ({
    path: '#preview/' + id,
    selector: '.screen img[src*="' + id + '-desktop"]',
  })),
  ...[...parts, { id: 'CourseCompare' }].map((p) => ({
    path: '#library/' + p.id,
    selector: '.piece-top h2',
    value: p.id,
  })),
  ...jobs.map((j) => ({ path: '#studio/' + j.id, selector: '.record-view', value: j.id })),
  ...['overview', 'tech', 'why'].map((s) => ({ path: 'architecture.html#' + s, selector: '#' + s })),
] as { path: string; selector: string; value?: string }[]
const pictures: Record<string, string> = {
  '#preview/home': 'studio',
  '#studio/layout': 'validation',
  '#library/CourseCompare': 'stock',
  'architecture.html#overview': 'architecture',
}
async function inspect(page: Page) {
  return page.evaluate(() => {
    const d = document.documentElement,
      faults: string[] = []
    const items = [...document.querySelectorAll<HTMLElement>('button,a,summary,select')].filter(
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
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url())
    const key = url.pathname.slice(1) || 'index.html'
    if (url.origin + '/' !== origin || !Object.hasOwn(output, key)) {
      problems.add('未登録の参照先 ' + key)
      return route.abort()
    }
    await route.fulfill({ body: await readFile('release/' + key), contentType: mime[extname(key)] })
  })
  page.on('console', (m) => {
    if (m.type() === 'error') problems.add(m.text().slice(0, 160))
  })
  page.on('pageerror', (m) => problems.add(m.message.slice(0, 160)))
  for (const { path, selector, value } of surfaces) {
    await page.goto(origin + path)
    await page.locator(selector).waitFor({ timeout: 4800 })
    if (value)
      await page.waitForFunction((v) => document.querySelector('select')?.value === v, value, {
        timeout: 4800,
      })
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map((i) => i.decode()))
    })
    for (const width of widths) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 960 })
      const findings = await inspect(page)
      if (findings.length) problems.add(width + ' ' + path + ' ' + findings.join('/'))
      if (pictures[path] && [1440, 390].includes(width)) {
        await page.evaluate(
          () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
        )
        await page.screenshot({
          path: artifacts + '/' + pictures[path] + '-' + width + '.jpg',
          type: 'jpeg',
          quality: 92,
          fullPage: true,
        })
      }
    }
  }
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
