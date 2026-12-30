import { writeFile } from 'node:fs/promises'
import { featureCheck } from './feature-check'
import { json } from './stock'
const dirs = process.argv.slice(2)
const folder = '.artifacts/v5/feature-' + Date.now()
console.log(folder)
const data = await featureCheck(dirs.length ? dirs : ['out/open-yard'], folder)
await writeFile(folder + '/report.json', json(data))
for (const row of data.results) console.log(row.width, row.height, row.issues)
if (data.results.some((row) => row.issues.length)) process.exitCode = 1
