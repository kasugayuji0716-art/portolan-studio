import { chromium, type Page } from '@playwright/test'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { publicUrl } from '../../studio/paths'
import { offline, origin } from '../next/browser'
import { sha } from '../edition/astra'
import { json } from '../yard/stock'
import { commissions } from '../../works/commissions/clients'
import { keys } from '../../works/series/briefs'

// Use software rasterization on both sides. GPU photo sampling can vary across first loads.
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--disable-gpu', '--disable-partial-raster'],
})
const intercept = await offline()
const results = []
await mkdir('.artifacts', { recursive: true })
const folder = await mkdtemp('.artifacts/live-view-')
const faults: string[] = []

async function ready(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(
      [...document.images].map((i) => {
        i.loading = 'eager'
        return i.decode()
      }),
    )
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))),
    )
  })
}

// Chrome can resample a photograph differently after a viewport change.
// Pair first visits with first visits, resized screens with the same resize sequence.
async function capture(source: 'local' | 'pages', route: string, width: number, height: number) {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
    locale: 'ja-JP',
  })
  const name = route.replace(/\/$/, '').replace('/', '-') || 'studio'
  const record = (suffix: string) =>
    page
      .screenshot({
        path: join(folder, [name, source, width, suffix].join('-') + '.png'),
        type: 'png',
        animations: 'disabled',
      })
      .then(sha)
  try {
    const problems = source === 'local' ? await intercept(page) : []
    if (source === 'pages') {
      await page.route('**/*', (request) => {
        const url = request.request().url()
        if (!url.startsWith(publicUrl)) {
          faults.push('外部参照')
          return request.abort()
        }
        return request.continue()
      })
      page.on('pageerror', (e) => faults.push(e.message))
      page.on('response', (r) => {
        if (r.status() >= 400) faults.push(r.status() + ' ' + r.url())
      })
    }
    const response = await page.goto((source === 'local' ? origin : publicUrl) + route)
    if (!response?.ok()) throw Error('取得できないページ ' + route)
    await page
      .locator(
        route.startsWith('work/')
          ? '.commission[data-ready=true]'
          : route.startsWith('sites/')
            ? '#top[data-ready=true]'
            : route === 'library/'
              ? 'input[type=search]:enabled'
              : route === 'examples/'
                ? '.ss-switch button:enabled'
                : '[data-project-ready=true]',
      )
      .first()
      .waitFor()
    await ready(page)
    const initial = await record('initial')
    const steps =
      width === 1440
        ? [
            [390, 844],
            [1280, 850],
            [1440, 900],
          ]
        : [
            [320, 650],
            [360, 920],
            [375, 920],
            [390, 844],
          ]
    for (const [w, h] of steps) {
      await page.setViewportSize({ width: w, height: h })
      await ready(page)
    }
    const resized = await record('resized')
    faults.push(...problems)
    return { initial, resized }
  } finally {
    await page.close()
  }
}
try {
  for (const route of [
    '',
    'brief/kasane/',
    'brief/misakino/',
    'library/',
    'examples/',
    ...commissions.map((k) => 'work/' + k + '/'),
    ...keys.map((k) => 'sites/' + k + '/'),
  ]) {
    for (const [width, height] of [
      [390, 844],
      [1440, 900],
    ]) {
      const local = await capture('local', route, width, height)
      const pages = await capture('pages', route, width, height)
      const initialMatch = local.initial === pages.initial
      const resizedMatch = local.resized === pages.resized
      const result = {
        route: route || '/',
        width,
        height,
        local,
        pages,
        initialMatch,
        resizedMatch,
      }
      console.log(result.route, width, '初回', initialMatch, '幅変更後', resizedMatch)
      results.push(result)
    }
  }
  const report = {
    browser: browser.version(),
    renderer: 'chrome --disable-gpu --disable-partial-raster',
    dpr: 1,
    format: 'png',
    results,
    faults,
  }
  await writeFile(join(folder, 'results.json'), json(report))
  console.log(folder, '公開版の初回と幅変更後を照合', results.length * 2, '条件')
  if (faults.length || results.some((r) => !r.initialMatch || !r.resizedMatch)) process.exitCode = 1
} finally {
  await browser.close()
}
