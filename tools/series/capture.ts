import { chromium, type Page } from '@playwright/test'
import { sha } from '../edition/astra'
import { readFile, mkdir, writeFile, mkdtemp } from 'node:fs/promises'
import { join } from 'node:path'
import { offline, origin } from '../next/browser'
import { outputPaths } from '../../registry/v5/routes'
import { keys } from '../../works/series/briefs'
import { json } from '../yard/stock'

export async function audit(page: Page, verifySite: boolean) {
  return page.evaluate(async (site) => {
    await document.fonts.ready
    const findings: string[] = []
    await Promise.all(
      [...document.images].map((img) => {
        img.loading = 'eager'
        if (!img.hasAttribute('alt')) findings.push('alt missing')
        return img.decode().catch(() => findings.push('画像 ' + img.getAttribute('src')))
      }),
    )
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))
    const root = document.documentElement
    const h1 = document.querySelectorAll('h1')
    if (h1.length !== 1 || h1[0].getBoundingClientRect().top >= innerHeight) findings.push('主見出し')
    if (root.scrollWidth - root.clientWidth > 1) findings.push('横幅 ' + root.scrollWidth)
    for (const heading of document.querySelectorAll<HTMLElement>(
      '.headline span,.pan-title>span:not(.a11y),.signature [data-atom=label]',
    )) {
      const line = Number.parseFloat(getComputedStyle(heading).lineHeight)
      if (heading.getBoundingClientRect().height > line + 2 || heading.getClientRects().length > 1)
        findings.push('改行 ' + heading.innerText)
    }
    const buttons = [...document.querySelectorAll<HTMLElement>('button,summary,a,input')].filter(
      (el) =>
        el.checkVisibility() &&
        !el.closest('dialog:not([open])') &&
        !el.classList.contains('skip') &&
        el.getBoundingClientRect().width > 0,
    )
    for (const el of buttons) {
      const title = (el.getAttribute('aria-label') || el.innerText || el.className || el.tagName).slice(
        0,
        25,
      )
      const r = el.getBoundingClientRect()
      if (r.left < -1 || r.right > root.clientWidth + 1) findings.push('画面外 ' + title)
      if (el.clientWidth && el.scrollWidth - el.clientWidth > 2)
        findings.push('文字欠け ' + title + ' ' + el.scrollWidth + ' / ' + el.clientWidth)
      if (site && r.height < 43.99) findings.push('操作高 ' + title + ' ' + r.height)
      if (site && el.tagName === 'BUTTON' && r.width < 43.99)
        findings.push('操作幅 ' + title + ' ' + r.width)
      for (const other of buttons) {
        if (el === other || el.contains(other) || other.contains(el)) continue
        // A save badge occupies one corner of a photo; the centre and text must remain clickable.
        const o = other.getBoundingClientRect()
        if (
          r.left + r.width / 2 > o.left &&
          r.right - r.width / 2 < o.right &&
          r.top + r.height / 2 > o.top &&
          r.bottom - r.height / 2 < o.bottom &&
          (!el.classList.contains('is-compact') || other.tagName !== 'A')
        )
          findings.push('操作の重なり ' + title)
      }
    }
    for (const pin of document.querySelectorAll<HTMLElement>('.pin button')) {
      const panel = document.querySelector('.pin-note')?.getBoundingClientRect()
      const r = pin.getBoundingClientRect()
      if (panel && panel.left < r.right && panel.bottom > r.top && panel.top < r.bottom)
        findings.push('注釈でピンが隠れる ' + (r.right - panel.left))
    }
    if (site) {
      const labels = [...document.querySelectorAll<HTMLElement>('.signature')].map(
        (e) => e.dataset.recipe,
      )
      if (labels.length !== 2 || new Set(labels).size !== 1) findings.push('組版の反復')
      const hits = document.querySelectorAll('.lead')
      if (hits.length !== 1 || document.querySelector('main>section') !== hits[0])
        findings.push('主役の数または順')
      if (document.querySelector('.site')?.getAttribute('data-ready') !== 'true') findings.push('準備中')
      for (const group of document.querySelectorAll<HTMLElement>('.options [role=group]')) {
        const selected = group.querySelector('button[aria-pressed=true]')
        const other = group.querySelector('button[aria-pressed=false]')
        if (
          !selected ||
          !other ||
          getComputedStyle(selected).backgroundColor === getComputedStyle(other).backgroundColor
        )
          findings.push('選択の区別')
      }
    }
    return { findings, height: root.scrollHeight, controls: buttons.length }
  }, verifySite)
}

