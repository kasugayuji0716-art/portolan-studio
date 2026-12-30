import { readFile, writeFile } from 'node:fs/promises'
import { buildSites } from './collection'
import { json } from './split'
const args = process.argv.slice(2)
const { receipt, composition, files } = await buildSites(
  args.includes('--release') ? 'release' : 'out',
  args.includes('--github') ? 'github' : 'local',
)
for (const [file, record] of [
  ['composition', composition],
  ['proof', receipt],
] as const) {
  const path = 'editions/yoinagi/' + file + '.json'
  if (args.includes('--snapshot')) await writeFile(path, json(record), { flag: 'wx' })
  else if ((await readFile(path, 'utf8')) !== json(record))
    throw Error('検証記録と一致しません。' + file)
}
console.log(
  '汐重ね',
  Object.keys(files).length,
  'ファイル一致 / 宵凪会',
  receipt.parts.length,
  '部品、',
  receipt.changed,
  '項目を変更',
)
