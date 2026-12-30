import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { sha } from '../edition/astra'
import { acquire, digest, revision } from './library'
import { getJson, approveProposal } from './proposal'
import { digests, json } from './stock'
import { sizes } from './layout'

const folder = 'registry/v3.1'
const source = 'works/afternoon'
const decision = getJson(source + '/decision.json') as {
  model: string
  origin: string
  sourceCommit: string
  part: { id: string; contract: string; reason: string }
}
const answer = approveProposal(getJson(source + '/answer.json'))
const { index } = await acquire('local')
const proof = getJson(source + '/layout.json') as {
  results: { width: number; count: number; issues: string[] }[]
}
if (
  !sizes.every((size) =>
    proof.results.some((r) => r.width === size.width && r.count === 3 && !r.issues.length),
  )
)
  throw Error('検証が完了していません。')
if (!answer.blocks.includes(decision.part.id) || index.parts.some((p) => p.id === decision.part.id))
  throw Error('登録先が不正です。')
const uses = answer.blocks.filter((id) => id !== decision.part.id)
if (uses.some((id) => !index.parts.some((p) => p.id === id))) throw Error('依存する部品が未登録です。')
const files: Record<string, string> = {}
for (const path of ['CourseCompare.tsx', 'choices.ts', 'compare.css'])
  files[path] = await readFile(join(source, path), 'utf8')
files['index.json'] = json({
  version: '3.1.0',
  base: { revision, digest },
  ...decision,
  uses,
  files: digests(files),
})
const save = process.argv.includes('--save')
if (save) await mkdir(folder)
for (const [path, contents] of Object.entries(files)) {
  if (save) await writeFile(join(folder, path), contents, { flag: 'wx' })
  else if ((await readFile(join(folder, path), 'utf8')) !== contents)
    throw Error('部品が更新されています。' + path)
}
console.log(decision.part.id, uses.length, '件を共用', sha(files['index.json']))
