import { test as base, expect, type Page } from '@playwright/test'
export { expect, type Page }
export const test = base.extend<{ clean: void }>({
  clean: [
    async ({ page, context, baseURL }, use) => {
      const errors: string[] = []
      const origin = new URL(baseURL!)
      await context.route('**/*', (route) => {
        const url = new URL(route.request().url())
        if (
          url.protocol === 'blob:' ||
          (url.origin === origin.origin && url.pathname.startsWith(origin.pathname))
        )
          return route.continue()
        errors.push('外部リクエスト ' + url.host)
        return route.abort()
      })
      const listen = (p: Page) => {
        p.on('pageerror', (e) => errors.push(e.message.slice(0, 120)))
        p.on('console', (message) => {
          if (message.type() === 'error') errors.push(message.text().slice(0, 140))
        })
        p.on('response', (response) => {
          if (response.status() >= 400) errors.push(response.status() + ' ' + response.url())
        })
      }
      listen(page)
      context.on('page', listen)
      await use()
      expect(errors).toEqual([])
    },
    { auto: true },
  ],
})
export async function fits(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(
      [...document.images].map((el) => {
        el.loading = 'eager'
        return el.decode()
      }),
    )
  })
  const result = await page.evaluate(() => {
    const D = document.documentElement
    const x = Array.from(document.querySelectorAll<HTMLElement>('button,a,select,summary'))
      .filter((el) => {
        if (!el.checkVisibility() || el.closest('dialog:not([open])') || el.classList.contains('skip'))
          return false
        const box = el.getBoundingClientRect()
        return box.width > 0 && (box.left < -1 || box.right > D.clientWidth + 1)
      })
      .map((el) => el.innerText || el.getAttribute('aria-label'))
    return {
      extra: D.scrollWidth - D.clientWidth,
      outside: x,
      dead: [...document.images].filter((el) => !el.naturalWidth || !el.hasAttribute('alt')).length,
    }
  })
  expect(result).toEqual({ extra: 0, outside: [], dead: 0 })
}
export const byName = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
