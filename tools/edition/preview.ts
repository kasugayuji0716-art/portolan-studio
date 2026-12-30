import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { readBrief, design, designPrompt, designSchema } from './design'
import { verifyReceipt } from './astra'
import { emit } from './output'

const [brief = 'editions/kasane/brief.json', id = 'kasane-first'] = process.argv.slice(2)
if (!/^[a-z0-9-]{1,60}$/.test(id)) throw Error('保存名が無効です。')
const request = readBrief(brief)
const outputDirectory = 'out/drafts/' + id
const folder = join('.artifacts/editions', id)
const answer = design.parse(await verifyReceipt(folder, designPrompt(request), designSchema))
const reader = await readFile('tools/edition/runtime/reader.js', 'utf8')
await mkdir(join(folder, 'review'), { recursive: true })
await writeFile(join(folder, 'review', 'body.html'), answer.body)
await writeFile(join(folder, 'review', 'style.css'), answer.css)
const files = await emit(outputDirectory, answer, request, dirname(brief), reader)
console.log('生成ページの検査が完了しました。', files.size, 'ファイル', outputDirectory + '/index.html')
