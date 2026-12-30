import type { Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { tree } from '../yard/seal'
import { home } from '../../studio/paths'

export const origin = 'https://preview.invalid' + home
export const mime: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
}
export function fileKey(pathname: string, mount = home) {
  const path = decodeURIComponent(pathname)
  if (!path.startsWith(mount)) return null
  const key = path.slice(mount.length)
  return path.endsWith('/') ? key + 'index.html' : key
}
export async function offline(folder = 'release', mount = home) {
  const files = await tree(folder)
  return async (page: Page) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message.slice(0, 160)))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 160))
    })
    await page.route('**/*', async (route) => {
      const url = new URL(route.request().url())
      const key = fileKey(url.pathname, mount)
      if (
        !url.href.startsWith('https://preview.invalid' + mount) ||
        !key ||
        !Object.hasOwn(files, key)
      ) {
        errors.push('未登録の参照先 ' + url.pathname)
        return route.abort()
      }
      return route.fulfill({ body: await readFile(join(folder, key)), contentType: mime[extname(key)] })
    })
    return errors
  }
}
