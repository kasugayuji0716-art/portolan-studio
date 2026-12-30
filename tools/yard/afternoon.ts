import { writeDraft } from '../next/draft'
import { verifyLibrary, remote } from '../next/supply'
import { acquire } from './library'
import { getJson, promptFor, readBrief, wireSchema } from './proposal'
import { invoke } from '../edition/astra'
import { mkdir } from 'node:fs/promises'

const args = process.argv.slice(2)
const options = args.filter((a) => !a.startsWith('--'))
const github = args.includes('--github')
if (args.includes('--prompt') || args.includes('--generate')) {
  const { index } = await acquire(github ? 'github' : 'local')
  await verifyLibrary(github ? remote : undefined)
  const text = promptFor(readBrief(options[0]), index, true)
  if (args.includes('--prompt')) process.stdout.write(text)
  else {
    const key = Date.now()
    await mkdir('.artifacts/requests', { recursive: true })
    const answer = await invoke(text, wireSchema, '.artifacts/requests/' + key)
    await writeDraft(answer, github)
  }
} else {
  await writeDraft(getJson(options[0] ?? 'works/afternoon/answer.json'), github)
}
