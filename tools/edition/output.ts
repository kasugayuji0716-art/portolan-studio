import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { documentFor } from './check'
import type { Brief, Design } from './design'

export async function emit(
  folder: string,
  page: Design,
  request: Brief,
  source: string,
  reader: string,
) {
  const { html, css, images } = documentFor(page, request.photos)
  await mkdir(join(folder, 'media'), { recursive: true })
  const files = new Map<string, string | Buffer>([
    ['index.html', html],
    ['style.css', css],
    ['reader.js', reader],
  ])
  for (const file of images) files.set(file, await readFile(join(source, file)))
  for (const [key, data] of files) await writeFile(join(folder, key), data)
  return files
}
