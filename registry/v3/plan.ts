export type Day = 0 | 1
export type Venue = {
  id: string
  no: string
  craft: string
  name: string
  address: string
  kind: string
  minutes: number
  price: number
  starts: string[][]
}
export type Program = {
  event: string
  place: string
  dates: string[]
  opens: string
  closes: string
  entrance: string
  access: string
  venues: Venue[]
  full: string[]
  walks: Record<string, number | null>
}
export type Visit = { id: string; day: Day; start: number; end: number; venue: Venue; full: boolean }
export const pair = (a: string, b: string) => [a, b].sort().join(':')
export const travel = (a: Visit, b: Visit, ops: Program) =>
  a.venue.id === b.venue.id ? 0 : (ops.walks[pair(a.venue.id, b.venue.id)] ?? null)
export const clock = (n: number) =>
  String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0')
export const toMinutes = (text: string) => Number(text.slice(0, 2)) * 60 + Number(text.slice(3))
export function dateLabel(str: string) {
  const [year, month, day] = str.split('-').map(Number)
  return (
    month +
    '月' +
    day +
    '日（' +
    '日月火水木金土'[new Date(Date.UTC(year, month - 1, day)).getUTCDay()] +
    '）'
  )
}
export const fee = (price: number) => (price ? price.toLocaleString('ja-JP') + '円' : '無料')
export const timeline = (items: Visit[]) =>
  [...items].sort((a, b) => a.day - b.day || a.start - b.start || a.id.localeCompare(b.id))
export function visits(ops: Program): Visit[] {
  return ops.venues.flatMap((venue) =>
    venue.starts.flatMap((starts, index) =>
      starts.map((time) => {
        const id = index + '-' + venue.id + '-' + time.replace(':', '')
        const start = toMinutes(time)
        return {
          id,
          day: index as Day,
          venue,
          start,
          end: start + venue.minutes,
          full: ops.full.includes(id),
        }
      }),
    ),
  )
}
type Issue = {
  type: 'full' | 'duplicate' | 'same-venue' | 'unknown' | 'overlap' | 'walk'
  label: string
  minutes?: number
  other?: Visit
}
export function canAdd(picked: Visit[], candidate: Visit, ops: Program): Issue | null {
  if (candidate.full) return { type: 'full', label: '満席' }
  const sameDay = picked.filter((v) => v.day === candidate.day)
  const checked = sameDay.find((v) => v.venue.id === candidate.venue.id)
  if (checked)
    return checked.id === candidate.id
      ? { type: 'duplicate', label: '追加済み' }
      : { type: 'same-venue', label: clock(checked.start) + 'の回を選択中', other: checked }
  const order = timeline([...sameDay, candidate])
  const index = order.indexOf(candidate)
  for (const other of [order[index - 1], order[index + 1]]) {
    if (!other) continue
    const [a, b] = candidate.start < other.start ? [candidate, other] : [other, candidate]
    const gap = b.start - a.end
    if (gap < 0) {
      const minutes = Math.min(a.end, b.end) - Math.max(a.start, b.start)
      return { type: 'overlap', label: minutes + '分重なります', minutes, other }
    }
    const walk = travel(a, b, ops)
    if (walk === null) return { type: 'unknown', label: '徒歩時間を確認中', other }
    if (gap < walk)
      return { type: 'walk', label: '移動に' + (walk - gap) + '分不足', minutes: walk - gap, other }
  }
  return null
}
export function alternative(picked: Visit[], v: Visit, all: Visit[], ops: Program) {
  const matches = timeline(
    all.filter(
      (item) =>
        item.day === v.day &&
        item.id !== v.id &&
        item.venue.id === v.venue.id &&
        !canAdd(picked, item, ops),
    ),
  )
  return matches.find((m) => m.start > v.start) ?? matches.at(-1)
}
// Treat local storage and shared plans as suggestions only. Validate every candidate.
export function restore(ids: unknown, all: Visit[], ops: Program) {
  const valid: Visit[] = []
  if (!Array.isArray(ids)) return valid
  const lookup = new Map(all.map((v) => [v.id, v]))
  for (const id of ids.slice(0, 100)) {
    const v = lookup.get(id)
    if (v && !canAdd(valid, v, ops)) valid.push(v)
  }
  return timeline(valid)
}
export const totals = (items: Visit[], ops: Program) =>
  timeline(items).reduce(
    (sum, v, i, list) => {
      const prior = list[i - 1]
      const gap = prior && prior.day === v.day ? travel(prior, v, ops) : 0
      if (gap === null) throw Error('徒歩時間が未確定です。')
      return {
        minutes: sum.minutes + v.venue.minutes,
        walking: sum.walking + gap,
        cost: sum.cost + v.venue.price,
      }
    },
    { minutes: 0, walking: 0, cost: 0 },
  )

export function itinerary(items: Visit[], ops: Program) {
  const rows = [
    ops.event + ' / 灯町工房開放日',
    '架空の催事を使った見学プランです。予約・入場券としては使えません。',
  ]
  for (const day of [0, 1] as const) {
    const list = timeline(items.filter((v) => v.day === day))
    if (!list.length) continue
    rows.push('', ops.dates[day] + ' ' + dateLabel(ops.dates[day]))
    list.forEach((v, i) => {
      if (i) rows.push('  徒歩 ' + travel(list[i - 1], v, ops) + '分')
      rows.push(
        clock(v.start) +
          '–' +
          clock(v.end) +
          '  ' +
          v.venue.name +
          '（' +
          v.venue.craft +
          '）  ' +
          v.venue.address +
          '  ' +
          fee(v.venue.price),
      )
    })
    const sum = totals(list, ops)
    rows.push('徒歩 計' + sum.walking + '分 ／ 1名分 ' + fee(sum.cost))
  }
  return rows.join('\n') + '\n'
}
