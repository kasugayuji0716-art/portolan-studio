import type { Page } from '@playwright/test'
import { sha } from './astra'

export const viewports = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
] as const
export async function ready(page: Page, url: string) {
  const response = await page.goto(url, { waitUntil: 'load' })
  if (!response || !response.ok()) throw Error('ページが見つかりません。')
  await page.evaluate(async () => {
    await document.fonts.ready
    for (const img of document.images) img.loading = 'eager'
    await Promise.all([...document.images].map((img) => img.decode()))
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  })
}
export async function readLayout(page: Page) {
  return page.evaluate(() => {
    const { clientWidth, scrollWidth, scrollHeight } = document.documentElement
    const issues: string[] = []
    if (scrollWidth > clientWidth + 1) issues.push('横にはみ出し ' + (scrollWidth - clientWidth) + 'px')
    const [label] = [
      (el: Element) =>
        [
          el.tagName.toLowerCase(),
          el.getAttribute('class') ||
            (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 15),
        ].join(' '),
    ]
    const active = [...document.querySelectorAll<HTMLElement>('a,button,summary,input,select')].filter(
      (n) => n.checkVisibility({ visibilityProperty: true, opacityProperty: true }),
    )
    for (const [i, el] of active.entries()) {
      const box = el.getBoundingClientRect()
      if (box.width < 43.9 || box.height < 43.9)
        issues.push('操作領域 ' + label(el) + ' ' + Math.round(box.width) + '×' + Math.round(box.height))
      if (box.left < -1 || box.right > clientWidth + 1) issues.push('画面外 ' + label(el))
      for (const other of active.slice(i + 1)) {
        if (el.contains(other) || other.contains(el)) continue
        const b = other.getBoundingClientRect()
        if (
          Math.min(box.right, b.right) > Math.max(box.left, b.left) + 1 &&
          Math.min(box.bottom, b.bottom) > Math.max(box.top, b.top) + 1
        )
          issues.push('重なり ' + label(el) + ' / ' + label(other))
      }
    }
    for (const node of document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'))
      if (!document.getElementById(node.hash.slice(1))) issues.push('リンク先 ' + label(node))
    for (const img of document.images)
      if (!img.complete || img.naturalWidth === 0 || !img.hasAttribute('alt'))
        issues.push('画像 ' + img.getAttribute('src'))
    for (const group of document.querySelectorAll('[data-cycle]')) {
      if (group.querySelectorAll('[data-frame]:not([hidden])').length !== 1)
        issues.push('切替の表示件数')
      for (const hidden of group.querySelectorAll('[data-frame][hidden]'))
        if (hidden.checkVisibility()) issues.push('非選択の表示 ' + label(hidden))
    }
    return {
      width: clientWidth,
      height: scrollHeight,
      controls: active.length,
      images: document.images.length,
      issues,
    }
  })
}
export async function measure(page: Page, url: string) {
  const issues: string[] = []
  const onError = (error: Error) => issues.push(error.message.substring(0, 100))
  page.on('pageerror', onError)
  await ready(page, url)
  const layout = await readLayout(page)
  const shot = await page.screenshot({ fullPage: true, animations: 'disabled' })
  for (const group of await page.locator('[data-cycle]').all()) {
    const frame = group.locator('[data-frame]')
    for (const step of [1, -1]) {
      const button = group.locator('button[data-step="' + step + '"]').first()
      const before = await frame.evaluateAll((nodes) =>
        nodes.findIndex((n) => !n.hasAttribute('hidden')),
      )
      await button.click({ timeout: 3500 })
      const after = await frame.evaluateAll((nodes) => nodes.findIndex((n) => !n.hasAttribute('hidden')))
      if ((before + step + (await frame.count())) % (await frame.count()) !== after)
        issues.push('切替の順番')
      issues.push(...(await readLayout(page)).issues)
    }
  }
  for (const details of await page.locator('details:visible').all()) {
    const link = details.locator('summary').first()
    const initial = await details.evaluate((d) => (d as HTMLDetailsElement).open)
    await link.click({ timeout: 3500 })
    if ((await details.evaluate((d) => (d as HTMLDetailsElement).open)) === initial)
      issues.push('開閉が反映されない')
    issues.push(...(await readLayout(page)).issues)
    await link.click({ timeout: 3500 })
  }
  page.off('pageerror', onError)
  const report = { ...layout, issues: [...new Set([...layout.issues, ...issues])], pngSha256: sha(shot) }
  return { report, shot }
}
