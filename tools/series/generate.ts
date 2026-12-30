import { nextBrief } from './nextBrief'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { keys } from '../../works/series/briefs'
import { examples, promptFor, wireFor, answer } from './brief'
import { invoke, sha } from '../edition/astra'
import { verifyLibrary } from '../next/supply'

const key = keys.find((k) => k === process.argv[2])
if (!key) throw Error('案件を1つ指定してください。sen / tohaku / cuepin')
await verifyLibrary()
const { text, images } = process.argv.includes('--with-stock')
  ? await nextBrief(key)
  : { text: promptFor(key), images: examples(key) }
const schema = wireFor(key)
if (process.argv.includes('--prompt')) console.log(text)
else if (process.argv.includes('--generate')) {
  const folder = join('.artifacts', 'series-runs')
  if (existsSync(join(folder, key))) throw Error('同じ案件で開始済みの実行があります。送信しません。')
  await mkdir(folder, { recursive: true })
  // invoke uses exclusive creation for the run directory. The fixed names refuse accidental repeats.
  const raw = await invoke(text, schema, join(folder, key), images)
  const result = answer.parse(raw)
  console.log('候補を保存しました。出力は未審査です。', key, result.brand.signature.id)
} else
  console.log(
    '送信なし',
    key,
    text.length,
    sha(text),
    images.map((x) => x.name),
  )
