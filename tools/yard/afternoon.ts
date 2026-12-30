import { feature } from './feature'
import { rebuild } from './rebuild'
import { acquire } from './library'
import { approveProposal, getJson, promptFor, readBrief, wireSchema } from './proposal'
import { invoke } from '../edition/astra'
import { mkdir } from 'node:fs/promises'

const args = process.argv.slice(2)
const options = args.filter((a) => !a.startsWith('--'))
const { index } = await acquire(args.includes('--github') ? 'github' : 'local')
if (args.includes('--prompt') || args.includes('--generate')) {
  const text = promptFor(readBrief(options[0]), index)
  if (args.includes('--prompt')) process.stdout.write(text)
  else {
    const key = Date.now()
    await mkdir('.artifacts/requests', { recursive: true })
    const answer = await invoke(text, wireSchema, '.artifacts/requests/' + key)
    approveProposal(answer)
    const path = 'out/commission-' + key
    await rebuild(path)
    await feature(path, answer)
    console.log('審査用の特集ページ', path + '/afternoon/')
  }
} else {
  const answer = getJson(options[0] ?? 'works/afternoon/answer.json')
  approveProposal(answer)
  const path = options.length ? 'out/commission-' + Date.now() : 'out/open-yard'
  await rebuild(path)
  console.log(path + '/afternoon/', await feature(path, answer))
}
