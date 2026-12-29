import { samples } from '../src/core/catalog'
import { assemble, type Recording } from '../src/core/proposal'
import { briefSchema } from '../src/core/schema'
import { recordProposal } from './apple'

// Local, opt-in experiment. It never overwrites the published fixtures.
const examples = [
  ...samples,
  {
    name: '波間の工作室',
    theme: 'coast',
    request:
      '「浜辺のシーグラス工房」。海で集めたガラスに光を通し、小さな万華鏡を作る。工作が初めての親子に紹介したい。ボタンは「工房に相談する」。',
  },
]
const results: Recording[] = []
for (const sample of examples) {
  const brief = briefSchema.parse(sample)
  const record = await recordProposal(brief, AbortSignal.timeout(60_000))
  assemble(brief, record.proposal)
  results.push(record)
}
console.log(JSON.stringify(results, null, 2))
