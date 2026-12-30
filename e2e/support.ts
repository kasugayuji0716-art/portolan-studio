import { expect, type Page } from '@playwright/test'
export const button = (p: Page, name: string) =>
  (['サイト生成', 'ライブラリ', '判断の根拠', '実行状況'].includes(name)
    ? p.getByRole('navigation')
    : p
  ).getByRole('button', { name, exact: true })
export const click = (p: Page, name: string) => button(p, name).click()
export const site = (p: Page) => p.frameLocator('.surface iframe')
export async function panel(p: Page) {
  if (!(await p.locator('aside').isVisible())) await click(p, '依頼・生成')
}
export async function ready(p: Page, rev?: number) {
  if (rev) await expect(p.locator('.identity small')).toHaveText('v' + rev)
  await expect(p.locator('.bottom button.primary')).toHaveText('承認・書き出し')
  await expect(p.locator('.bottom .success')).toHaveCount(2)
  await expect(site(p).locator('h1')).toBeVisible()
}
export async function pick(p: Page, title: string) {
  await panel(p)
  await click(p, '依頼例を選ぶ')
  await p.locator('.sample-list button').filter({ hasText: title }).first().click()
  await ready(p)
}
export async function capture(p: Page, name: string) {
  if (!process.env.CAPTURE) return
  await expect(p.locator('.toast')).toHaveCount(0)
  await p.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(Array.from(document.images, (i) => i.decode().catch(() => {})))
  })
  await p.waitForTimeout(150)
  await p.screenshot({
    path: 'public/screens/' + name + (p.viewportSize()!.width <= 400 ? '-mobile' : '') + '.png',
    animations: 'disabled',
  })
}
export async function noOverflow(p: Page) {
  const results = await p
    .locator(
      '.app,.top,main,.bottom,.toolbar,.page,aside,.dialog-inner,dialog,.pagehead,.intent,.request,.collection-tools,.sample-list,.steps,.component-info',
    )
    .evaluateAll((elements) =>
      elements
        .filter((e) => e.getClientRects().length && e.scrollWidth > e.clientWidth + 1)
        .map((e) => [e.tagName, e.className, e.clientWidth, e.scrollWidth]),
    )
  expect(results).toEqual([])
}
