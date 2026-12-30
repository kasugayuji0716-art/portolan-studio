import { readFile, writeFile, cp, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { json } from './stock'
import { sha } from '../edition/astra'
import { seal, attest } from './seal'

const [folder, expected] = process.argv.slice(2)
if (!/^\.artifacts\/v5\/run-\d+$/.test(folder) || !/^[a-f0-9]{64}$/.test(expected))
  throw Error('検査済みのフォルダと確認した書き出し候補のSHA-256を指定してください。')
const output = await seal(join(folder, 'site'))
if (sha(json(output)) !== expected) throw Error('承認する対象と一致しません。')
attest(output, JSON.parse(await readFile(join(folder, 'output.json'), 'utf8')))
const trace = await readFile(join(folder, 'trace.json'), 'utf8')
const report = JSON.parse(trace)
if (
  !report.jobs.length ||
  !report.jobs.every((job: { state: string }) => job.state === 'passed') ||
  report.evidence.pairs !== 15 ||
  report.evidence.cssAfter < 44 ||
  report.registry.base.digest !== output.digest ||
  report.registry.supplement.digest !== output.supplementDigest
)
  throw Error('検査記録が不完全です。')
const record = { action: 'approve', scope: 'fictional-portfolio-example', trace: sha(trace), output }
// Keep new approvals isolated from the proof backing the public example.
const destination = join(folder, 'approved')
await mkdir(destination)
await cp(join(folder, 'site'), join(destination, 'site'), {
  recursive: true,
  errorOnExist: true,
  force: false,
})
attest(output, await seal(join(destination, 'site')))
await writeFile(join(destination, 'trace.json'), trace, { flag: 'wx' })
await writeFile(join(destination, 'approved.json'), json(record), { flag: 'wx' })
console.log('ローカル承認と書き出しが完了しました。', destination, expected)
