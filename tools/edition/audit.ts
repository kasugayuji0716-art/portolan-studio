import { chromium } from '@playwright/test'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { measure, viewports } from './browser'

const widths = [
  ...viewports,
  { width: 320, height: 710 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
]
const media: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.webp': 'image/webp',
}
// Stand-in origin, locally intercepted. No HTTP listener and no remote request.
export async function audit(roots: string[], saveFolder?: string, allWidths = true) {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const reports = []
    if (saveFolder) await mkdir(saveFolder, { recursive: true })
    for (const viewport of allWidths ? widths : viewports) {
      const phone = viewport.width < 600
      let first: Buffer | undefined
      for (const [i, directory] of roots.entries()) {
        const page = await browser.newPage({
          locale: 'ja-JP',
          reducedMotion: 'reduce',
          viewport,
          hasTouch: phone,
          isMobile: phone,
          serviceWorkers: 'block',
        })
        const origin = 'https://edition.invalid'
        const failures: string[] = []
        await page.route('**/*', async (route) => {
          const parsed = new URL(route.request().url())
          const path = parsed.pathname.slice(1) || 'index.html'
          if (
            parsed.origin !== origin ||
            !/^(index\.html|style\.css|reader\.js|media\/[a-z0-9-]+\.webp)$/.test(path)
          ) {
            failures.push('予期しないリクエスト')
            return route.abort()
          }
          const data = await readFile(join(directory, path))
          await route.fulfill({ status: 200, contentType: media[extname(path)], body: data })
        })
        const { report, shot } = await measure(page, origin + '/')
        if (saveFolder) await writeFile(join(saveFolder, viewport.width + '-' + i + '.png'), shot)
        if (first && !first.equals(shot))
          throw Error('再構成後の全画面画像が一致しません。幅 ' + viewport.width)
        if (!first) reports.push(report)
        else if (report.issues.length)
          throw Error('組み立て後の検査で問題を発見しました。' + report.issues.join(', '))
        first = shot
        if (failures.length) throw Error(failures[0])
        await page.close()
      }
    }
    return { browser: browser.version(), widths: reports }
  } finally {
    await browser.close()
  }
}
