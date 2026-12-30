import { mkdir, readFile, writeFile, cp } from 'node:fs/promises'
import { join } from 'node:path'
import { supply, writeEdition } from './edition'
import { verifyRelease, tree } from './seal'
import { intake } from './intake'
import { json } from './stock'

const mode = process.argv.includes('--github') ? 'github' : 'local'
const run = '.artifacts/v5/build-' + Date.now()
const root = 'release'
await mkdir(run, { recursive: true })
const library = await supply(mode, run)
const folder = join(run, 'open-yard')
const assets = await writeEdition(folder, library)
await verifyRelease(folder)

const html = await readFile('studio/docs/architecture.html', 'utf8')
const trace = JSON.parse(await readFile('works/trace.json', 'utf8'))
type Event = { id: string; state: string }
const snapshots = trace.events.reduce(
  (states: Record<string, string>[], event: Event, i: number, list: Event[]) => {
    if ((event.state === 'blocked' && list[i + 1]?.state === 'waiting') || i === list.length - 1) {
      states.push(Object.fromEntries(list.slice(0, i + 1).map((e) => [e.id, e.state])))
    }
    return states
  },
  [],
)
const embedded = html.match(/const snapshots=(.*)\n/)
if (!embedded || JSON.stringify(JSON.parse(embedded[1])) !== JSON.stringify(snapshots))
  throw Error('設計図の状態が実行記録と異なります。')
const all = await readFile('public/THIRD_PARTY_NOTICES.txt', 'utf8')
const rights =
  all.slice(0, all.indexOf('--- zod ---')) +
  all.slice(all.indexOf('--- lucide-react ---'), all.indexOf('--- parse5 ---')) +
  '--- Anton ---\nSIL Open Font License 1.1. See open-yard/fonts/OFL.txt\n\n' +
  '--- OPEN YARD photographs ---\nThe event and workshops are fictional. No endorsement is implied.\nPexels License https://www.pexels.com/license/\n\n' +
  intake()
    .photos.map((p) => p.by + ' / ' + p.slug + '\n' + p.source)
    .join('\n\n') +
  '\n'

await cp(folder, join(root, 'open-yard'), { recursive: true })
await verifyRelease(join(root, 'open-yard'))
await writeFile(join(root, 'architecture.html'), html)
await writeFile(join(root, 'THIRD_PARTY_NOTICES.txt'), rights)
await cp('studio/images/home-desktop.jpg', join(root, 'cover.jpg'))
await writeFile(join(root, '.nojekyll'), '')
const contents = await tree(root)
const extra = Object.keys(contents).filter(
  (path) =>
    !/^(?:\.nojekyll|assets\/[\w.-]+\.(?:jpg|css|js|svg)|open-yard\/.+|THIRD_PARTY_NOTICES\.txt|cover\.jpg|index\.html|architecture\.html)$/.test(
      path,
    ),
)
if (extra.length) throw Error('配布外のファイル ' + extra.join(', '))
await writeFile(run + '/manifest.json', json({ source: library.receipt, assets, contents }))
console.log('出力検査完了', mode, Object.keys(contents).length, 'files', run + '/manifest.json')
