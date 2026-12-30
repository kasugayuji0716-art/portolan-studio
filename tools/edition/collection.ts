import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { sha, verifyReceipt } from './astra'
import { installed } from '../../registry/src/installed'
import { compose } from '../../registry/src/parts'
import { editionRoot } from './original'
import { readBrief } from './design'
import { emit } from './output'
import { reuseInput, arrangement, arrangementSchema, arrange } from './reuse'
import { json } from './split'
export async function collection(from: 'github' | 'local' = 'local') {
  const bundle = await installed(from)
  const { base, prompt, photos } = await reuseInput(bundle, 'editions/yoinagi/brief.json')
  const reader = await readFile('tools/edition/runtime/reader.js', 'utf8')
  if (sha(reader) !== bundle.catalog.readerSha256) throw Error('操作コードの版が異なります。')
  const proof = JSON.parse(await readFile(editionRoot + '/roundtrip.json', 'utf8'))
  const kasane = compose(bundle, base, photos)
  const reuse = arrangement.parse(await verifyReceipt('editions/yoinagi/run', prompt, arrangementSchema))
  const { composition, page: yoinagi } = arrange(bundle, base, photos, reuse)
  const changed = composition.parts.reduce((count, item) => {
    const original = base.parts.find((part) => part.id === item.id)!
    return count + Object.entries(item.values).filter(([k, v]) => v !== original.values[k]).length
  }, 0)
  const request = readBrief(editionRoot + '/brief.json')
  return { bundle, kasane, yoinagi, base, composition, reader, request, proof, changed }
}
export async function buildSites(root: string, from: 'github' | 'local') {
  const { kasane, yoinagi, reader, request, proof, composition, changed } = await collection(from)
  // The public build follows the pinned library, never the untrusted draft.
  const primary = await emit(join(root, 'kasane'), kasane, request, editionRoot, reader)
  const files = Object.fromEntries([...primary].map(([key, data]) => [key, sha(data)]))
  if (json(files) !== json(proof.files)) throw Error('検証した正本と成果物が異なります。')
  const secondary = await emit(join(root, 'yoinagi'), yoinagi, request, editionRoot, reader)
  const receipt = {
    registrySha256: proof.registrySha256,
    compositionSha256: sha(json(composition)),
    parts: composition.parts.map((p) => p.id),
    changed,
    files: Object.fromEntries([...secondary].map(([key, data]) => [key, sha(data)])),
  }
  return { receipt, composition, files }
}
