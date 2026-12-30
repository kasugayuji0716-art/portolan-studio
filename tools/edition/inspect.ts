import { audit } from './audit'
import { writeFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
const [from = 'out/kasane', to] = process.argv.slice(2)
const folder = '.artifacts/checks/' + Date.now()
await mkdir(folder, { recursive: true })
const result = await audit(to ? [from, to] : [from], folder)
await writeFile(join(folder, 'report.json'), JSON.stringify(result, null, 2) + '\n')
console.log('検証結果', folder)
for (const r of result.widths)
  console.log(r.width + '×' + r.height, r.images + ' images / ' + r.controls + ' controls', r.issues)
if (result.widths.some((r) => r.issues.length)) process.exitCode = 1
