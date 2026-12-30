import { acquire } from './library'
import { rebuild } from './rebuild'
import { json } from './stock'
import { writeFile } from 'node:fs/promises'

const run = '.artifacts/v5/installed-' + Date.now()
const { folder, receipt } = await acquire(
  process.argv.includes('--github') ? 'github' : 'local',
  run + '/v3',
)
const files = await rebuild('out/rebuilt-yard', undefined, folder)
await writeFile(run + '/receipt.json', json({ ...receipt, filesBuilt: files }))
console.log(run, receipt, files)
