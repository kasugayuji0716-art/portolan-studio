import { writeFile, mkdir } from 'node:fs/promises'
import { sha } from './astra'
import { emit } from './output'
import { editionRoot } from './original'
import { extract, compareFiles, libraryFiles, json, storeBundle } from './split'
import { audit } from './audit'
const { page, bundle, composition, request, reader, assembled } = await extract()
const save = process.argv.includes('--save')
const source = await emit('out/kasane', page, request, editionRoot, reader)
const parts = await emit('out/rebuilt', assembled, request, editionRoot, reader)
await compareFiles(source, 'out/rebuilt')
const shots = '.artifacts/roundtrip/' + Date.now()
const result = await audit(['out/kasane', 'out/rebuilt'], shots)
if (result.widths.some((r) => r.issues.length))
  throw Error('レイアウト検査に失敗しました。' + json(result.widths.map((r) => r.issues)))
const approval = {
  inputCommit: bundle.catalog.snapshot,
  registrySha256: sha(json(bundle.catalog)),
  compositionSha256: sha(json(composition)),
  files: Object.fromEntries([...parts].map(([key, data]) => [key, sha(data)])),
  method: 'Chrome · same viewport, full-page PNG byte comparison',
  ...result,
}
await mkdir(shots, { recursive: true })
await writeFile(shots + '/audit.json', json(approval))
if (save) {
  if (!process.argv.includes('--reviewed'))
    throw Error('完成ページの内容を確認してから --reviewed を指定してください。')
  await storeBundle(bundle, 'registry/v2')
  await writeFile(editionRoot + '/composition.json', json(composition), { flag: 'wx' })
  await writeFile(editionRoot + '/roundtrip.json', json(approval), { flag: 'wx' })
} else {
  await compareFiles(libraryFiles(bundle), 'registry/v2')
  await compareFiles(new Map([['composition.json', json(composition)]]), editionRoot)
}
console.log(
  '部品',
  bundle.catalog.parts.length,
  '項目',
  bundle.catalog.parts.reduce((n, p) => n + p.slots.length, 0),
  'ファイル一致',
  source.size,
)
console.log(
  '全画面 PNG 一致',
  result.widths.map((r) => r.width),
  shots,
)
