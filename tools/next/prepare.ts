import { github, verifyCommissions } from '../commissions/stock'
import { approach } from '../commissions/approach'
import { copyCommissions } from '../commissions/assets'
import { copySeries } from '../series/assets'
import { exportDesigns } from '../series/supply'
import { embedDiagram } from './diagram'
import { prepareEvent } from './event'
import { rename } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { verifyLibrary, remote } from './supply'
import { getJson } from '../yard/proposal'
import { mkdir, readFile, writeFile, cp } from 'node:fs/promises'
import { join } from 'node:path'
import { supply, writeEdition } from '../yard/edition'
import { verifyRelease } from '../yard/seal'
import { intake } from '../yard/intake'
import { json } from '../yard/stock'

const mode = process.argv.includes('--github') ? 'github' : 'local'
const run = '.artifacts/v6/build-' + Date.now()
const root = 'studio/public'
const generated = 'studio/generated'
const v6 = await verifyCommissions(mode === 'github' ? github : undefined)
const v4 = await verifyLibrary(mode === 'github' ? remote : undefined)
if (existsSync(root)) {
  await mkdir(run, { recursive: true })
  await rename(root, join(run, 'prior-public'))
}
await mkdir(root, { recursive: true })
await mkdir(generated, { recursive: true })
await mkdir(run, { recursive: true })
const v5 = await exportDesigns(mode === 'github', join(generated, 'series'))
const seriesRights = (await copySeries(root)) + (await copyCommissions(root))
const library = await supply(mode, run)
const folder = join(run, 'open-yard')
await writeEdition(folder, library)
await verifyRelease(folder)

const html = await readFile('studio/docs/architecture.html', 'utf8')
if (html !== embedDiagram(html))
  throw Error('部品図が古くなっています。npm run stock:diagram を実行してください。')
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
  '--- Next.js ---\n' +
  (await readFile('node_modules/next/license.md', 'utf8')) +
  '\n\n' +
  all.slice(0, all.indexOf('--- zod ---')) +
  all.slice(all.indexOf('--- lucide-react ---'), all.indexOf('--- parse5 ---')) +
  '--- Anton ---\nSIL Open Font License 1.1. See open-yard/fonts/OFL.txt\n\n' +
  '--- OPEN YARD photographs ---\nThe event and workshops are fictional. No endorsement is implied.\nPexels License https://www.pexels.com/license/\n\n' +
  intake()
    .photos.map((p) => p.by + ' / ' + p.slug + '\n' + p.source)
    .join('\n\n') +
  '\n'

await prepareEvent('studio', folder, getJson('works/afternoon/answer.json'), true)
await writeFile(join(root, 'architecture.html'), html)
await writeFile(join(root, 'approach.html'), await approach())
await cp('studio/docs/composition.html', join(root, 'composition.html'))
await writeFile(join(root, 'THIRD_PARTY_NOTICES.txt'), rights + seriesRights)
await cp('docs/screens/workbench-1440.jpg', join(root, 'cover.jpg'))
await cp('studio/src/mark.svg', join(root, 'mark.svg'))
for (const name of [
  'home-desktop',
  'home-mobile',
  'guide-desktop',
  'guide-mobile',
  'afternoon-desktop',
  'afternoon-mobile',
  'VisitCard',
  'Poster',
  'PlanSheet',
  'MorningWalk',
  'CourseCompare',
]) {
  await cp('studio/images/' + name + '.jpg', join(root, 'images', name + '.jpg'))
}
if (existsSync('studio/specimens'))
  await cp('studio/specimens', join(root, 'specimens'), { recursive: true })
await writeFile(join(generated, 'build.json'), json({ mode, run, source: library.receipt, v4, v5, v6 }))
console.log('原版の承認と部品の照合に合格', mode, v4, v5, v6)
