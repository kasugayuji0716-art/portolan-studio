import stock from '../../registry/v4/index.json'
import pin from '../../registry/v4.lock.json'
import images from '../samples.json'
import { repo, home, partUrl } from '../paths'
import { catalog, ids, type PartId } from '../../registry/v5/catalog'
import { portable } from '../../registry/v5/relations'
import adopted from '../../works/series/specimens.json'
import { entries, modules, moduleFile, stockLink, compatible } from '../../registry/v6/catalog'
import { clients, commissions } from '../../works/commissions/clients'

export const { categories, levels } = stock
export type Group = keyof typeof categories
export type Level = keyof typeof levels
export type Part = (typeof stock.parts)[number]
export type Sample = { file: string; label: string }
export const version = stock.version
export const revision = pin.revision
export const rawSource = repo + '/blob/' + revision + '/registry/v4/'
export const parts = stock.parts
export const byId = (id: string) => parts.find((p) => p.id === id)

const featured: Record<string, string> = { TimeSlot: '一覧', PlanSheet: '選択後' }
export function samplesFor(id: string) {
  const samples = (images as Record<string, Sample[]>)[id]
  if (!samples?.length) throw Error('見本のない部品 ' + id)
  return samples
    .map((s) => ({ ...s, file: home + 'specimens/' + s.file }))
    .sort((a, b) => Number(b.label === featured[id]) - Number(a.label === featured[id]))
}
export function summarize(p: Part) {
  const samples = samplesFor(p.id)
  return {
    id: p.id,
    name: p.name,
    category: p.category as Group,
    level: p.level as Level,
    image: samples[0].file,
    count: samples.length,
    url: partUrl(p.id),
    portable: portable.includes(p.id),
    purpose: p.purpose,
  }
}
export type Summary = ReturnType<typeof summarize>
const seriesGroups: Partial<Record<PartId, Group>> = {
  Panorama: 'media',
  StillLife: 'media',
  Launch: 'media',
  Chapter: 'identity',
  IndexGrid: 'cards',
  ObjectView: 'media',
  Specifications: 'info',
  NextWork: 'navigation',
  PhotoEssay: 'media',
  Questions: 'feedback',
  Method: 'cards',
  Estimator: 'info',
  PlanTable: 'info',
  Desk: 'sections',
  Door: 'navigation',
}
const previous: Summary[] = [...ids, 'PinBoard' as const].flatMap((id) => {
  const samples = adopted.samples.filter((item) => item.id === id || item.id.startsWith(id + '-'))
  if (!samples.length) return []
  const isPin = id === 'PinBoard'
  return [
    {
      id,
      name: isPin ? '位置付きの指摘' : catalog[id].name,
      category: isPin ? ('feedback' as const) : (seriesGroups[id] ?? 'sections'),
      level: isPin ? ('pattern' as const) : ('section' as const),
      count: samples.length,
      url: home + 'patterns/#' + id,
      image: home + 'series/specimens/' + id + '.jpg',
      portable: false,
      purpose: isPin ? 'ポスターの位置を示すピン' : catalog[id].condition + ' ' + catalog[id].expression,
    },
  ]
})
export const commissioned: Summary[] = entries.map((id) => {
  const m = modules[id],
    c = commissions.find((k) => compatible[k].includes(id))!
  return {
    id,
    name: m.name,
    category: m.category,
    level: 'section',
    count: m.role === 'action' ? 2 : 1,
    url: stockLink(id),
    image: moduleFile(id),
    portable: false,
    purpose: [m.need, m.condition, clients[c].name, clients[c].sector, ...m.parts].join(' '),
  }
})
const order = [
  'TimeSlot',
  'ChoiceGroup',
  'DuskCover',
  'ActionButton',
  'VisitCard',
  'SupplyQuote',
  'SlideCounter',
  'PhotoCarousel',
  'FirstNinety',
]
const rank = (item: Summary) => (order.includes(item.id) ? order.indexOf(item.id) : order.length)
export const items = [...parts.map(summarize), ...commissioned, ...previous].sort(
  (a, b) => rank(a) - rank(b),
)
function categoryCounts(inventory: readonly { category: string }[]) {
  return Object.entries(categories).map(([id, name]) => ({
    id: id as Group,
    name,
    count: inventory.filter((p) => p.category === id).length,
  }))
}
export const groups = categoryCounts(parts)
export const libraryGroups = categoryCounts(items)
