import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { renderToStaticMarkup } from 'react-dom/server'
import { SitePage } from '../../registry/v5/Page'
import { keys } from '../../works/series/briefs'
import { assets } from '../../registry/v5/routes'
import { nextBrief } from './nextBrief'
import { previewVariant } from './brief'
import { inspect, readRun } from './review'
import { mime } from '../next/browser'
import { extname } from 'node:path'
import { existsSync } from 'node:fs'

const options = process.argv.slice(2)
const requested = options.find((v) => !v.startsWith('--'))
const candidate = options.includes('--candidate')
const stocked = options.includes('--with-stock')
if (
  !keys.some((k) => !requested || k === requested) ||
  (candidate && !requested) ||
  (stocked && !candidate)
)
  throw Error('比較する案件または入力を確認してください')
const dir = '.artifacts/series-comparison-' + Date.now()
await mkdir(dir, { recursive: true })
const chrome = await chromium.launch({ channel: 'chrome' })
console.log(dir)
try {
  for (const key of keys.filter((k) => !requested || k === requested)) {
    const { raw } = candidate
      ? await readRun(key, '.artifacts/series-runs/' + key, stocked ? await nextBrief(key) : undefined)
      : await readRun(key)
    const rejected = inspect(key, raw)
    if (rejected.length) throw Error(rejected.join(' / '))
    const snapshots = []
    for (const [label, design] of [
      ['A', raw],
      ['B', previewVariant(raw)],
    ] as const) {
      const page = await chrome.newPage({
        reducedMotion: 'reduce',
        locale: 'ja-JP',
        serviceWorkers: 'block',
      })
      const styles = ['core.css', key === 'cuepin' ? 'proof.css' : 'objects.css']
      const html =
        '<!DOCTYPE html><html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"/>' +
        styles.map((s) => '<link rel="stylesheet" href="' + assets + s + '">').join('') +
        '</head><body>' +
        renderToStaticMarkup(<SitePage project={{ key, leaf: 'home', id: '', design }} />) +
        '</body></html>'
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      await page.route('**/*', async (route) => {
        const url = new URL(route.request().url())
        if (url.origin === 'https://study.invalid') {
          if (url.pathname === '/')
            return route.fulfill({ body: html, contentType: 'text/html; charset=UTF-8' })
          const path = url.pathname.slice(assets.length)
          if (
            url.pathname.startsWith(assets) &&
            /^(?:(?:media|fonts)\/)?[a-z]+\.(?:css|webp|woff2|ttf)$/.test(path)
          ) {
            const file = (path.endsWith('.css') ? 'registry/v5/styles/' : 'works/series/') + path
            if (existsSync(file))
              return route.fulfill({
                body: await readFile(file),
                contentType: mime[extname(file)] || 'font/woff2',
              })
          }
        }
        errors.push(url.href)
        return route.abort()
      })
      for (const [width, height] of [
        [1440, 900],
        [390, 844],
        [320, 650],
        [768, 1024],
        [1024, 800],
      ]) {
        await page.setViewportSize({ width, height })
        await page.goto('https://study.invalid/')
        const actual = await page.evaluate(async () => {
          await document.fonts.ready
          await Promise.all(
            [...document.images].map((i) => {
              i.loading = 'eager'
              return i.decode()
            }),
          )
          const heading = document.querySelector('h1')!.getBoundingClientRect()
          const action = document.querySelector('.lead .follow')!.getBoundingClientRect()
          return {
            headingTop: Math.round(heading.top),
            headingBottom: Math.round(heading.bottom),
            actionBottom: Math.round(action.bottom),
            visiblePins: [...document.querySelectorAll('.pin button')].filter(
              (i) => i.getBoundingClientRect().bottom <= innerHeight,
            ).length,
            overflow: document.documentElement.scrollWidth - innerWidth,
          }
        })
        snapshots.push({ label, width, height, ...actual })
        if (width === 1440 || width === 390) {
          await page.screenshot({
            path: dir + '/' + key + '-' + label + '-' + width + '.jpg',
            type: 'jpeg',
            quality: 92,
          })
          await page.screenshot({
            path: dir + '/' + key + '-' + label + '-full-' + width + '.jpg',
            type: 'jpeg',
            quality: 82,
            fullPage: true,
          })
        }
      }
      if (errors.length) throw Error(errors[0])
      await page.close()
    }
    await writeFile(
      dir + '/' + key + '.json',
      JSON.stringify({ browser: chrome.version(), raw: true, modelCalls: 0, snapshots }, null, 2) + '\n',
    )
    console.log(
      key,
      snapshots.filter((p) => p.width === 390 || p.width === 1440),
    )
  }
} finally {
  await chrome.close()
}
