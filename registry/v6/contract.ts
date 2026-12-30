import { z } from 'zod'
import { portable } from '../v5/relations'
import { clients, type Commission } from '../../works/commissions/clients'
import plans from '../../works/commissions/plans.json'
import { availablePhotos, compatible, entries, modules, type Section } from './catalog'
import { supply } from '../../works/commissions/terms'

const short = z.string().trim().min(1).max(160)
export const model = z.strictObject({
  angle: short,
  headline: z.tuple([short, short]),
  lead: short,
  cta: short,
  treatment: short,
  mobile: short,
  choice: short,
  omit: short,
  trial: short,
  blocks: z
    .array(
      z.strictObject({
        part: z.enum(entries as [Section, ...Section[]]),
        reason: short,
        evidence: z.array(z.number().int().nonnegative()).min(1),
        photos: z.array(z.string()),
      }),
    )
    .min(1),
})
export type Plan = z.infer<typeof model>
export type Block = Plan['blocks'][number]
export function review(id: Commission, raw: unknown = plans[id]): Plan {
  const plan = model.parse(raw)
  const seen = new Set<Section>(),
    covered = new Set<number>()
  for (const [i, block] of plan.blocks.entries()) {
    const spec = modules[block.part]
    if (!compatible[id].includes(block.part)) throw Error('事業データと部品が不一致 ' + block.part)
    if (seen.has(block.part)) throw Error('部品の重複 ' + block.part)
    if ('requires' in spec && !seen.has(spec.requires)) throw Error('先行部品が不足 ' + spec.requires)
    if (
      (i === 0) !== (spec.role === 'lead') ||
      (i === plan.blocks.length - 1) !== (spec.role === 'action')
    )
      throw Error('導入か操作の位置が不正')
    if (spec.parts.some((p) => !portable.includes(p))) throw Error('持ち出せない部品')
    if (
      block.photos.some((p) => !availablePhotos[id].includes(p)) ||
      new Set(block.photos).size !== block.photos.length
    )
      throw Error('写真の取り違え')
    if (block.photos.length !== spec.photoCount) throw Error('写真点数の不一致')
    if (id === 'kasane' && block.photos.some((photo, j) => supply.products[j]?.image !== photo))
      throw Error('品番と写真の対応が不正')
    if (new Set(block.evidence).size !== block.evidence.length) throw Error('同じ根拠の重複')
    for (const n of block.evidence) {
      if (!clients[id].questions[n]) throw Error('依頼にない根拠')
      covered.add(n)
    }
    seen.add(block.part)
  }
  if (covered.size !== clients[id].questions.length) throw Error('未回答の問い')
  return plan
}
