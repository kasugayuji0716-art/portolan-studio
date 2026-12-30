import { tree } from './seal'
import { sha } from '../edition/astra'

const base = 'https://kasugayuji0716-art.github.io/portolan-studio/'
const files = await tree('release')
const pairs = Object.entries(files).filter(([key]) => key !== '.nojekyll')
for (const folder of ['', 'open-yard/', 'open-yard/guide/', 'open-yard/afternoon/']) {
  pairs.push([folder, files[folder + 'index.html']])
}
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
console.log('GitHub Pages とローカルの一致', successes, '/', wanted)
if (successes !== wanted) process.exitCode = 1
