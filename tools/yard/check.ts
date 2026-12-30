import { writeFile } from 'node:fs/promises'
import { checkLayouts } from './layout'
const folder = '.artifacts/v5/layout-' + Date.now()
const args = process.argv.slice(2)
const report = await checkLayouts(args.length ? args : ['out/open-yard'], folder)
await writeFile(folder + '/report.json', JSON.stringify(report, null, 2) + '\n')
console.log(folder)
for (const row of report.results) console.log(row.page, row.width, row.height, row.issues)
if (report.results.some((row) => row.issues.length)) process.exitCode = 1
