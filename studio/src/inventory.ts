import stock from '../../registry/v4/index.json'
import pin from '../../registry/v4.lock.json'
import images from '../samples.json'
import { repo, home } from '../paths'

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
export const groups = Object.entries(categories).map(([id, name]) => ({
  id: id as Group,
  name,
  count: parts.filter((p) => p.category === id).length,
}))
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
    usesContext: p.usesContext,
    purpose: p.purpose,
  }
}
export type Summary = ReturnType<typeof summarize>
