import { chromium, type Page } from '@playwright/test'
import { join } from 'node:path'
import { mkdir, mkdtemp, writeFile, readFile } from 'node:fs/promises'
import { offline, origin } from '../next/browser'
import { commissions } from '../../works/commissions/clients'
import { modules, compatible } from '../../registry/v6/catalog'
import { previewImages } from './assets'
import { sha } from '../edition/astra'

const staging = process.argv.includes('--staged')
const save = process.argv.includes('--save')
const verify = process.argv.includes('--match')
const connect = await offline(staging ? 'studio/out' : 'release')
const dir = await mkdtemp('.artifacts/commissions-')
const folder = join(dir, 'screens')
console.log(dir)
await mkdir(folder)
const widths = [
  320, 360, 375, 390, 412, 430, 490, 540, 561, 610, 720, 740, 760, 761, 768, 800, 801, 820, 880, 900,
  901, 960, 970, 971, 1024, 1140, 1180, 1280, 1366, 1440, 1536, 1920,
]
const issues: string[] = []
// Keep the reference screenshots deterministic when Chrome resizes large photos.
const raster = ['--disable-gpu', '--disable-partial-raster']
const browser = await chromium.launch({ channel: 'chrome', args: raster })
async function inspect(page: Page) {
  return page.evaluate(async () => {
    const problems: string[] = []
    await document.fonts.ready
    await Promise.all(
      [...document.images].map((img) => {
        img.loading = 'eager'
        return img.decode()
      }),
    )
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    const root = document.documentElement
    if (root.scrollWidth > root.clientWidth + 1) problems.push('横幅 ' + root.scrollWidth)
    const first = document.querySelector('h1')
    if (
      !first ||
      first.getBoundingClientRect().bottom > innerHeight ||
      document.querySelectorAll('h1').length !== 1
    )
      problems.push('主見出し')
    if (first) {
      const box = first.getBoundingClientRect()
      if (box.height > 2.5 * parseFloat(getComputedStyle(first).lineHeight))
        problems.push('主見出しの改行')
    }
    for (const el of document.querySelectorAll<HTMLElement>('a,button,select,input,img,h1,h2,h3,dd')) {
      if (!el.checkVisibility() || el.classList.contains('skip')) continue
      const r = el.getBoundingClientRect()
      const t = el.innerText || el.getAttribute('aria-label') || el.tagName
      if (r.left < -1 || r.right > root.clientWidth + 1) problems.push('枠外 ' + t)
      if (el.matches('a,button,select,input') && (r.width < 43.9 || r.height < 43.9))
        problems.push('操作領域 ' + t + ' ' + r.width + 'x' + r.height)
      if (el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0) problems.push('欠け ' + t)
      if (el instanceof HTMLImageElement && (!el.naturalWidth || !el.alt))
        problems.push('写真 ' + el.src)
    }
    return problems
  })
}
try {
  const page = await browser.newPage({
    locale: 'ja-JP',
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  })
  const errors = await connect(page)
  for (const id of commissions) {
    await page.goto(origin + 'work/' + id + '/')
    await page.locator('[data-ready=true]').first().waitFor({ timeout: 6500 })
    for (const width of widths) {
      const height =
        width === 1440 ? 900 : width === 390 ? 844 : width === 320 ? 640 : width <= 800 ? 832 : 825
      await page.setViewportSize({ width, height })
      for (const issue of await inspect(page)) issues.push(id + ' ' + width + ' ' + issue)
      if (width === 390 || width === 1440) {
        await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
        const file = join(folder, id + '-' + (width === 390 ? 'mobile' : 'desktop'))
        await page.screenshot({ path: file + '.jpg', type: 'jpeg', quality: 92 })
        await page.screenshot({ path: file + '-full.jpg', fullPage: true, type: 'jpeg', quality: 89 })
        if (width === 1440) {
          for (const k of compatible[id]) {
            const screen = page.locator('[data-module="' + k + '"]')
            await screen.screenshot({ path: join(folder, k + '.jpg'), type: 'jpeg', quality: 87 })
            if (modules[k].role === 'action') {
              if (id === 'kasane') await screen.getByRole('button', { name: '1客増やす' }).click()
              if (id === 'tomachi') await screen.getByRole('button', { name: 'スープとパン' }).click()
              if (id === 'misakino') {
                await screen.getByRole('button', { name: /4月21日/ }).click()
                await screen.getByRole('button', { name: /音や暑さ/ }).click()
              }
              await screen.screenshot({
                path: join(folder, id + '-action.jpg'),
                type: 'jpeg',
                quality: 91,
              })
            }
          }
        }
      }
    }
  }
  issues.push(...errors)
  if (verify)
    for (const file of previewImages) {
      if (
        sha(await readFile(join(folder, file))) !==
        sha(await readFile(join('works/commissions/screens', file)))
      )
        issues.push('採用画像と不一致 ' + file)
    }
  const result = {
    browser: browser.version(),
    raster,
    count: widths.length * commissions.length,
    widths,
    issues,
  }
  await writeFile(join(dir, 'report.json'), JSON.stringify(result, null, 2) + '\n')
  console.log('確認', result.count, '問題', issues.length, issues.slice(0, 14))
  if (issues.length) process.exitCode = 1
  else if (save) {
    await mkdir('works/commissions/screens', { recursive: true })
    for (const file of previewImages)
      await writeFile(join('works/commissions/screens', file), await readFile(join(folder, file)))
  }
} finally {
  await browser.close()
}
