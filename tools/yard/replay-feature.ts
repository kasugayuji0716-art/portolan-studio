import { feature } from './feature'
import { featureCheck } from './feature-check'
import { rebuild } from './rebuild'
import { writeFile } from 'node:fs/promises'
import { json } from './stock'
import { Campaign } from '../../registry/v3.1/CourseCompare'

const root = '.artifacts/v5/replay-' + Date.now()
console.log(root)
const dirs = [root + '/original', root + '/stock']
for (const [i, path] of dirs.entries()) {
  await rebuild(path)
  if (i === 0) await feature(path)
  else await feature(path, undefined, 'registry/v3', 'registry/v3.1', Campaign)
}
const proof = await featureCheck(dirs, root + '/screens')
await writeFile(root + '/report.json', json(proof))
for (const row of proof.results) console.log(row.width, row.issues)
if (proof.results.some((row) => row.issues.length)) process.exitCode = 1
