import { mkdir, readFile } from 'node:fs/promises'
import { arrangement, arrangementSchema, arrange, reuseInput } from './reuse'
import { invoke, sha } from './astra'
import { installed, revision } from '../../registry/src/installed'
import { readBrief } from './design'
import { editionRoot } from './original'
import { emit } from './output'

const options = process.argv.slice(2)
const generate = options.includes('--generate')
const path = options.find((x) => !x.startsWith('--')) || 'editions/yoinagi/brief.json'
const bundle = await installed(generate || options.includes('--github') ? 'github' : 'local')
const { base, photos, prompt } = await reuseInput(bundle, path)
if (!generate) process.stdout.write(prompt)
else {
  const reader = await readFile('tools/edition/runtime/reader.js', 'utf8')
  if (sha(reader) !== bundle.catalog.readerSha256) throw Error('操作コードの版が異なります。')
  console.log('GitHub から固定版を検証しました。', revision, bundle.templates.size)
  await mkdir('.artifacts/editions', { recursive: true, mode: 0o700 })
  const id = 'reuse-' + Date.now()
  const folder = '.artifacts/editions/' + id
  const response = arrangement.parse(await invoke(prompt, arrangementSchema, folder))
  const { page } = arrange(bundle, base, photos, response)
  await emit('out/drafts/' + id, page, readBrief(editionRoot + '/brief.json'), editionRoot, reader)
  console.log(
    '再利用した部品',
    response.parts.map((p) => p.id),
    '出力',
    'out/drafts/' + id,
  )
}
