import { tree } from './seal'
import { readFile } from 'node:fs/promises'
import { publicUrl } from '../../studio/paths'
import { sha } from '../edition/astra'

const base = publicUrl
const local = process.argv.includes('--local')
const files: Record<string, string> = local
  ? await tree('release')
  : JSON.parse(await readFile('works/next/pages-manifest.json', 'utf8'))
if (
  !Object.hasOwn(files, 'index.html') ||
  Object.entries(files).some(
    ([name, hash]) => !/^[!$\w./-]+$/.test(name) || name.includes('..') || !/^[\da-f]{64}$/.test(hash),
  )
)
  throw Error('配布物の記録を確認してください')
const pairs = Object.entries(files).filter(([key]) => key !== '.nojekyll')
const routes = Object.keys(files)
  .filter((key) => key.endsWith('index.html') && !/^(404|_not-found)\//.test(key))
  .map((key) => key.slice(0, -'index.html'.length))
for (const folder of routes) {
  pairs.push([folder, files[folder + 'index.html']])
}
console.log('配信ファイル', pairs.length - routes.length, '直接URL', routes.length)
const wanted = pairs.length
let successes = 0
async function read() {
  let item
  while ((item = pairs.shift())) {
    const [path, hash] = item
    const url = new URL(path, base)
    if (!url.href.startsWith(base)) throw Error('公開先の範囲外です')
    try {
      const response = await fetch(url, {
        redirect: 'error',
        credentials: 'omit',
        signal: AbortSignal.timeout(25000),
      })
      if (response.status !== 200 || sha(Buffer.from(await response.arrayBuffer())) !== hash)
        throw Error('HTTP ' + response.status + ' または内容の不一致')
      successes++
    } catch (e) {
      console.error(path || 'index', e instanceof Error ? e.message : '検査失敗')
    }
  }
}
await Promise.all(Array.from({ length: 4 }, read))
console.log(
  'GitHub Pages と' + (local ? '手元の出力' : '配布時の記録') + 'の一致',
  successes,
  '/',
  wanted,
)
if (successes !== wanted) process.exitCode = 1
