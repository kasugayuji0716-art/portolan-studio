import { lodging, recruiting, supply } from '../../works/commissions/terms'

export const yen = (amount: number) => '¥' + amount.toLocaleString('ja-JP')
export function calendar(iso: string) {
  const day = new Date(iso + 'T00:00:00Z')
  return (
    day.getUTCMonth() + 1 + '月' + day.getUTCDate() + '日（' + '日月火水木金土'[day.getUTCDay()] + '）'
  )
}
export function itinerary(date: string, arrival: string, meal: 'bring' | 'soup') {
  const train = lodging.services.find((s) => s.arrive === arrival)
  if (!train || !lodging.dates.some((d) => d === date) || !['bring', 'soup'].includes(meal))
    throw Error('対象外の旅程')
  if (!train.depart) return null
  const total = lodging.nightly + (meal === 'soup' ? lodging.supper : 0)
  const items: [string, string][] = [
    ['宿泊日', date.slice(0, 4) + '年' + calendar(date) + 'から1泊'],
    ['駅に到着', lodging.station + ' ' + train.arrive],
    ['お迎え', train.depart + ' 駅の改札前'],
    ['宿に到着', train.checkIn],
    ['夕食', meal === 'soup' ? 'スープとパン 2人分' : '持ち込み'],
    ['翌朝', lodging.breakfast + ' 朝食籠'],
    ['お帰り', lodging.checkOut + ' 宿発・' + lodging.dropOff + ' 駅着'],
    ['2名合計', yen(total) + '（税込）'],
  ]
  return { items, total, train }
}
export type Order = 'initial' | 'repeat'
export function estimate(id: string, mode: Order, count: number) {
  const product = supply.products.find((item) => item.id === id)
  if (
    !product ||
    !['initial', 'repeat'].includes(mode) ||
    !Number.isSafeInteger(count) ||
    count < supply[mode] ||
    count > supply.max
  )
    throw Error('定番の取引条件外です')
  const subtotal = product.price * count
  const shipping = subtotal >= supply.freeFrom ? 0 : supply.freight
  const weeks = mode === 'initial' ? supply.firstWeeks : supply.repeatWeeks
  return { product, count, subtotal, shipping, total: subtotal + shipping, weeks }
}
export function visit(date: string, selected: readonly string[]) {
  if (!recruiting.visits.some((d) => d === date)) throw Error('対象外の開催日')
  const questions = recruiting.periods.map((p) => p.ask).filter((q) => selected.includes(q))
  if (questions.length !== selected.length) throw Error('質問の重複または未登録')
  if (questions.length === 0) return null
  return [
    date.slice(0, 4) + '年' + calendar(date) + ' ' + recruiting.start + '〜' + recruiting.end,
    '工場入口に集合。見学のみ。選考・作業体験はありません。',
    '',
    '見学で聞くこと',
    ...questions.map((q) => '□ ' + q),
    '',
    '募集条件',
    ...recruiting.terms.map(([k, v]) => k + '　' + v),
  ].join('\n')
}
