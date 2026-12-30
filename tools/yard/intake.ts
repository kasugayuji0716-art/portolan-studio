import { z } from 'zod'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pair, toMinutes, visits, type Program } from '../../works/open-yard/production/plan'

const text = z.string().trim().min(1).max(400)
const id = z.string().regex(/^[a-z][a-z-]{1,32}$/)
const time = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/)
const positive = z.number().int().min(1).max(180)
const table = z.strictObject({
  event: text,
  place: text,
  dates: z.array(z.iso.date()).length(2),
  opens: time,
  closes: time,
  entrance: text,
  access: text,
  venues: z
    .array(
      z.strictObject({
        id,
        no: z.string().regex(/^\d\d$/),
        craft: text,
        name: text,
        address: text,
        kind: z.enum(['見学', '体験']),
        minutes: positive,
        price: z.number().int().min(0).max(100000),
        starts: z.array(z.array(time).min(1).max(8)).length(2),
      }),
    )
    .min(2)
    .max(16),
  full: z.array(text),
  walks: z.record(z.string(), positive.nullable()),
})
const answer = z.strictObject({
  event: text,
  revision: z.number().int().min(2),
  changes: z.array(z.strictObject({ leg: text, minutes: positive, answer: text })).min(1),
})
export const directionSchema = z.strictObject({
  model: z.literal('gpt-6.3-astra'),
  origin: z.enum(['session', 'codex-cli']),
  brand: text,
  name: text,
  headline: text,
  question: z.strictObject({ leg: text, ask: text, policy: text }),
  goal: text,
  art: text,
  order: z.array(id),
  cover: id,
  actions: z
    .array(
      z.strictObject({
        block: z.string().regex(/^[A-Z][a-zA-Z]+$/),
        name: text,
        from: z.enum(['adapt', 'observe', 'new']),
        source: z.array(text).min(1),
        reason: text,
      }),
    )
    .min(1),
  copy: z.array(z.strictObject({ id, latin: text, title: text, lead: text, detail: text, focus: text })),
})
export type Direction = z.infer<typeof directionSchema>
export const photographsSchema = z.array(
  z.strictObject({
    slug: id,
    by: text,
    source: z.url({ protocol: /^https$/, hostname: /^www\.pexels\.com$/ }),
    alt: text,
    width: z.number().int(),
  }),
)
export const path = 'works/open-yard'
export const input = (key: string) =>
  JSON.parse(readFileSync(join(path, 'inputs', key + '.json'), 'utf8')) as unknown
function same(actual: string[], expected: string[]) {
  return (
    new Set(actual).size === actual.length &&
    [...actual].sort().join('/') === [...expected].sort().join('/')
  )
}
export function readProgram(value: unknown, confirmation?: unknown) {
  const ops = table.parse(value)
  const ids = ops.venues.map((v) => v.id)
  if (
    !same(ids, ids) ||
    new Set(ops.venues.map((v) => v.no)).size !== ids.length ||
    ops.dates[0] >= ops.dates[1]
  )
    throw Error('会場または開催日が重複・逆順です。')
  if (
    !same(
      Object.keys(ops.walks),
      ids.flatMap((id, i) => ids.slice(i + 1).map((other) => pair(id, other))),
    )
  )
    throw Error('すべての会場間の値または未確認を明記してください。')
  for (const venue of ops.venues)
    for (const starts of venue.starts) {
      let previous = toMinutes(ops.opens)
      for (const time of starts) {
        const start = toMinutes(time)
        if (start < previous || start + venue.minutes > toMinutes(ops.closes))
          throw Error('同会場での重複または時間外 ' + venue.id)
        previous = start + venue.minutes
      }
    }
  const valid = visits(ops)
  if (!ops.full.every((id) => valid.some((v) => v.id === id))) throw Error('存在しない回の満席指定')
  if (confirmation) {
    const update = answer.parse(confirmation)
    if (update.event !== ops.event) throw Error('確認先が異なります。')
    for (const { leg, minutes } of update.changes) {
      if (ops.walks[leg] !== null) throw Error('質問していない時間は上書きできません。')
      ops.walks[leg] = minutes
    }
  }
  return ops
}
export function checkDirection(
  plan: Direction,
  ops: Program,
  photos: z.infer<typeof photographsSchema>,
  references: string[],
) {
  const ids = ops.venues.map((v) => v.id)
  if (
    !same(plan.order, ids) ||
    !same(
      plan.copy.map((c) => c.id),
      ids,
    ) ||
    plan.brand !== ops.event
  )
    throw Error('掲載する工房または催事が運営表と異なります。')
  if (!Object.hasOwn(ops.walks, plan.question.leg)) throw Error('確認する経路が存在しません。')
  const photoIds = new Set(photos.map((p) => p.slug))
  if (!photoIds.has(plan.cover) || ids.some((id) => !photoIds.has(id) || !photoIds.has(id + '-detail')))
    throw Error('必要な実写がありません。')
  if (
    new Set(plan.actions.map((a) => a.block)).size !== plan.actions.length ||
    plan.actions.some((a) => a.source.some((ref) => !references.includes(ref)))
  )
    throw Error('部品または出典を確認できません。')
}
export function missing(ops: Program) {
  return Object.keys(ops.walks).filter((k) => ops.walks[k] === null)
}
export function intake() {
  const request = input('request') as {
    fictional: boolean
    brief: string
    revision: string
    references: { id: string; name: string; url: string; observation: string; decision: string }[]
  }
  if (request.fictional !== true) throw Error('この作例は架空データ専用です。')
  const baseline = readProgram(input('operations'))
  const ops = readProgram(input('operations'), input('confirmation'))
  const plan = directionSchema.parse(input('direction'))
  const photos = photographsSchema.parse(input('photographs'))
  const stock = JSON.parse(readFileSync('registry/v2/index.json', 'utf8')) as {
    parts: { id: string; name: string; invariant: string }[]
  }
  checkDirection(plan, baseline, photos, [
    ...stock.parts.map((p) => p.id),
    ...request.references.map((r) => r.id),
  ])
  if (missing(baseline)[0] !== plan.question.leg || missing(ops).length)
    throw Error('未確認の移動時間があります。')
  return { request, baseline, ops, plan, photos, stock }
}