const widths = [
  320, 360, 375, 390, 430, 540, 620, 700, 701, 740, 741, 768, 820, 880, 910, 911, 1024, 1200, 1280, 1440,
  1920,
]
const dir = await mkdtemp('.artifacts/series-measure-')
console.log(dir)
const connect = await offline()
const browser = await chromium.launch({ channel: 'chrome' })
const problems: string[] = []
const matched: { route: string; width: number; reference: string; sha256: string; match: boolean }[] = []
const strict = process.argv.includes('--match')
const seen: { route: string; viewports: number; maxControls: number }[] = []
const targets = [
  '',
  'brief/kasane/',
  'brief/misakino/',
  'examples/',
  ...keys.map((k) => 'design/' + k + '/'),
  'patterns/',
  'patterns/#ChoiceGroup',
  'approach.html',
  'approach.html#data',
  'composition.html',
  'composition.html#data',
  'composition.html#stock',
  ...outputPaths(),
]
try {
  const page = await browser.newPage({
    reducedMotion: 'reduce',
    locale: 'ja-JP',
    serviceWorkers: 'block',
  })
  const errors = await connect(page)
  await mkdir(join(dir, 'screens'))
  for (const route of targets) {
    const site = route.startsWith('sites/')
    const name = route.replace(/[.#/]+$/, '').replace(/[.#/]+/g, '-') || 'studio'
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(origin + route)
    if (site) await page.locator('.site[data-ready=true]').first().waitFor({ timeout: 6500 })
    if (route.startsWith('patterns/'))
      await page.evaluate(() => {
        document.querySelectorAll('details').forEach((el) => (el.open = true))
      })
    if (!route || route.startsWith('brief/'))
      await page.locator('[data-project-ready=true]').waitFor({ timeout: 6500 })
    if (route.startsWith('design/') || route === 'examples/')
      await page.locator('.ss-switch button:enabled').first().waitFor({ timeout: 6500 })
    let maxControls = 0
    for (const width of widths) {
      const height =
        width === 390 ? 844 : width === 320 ? 650 : width === 1440 ? 900 : width > 800 ? 850 : 920
      await page.setViewportSize({ width, height })
      const { findings, controls } = await audit(page, site)
      for (const issue of new Set(findings)) problems.push((route || '/') + ' ' + width + ' ' + issue)
      maxControls = Math.max(controls, maxControls)
      if ([390, 1440].includes(width)) {
        const file = join(dir, 'screens', name + '-' + width)
        if (!route.includes('#')) await page.evaluate(() => window.scrollTo(0, 0))
        const shot = await page.screenshot({ path: file + '.jpg', type: 'jpeg', quality: 92 })
        const brand = keys.find((k) => route === 'sites/' + k + '/')
        if (brand) {
          const { adopt } = JSON.parse(await readFile('works/series/' + brand + '/review.json', 'utf8'))
          const reference = brand + '-' + adopt + '-' + width + '.jpg'
          const digest = sha(shot)
          const match = sha(await readFile('works/series/screens/' + reference)) === digest
          matched.push({ route, width, reference, sha256: digest, match })
          if (strict && !match) problems.push('採用時と違う初期画面 ' + reference)
        }
        if (!route.includes('#'))
          await page.screenshot({ path: file + '-full.jpg', type: 'jpeg', quality: 86, fullPage: true })
      }
    }
    seen.push({ route, viewports: widths.length, maxControls })
  }
  problems.push(...errors)
  console.log('採用時と同一の画面', matched.filter((r) => r.match).length, '/', matched.length)
  if (matched.length !== keys.length * 2) problems.push('比較すべき画面が足りません')
  const result = {
    browser: browser.version(),
    modelCalls: 0,
    matched,
    widths,
    seen,
    total: targets.length * widths.length,
    problems,
  }
  await writeFile(join(dir, 'results.json'), json(result))
  console.log('測定', result.total, '問題', problems.length, problems.slice(0, 15))
  if (problems.length) process.exitCode = 1
} finally {
  await browser.close()
}
