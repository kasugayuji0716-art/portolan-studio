import { chromium, type Page } from '@playwright/test'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { join, extname } from 'node:path'
import { sha } from '../edition/astra'
import { ready } from '../edition/browser'
const formats: Record<string, string> = {
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.ttf': 'font/ttf',
  '.svg': 'image/svg+xml',
  '.html': 'text/html; charset=utf-8',
  '.webp': 'image/webp',
}
export async function mockOrigin(page: Page, root: string) {
  const domain = 'https://local-edition.invalid'
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 110)))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(0, 110))
  })
  await page.route('**/*', async (route) => {
    const target = new URL(route.request().url())
    const path = target.pathname.replace(/^\//, '').replace(/\/$/, '/index.html') || 'index.html'
    if (
      target.origin !== domain ||
      !/^(((?:guide|afternoon)\/)?index\.html|reader-[a-f0-9]+\.js|design-[a-f0-9]+\.css|fonts\/Anton-Regular\.ttf|mark\.svg|media\/[a-z-]+\.webp)$/.test(
        path,
      )
    ) {
      errors.push('公開対象外のファイル ' + path)
      return route.abort()
    }
    try {
      const content = await readFile(join(root, path))
      return route.fulfill({ status: 200, body: content, contentType: formats[extname(path)] })
    } catch {
      errors.push('読込エラー ' + path)
      return route.abort()
    }
  })
  return { domain, errors }
}

export async function inspectScreen(page: Page) {
  return page.evaluate(() => {
    const { clientWidth: width, scrollWidth, scrollHeight: height } = document.documentElement
    const issues: string[] = []
    if (scrollWidth > width + 1) issues.push('画面外に' + (scrollWidth - width) + 'px')
    const modal = document.querySelector('dialog[open]')
    const buttons = [
      ...(modal ?? document).querySelectorAll<HTMLElement>('button,a,summary,select,input'),
    ].filter((el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
    for (const [i, el] of buttons.entries()) {
      const rect = el.getBoundingClientRect()
      const label = el.getAttribute('aria-label') ?? el.innerText.trim().slice(0, 18)
      if (!label) issues.push('操作名の欠落')
      if (rect.width < 44 || rect.height < 44)
        issues.push(label + ' の操作領域 ' + rect.width.toFixed(2) + '×' + rect.height.toFixed(2))
      if (rect.left < -1 || rect.right > width + 1) issues.push(label + ' が画面外')
      if (el.scrollWidth > rect.width + 2) issues.push(label + ' の文字が枠外')
      if (
        el instanceof HTMLAnchorElement &&
        el.getAttribute('href')?.startsWith('#') &&
        !document.getElementById(el.hash.slice(1))
      )
        issues.push(label + ' の行き先が不明')
      for (const other of buttons.slice(i + 1)) {
        const r = other.getBoundingClientRect()
        if (
          Math.min(rect.right, r.right) - Math.max(rect.left, r.left) > 1 &&
          Math.min(rect.bottom, r.bottom) - Math.max(rect.top, r.top) > 1
        )
          issues.push(label + ' と操作が重なる')
      }
    }
    for (const el of document.images) {
      if (!el.complete || !el.naturalWidth || !el.hasAttribute('alt'))
        issues.push('写真の欠落 ' + el.getAttribute('src'))
    }
    const leadTarget =
      document.querySelector('.oy-lead-tools > a')?.getBoundingClientRect().height ?? null
    return {
      width,
      height,
      controls: buttons.length,
      images: document.images.length,
      leadTarget,
      issues,
    }
  })
}
export const sizes = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
  { width: 320, height: 740 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
]
export async function checkLayouts(inputs: string[], record: string, steps = sizes) {
  // Default GPU rasterization varies even for repeated renders of the same large glyphs.
  const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-gpu'] })
  const results = []
  await mkdir(record, { recursive: true })
  try {
    for (const directory of ['', 'guide/']) {
      for (const viewport of steps) {
        const snapshots: Buffer[] = []
        const name = (directory ? 'guide' : 'index') + '-' + viewport.width
        for (const [index, root] of inputs.entries()) {
          const mobile = viewport.width < 600
          const page = await browser.newPage({
            viewport,
            isMobile: mobile,
            hasTouch: mobile,
            locale: 'ja-JP',
            reducedMotion: 'reduce',
            serviceWorkers: 'block',
          })
          const { domain, errors } = await mockOrigin(page, root)
          await ready(page, domain + '/' + directory)
          const info = await inspectScreen(page)
          const shot = await page.screenshot({ fullPage: true, animations: 'disabled' })
          await writeFile(join(record, name + '-' + index + '.png'), shot)
          snapshots.push(shot)
          if (!directory) {
            await page.locator('#venue-forge .oy-slot').first().click()
            await page.locator('#venue-glass .oy-slot').first().click()
            await page.locator('.oy-advice').waitFor({ timeout: 3500 })
            await page.evaluate(() => scrollTo(0, 0))
            info.issues.push(...(await inspectScreen(page)).issues)
            await page.getByRole('button', { name: '11:30の回を追加' }).click()
            await page.locator('.oy-bookmark').click()
          } else await page.getByRole('button', { name: 'このコースをプランに追加' }).click()
          await page.getByRole('dialog').waitFor({ timeout: 3500 })
          const dialog = await inspectScreen(page)
          info.issues.push(...dialog.issues, ...errors)
          if (!(await page.locator('.oy-transfer').innerText()).includes('12分'))
            info.issues.push('徒歩時間不一致')
          info.issues = [...new Set(info.issues)]
          if (index === 0)
            results.push({
              page: directory ? 'guide' : 'index',
              ...info,
              png: sha(shot),
              compared: [] as string[],
            })
          if (index > 0) {
            if (info.issues.length) throw Error(name + ' 組み立て後の問題 ' + info.issues.join('/'))
            results.at(-1)!.compared.push(sha(shot))
            if (!snapshots[0].equals(shot)) throw Error(name + ' 画面が一致しません。')
          }
          await page.close()
        }
      }
    }
    return { browser: browser.version(), renderer: 'chrome --disable-gpu', results }
  } finally {
    await browser.close()
  }
}
