import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { extract, versionRoot } from './stock'

const { index, modules } = await extract()
const save = process.argv.includes('--save')
if (save) await mkdir(versionRoot)
for (const [name, content] of Object.entries(modules)) {
  const file = join(versionRoot, name)
  if (save) await writeFile(file, content, { flag: 'wx' })
  else if (content !== (await readFile(file, 'utf8'))) throw Error('保存した部品と不一致 ' + name)
}
console.log(
  save ? '部品を登録' : '抽出と照合が完了',
  index.parts.length,
  '件。うち',
  index.parts.filter((p) => p.usedBy.length > 1).length,
  '件は両ページで使用。',
)
