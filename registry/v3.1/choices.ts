import {
  canAdd,
  timeline,
  totals,
  toMinutes,
  type Day,
  type Visit,
  type Program,
} from '../../registry/v3/plan'
export type Constraints = {
  day: Day
  starts: string
  ends: string
  minutes: number
  maxYen: number
  kinds: 'mixed' | 'both-make' | 'both-watch' | 'any'
}
export type Order = 'walk' | 'start' | 'cost'
export type Article = {
  title: string
  heading: [string, string]
  lead: string
  cover: string
  tone: 'ink' | 'paper' | 'fire'
  emphasis: 'minutes' | 'budget'
  sort: Order
}
export type Proposal = {
  match: Constraints
  story: Article
  blocks: string[]
}
export type Choice = {
  id: string
  first: Visit
  last: Visit
  duration: number
  walk: number
  cost: number
  wait: number
}
export function options(all: Visit[], ops: Program, match: Constraints) {
  const available = timeline(
    all.filter(
      (v) =>
        v.day === match.day &&
        !v.full &&
        v.start >= toMinutes(match.starts) &&
        v.end <= toMinutes(match.ends),
    ),
  )
  const results: Choice[] = []
  for (const [i, first] of available.entries())
    for (const last of available.slice(i + 1)) {
      const duration = last.end - first.start
      if (duration > match.minutes || canAdd([first], last, ops)) continue
      const makes = Number(first.venue.kind === '体験') + Number(last.venue.kind === '体験')
      if (match.kinds !== 'any' && makes !== { mixed: 1, 'both-make': 2, 'both-watch': 0 }[match.kinds])
        continue
      const { cost, walking } = totals([first, last], ops)
      if (cost > match.maxYen) continue
      results.push({
        id: first.id + '/' + last.id,
        first,
        last,
        duration,
        walk: walking,
        cost,
        wait: last.start - first.end - walking,
      })
    }
  return results
}
export function ordered(list: Choice[], sort: Order) {
  const metric = (v: Choice) => (sort === 'start' ? v.first.start : v[sort])
  return [...list].sort(
    (a, b) =>
      metric(a) - metric(b) ||
      a.first.start - b.first.start ||
      a.duration - b.duration ||
      a.id.localeCompare(b.id),
  )
}
// Evaluate the whole transaction before offering the add action.
export function checkPair(picked: Visit[], pair: Choice, ops: Program) {
  const next = [...picked]
  let added = 0
  for (const visit of [pair.first, pair.last]) {
    if (next.some((item) => item.id === visit.id)) continue
    const blocked = canAdd(next, visit, ops)
    if (blocked)
      return {
        state: 'blocked',
        reason: visit.venue.craft + 'は' + blocked.label + '。今のプランを残しています。',
      } as const
    next.push(visit)
    added++
  }
  return { state: added ? 'ready' : 'saved', reason: '' } as const
}
