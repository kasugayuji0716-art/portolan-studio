import { mkdir, readFile, writeFile, stat } from 'node:fs/promises'
import { build } from 'vite'
import { chromium } from '@playwright/test'
import { digest } from '../registry/src/digest'
import { renderDocument } from '../src/director/render'
import { verifyLibrary } from '../src/director/registry'
import { devices, widths, type Report } from '../src/core/workflow'
import { reconstruct, candidates } from './candidate'

const name = process.argv[2]
if (!name || !name.endsWith('.json') || (await stat(name)).size > 300000)
  throw Error('承認・書き出しで保存した検証記録 JSON を指定してください。')
const lib = await verifyLibrary(
  await readFile('registry/v1/library.json', 'utf8'),
  await readFile('registry/v1/surface.css', 'utf8'),
  'local',
)
const { result, hash } = await reconstruct(JSON.parse(await readFile(name, 'utf8')), lib)
const media = new Map<string, string>()
for (const section of result.directive.sections) {
  for (const id of [section.photo, ...section.items.map((v) => v.photo)]) {
    if (!id || media.has(id)) continue
    const photo = lib.photos.find((p) => p.id === id)!
    const bytes = await readFile('public/photographs/' + photo.id + '.jpg')
    if ((await digest(Uint8Array.from(bytes).buffer)) !== photo.hash)
      throw Error('写真のハッシュが一致しません。')
    media.set(id, 'data:image/jpeg;base64,' + bytes.toString('base64'))
  }
}
const html = renderDocument(result, lib, media)
if ((await digest(html)) !== hash) throw Error('承認した HTML と再構成した HTML が一致しません。')
// Compile the same layout inspector that the studio runs in its two frames.
const compiled = await build({
  configFile: false,
  logLevel: 'error',
  build: {
    write: false,
    minify: false,
    lib: { name: 'PortolanQA', formats: ['iife'], entry: 'src/core/measure.ts' },
  },
})
const chunk = Array.isArray(compiled) ? compiled[0] : compiled
if (!('output' in chunk) || chunk.output[0].type !== 'chunk')
  throw Error('検査モジュールが見つかりません。')
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const device of devices) {
    const width = widths[device]
    const page = await browser.newPage({ viewport: { width, height: 844 }, offline: true })
    await page.setContent(html)
    const metrics = await page.evaluate<Report>(
      chunk.output[0].code + '\n;PortolanQA.inspect(document,' + width + ')',
    )
    if (metrics.issues.length) throw Error(metrics.issues.join(' / '))
    console.log(width + ' px ・ 合格 ・ 最小操作高 ' + metrics.minTarget + ' px')
    await page.close()
  }
} finally {
  await browser.close()
}
const rows = await candidates(result, lib)
const dir = '.artifacts/review'
await mkdir(dir, { recursive: true })
const destination = dir + '/' + hash + '.json'
const body = JSON.stringify(rows, null, 2) + '\n'
try {
  await writeFile(destination, body, { flag: 'wx' })
} catch (e) {
  if ((e as NodeJS.ErrnoException).code !== 'EEXIST' || (await readFile(destination, 'utf8')) !== body)
    throw e
}
console.log(
  destination +
    ' ・ ' +
    rows.length +
    ' 部品の共有候補を作成。公開前に名称・説明・出典・利用条件を人が確認してください。',
)
