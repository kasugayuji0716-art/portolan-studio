import { chromium, type Locator } from '@playwright/test'
import { mkdir, mkdtemp, writeFile, readFile, copyFile } from 'node:fs/promises'
import { join } from 'node:path'
import { offline, origin } from '../next/browser'
import { outputPaths } from '../../registry/v5/routes'
import { ids } from '../../registry/v5/catalog'
import { sha } from '../edition/astra'
import { json } from '../yard/stock'
import { verifyV5 } from './supply'

// Capture what Next actually served. Never reconstruct the picture with another stylesheet.
const { data, proof } = await verifyV5()
const run = await mkdtemp('.artifacts/series-samples-')
const connect = await offline()
const browser = await chromium.launch({ channel: 'chrome' })
type Sample = { id: string; route: string; width: number; height: number; digest: string }
const samples: Sample[] = []
const media = new Set<string>()
const seen = new Set<string>()
const save = async (el: Locator, id: string, route: string) => {
  const image = await el.screenshot({
    path: join(run, id + '.jpg'),
    type: 'jpeg',
    quality: 88,
    animations: 'disabled',
  })
  const rect = await el.boundingBox()
  if (!rect || rect.height < 1 || rect.width < 1) throw Error(id)
  samples.push({
    id,
    route,
    width: Math.round(rect.width),
    height: Math.round(rect.height),
    digest: sha(image),
  })
}
try {
  const page = await browser.newPage({
    viewport: { width: 1100, height: 800 },
    locale: 'ja-JP',
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  })
  const errors = await connect(page)
  for (const route of outputPaths()) {
    await page.setViewportSize({ width: 1100, height: 800 })
    await page.goto(origin + route)
    await page.locator('#top[data-ready=true]').waitFor()
    const used = await page.evaluate(async () => {
      await document.fonts.ready
      return Promise.all(
        [...document.images].map(async (img) => {
          img.loading = 'eager'
          await img.decode()
          return img.dataset.photo
        }),
      )
    })
    for (const id of used) if (id) media.add(id)
    const parts = page.locator('section[data-part], [data-part=PinBoard]')
    for (const el of await parts.all()) {
      const id = (await el.getAttribute('data-part'))!
      if (seen.has(id)) continue
      seen.add(id)
      await save(el, id, route)
    }
    if (route === 'sites/tohaku/pieces/steep/')
      await save(page.locator('section[data-part=ObjectView]'), 'ObjectView-tohaku', route)
    for (const name of ['sen', 'tohaku', 'cuepin']) {
      if (route !== 'sites/' + name + (name === 'cuepin' ? '/review/' : '/')) continue
      await page.setViewportSize({ width: 390, height: 844 })
      await page
        .getByRole('button', {
          name: name === 'sen' ? '住宅' : name === 'tohaku' ? '飲む' : '修正版',
          exact: true,
        })
        .click()
      await save(page.locator('.options [role=group]'), 'ChoiceGroup-' + name, route)
    }
  }
  if (errors.length) throw Error(errors.join(' / '))
  const used = Object.values(data).flatMap((d) =>
    [...d.design.home.blocks, ...d.design.more.blocks, ...d.design.detail.blocks].map((b) => b.part),
  )
  const expected = ids.filter((id) => used.includes(id))
  if (
    expected.some((id) => !seen.has(id)) ||
    seen.size !== expected.length + 1 ||
    !seen.has('PinBoard') ||
    samples.length !== seen.size + 4
  )
    throw Error('採用の記録と描画が違います')
  const photos = Object.fromEntries(
    await Promise.all(
      [...media]
        .sort()
        .map(async (id) => [id, sha(await readFile('release/series/media/' + id + '.webp'))]),
    ),
  )
  const index = { browser: browser.version(), library: proof.digest, samples, photos }
  await writeFile(join(run, 'specimens.json'), json(index))
  if (process.argv.includes('--save')) {
    const dir = 'works/series/specimens'
    await mkdir(dir, { recursive: true })
    for (const s of samples) await copyFile(join(run, s.id + '.jpg'), join(dir, s.id + '.jpg'))
    await copyFile(join(run, 'specimens.json'), 'works/series/specimens.json')
  }
  console.log(run, samples.length, '部品見本', media.size, '使用した実写')
} finally {
  await browser.close()
}
