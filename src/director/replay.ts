import { z } from 'zod'
import json from './cases.json' with { type: 'json' }
import { directiveSchema, type Directive, type Stock, type Evidence, type Recipe } from './contracts'

export type Scenario = {
  id: string
  label: string
  photo: string
  brief: string
  slots: Record<string, number>
  follow: string
  followText: string
  carryToFollow?: boolean
  requires?: string
  sampleReference?: string
  directive: Directive
}
export const cases: Scenario[] = json.map((example) => ({
  ...example,
  slots: z.record(z.string(), z.number().int().min(0).max(9999999)).parse(example.slots),
  directive: directiveSchema.parse(example.directive),
}))

// The only parameters of a recorded response are typed prices. No similarity
// matching, keyword routing or text synthesis takes place here.
const parameter = /\{\{([a-z]+(?:\+[a-z]+)*)\}\}/g
export function bind(text: string, slots: Record<string, number>) {
  return text.replace(parameter, (_, expression: string) => {
    const sum = expression.split('+').reduce((total, key) => {
      if (
        !Object.hasOwn(slots, key) ||
        !Number.isInteger(slots[key]) ||
        slots[key] < 0 ||
        slots[key] > 9999999
      )
        throw Error('金額は0〜9,999,999円で指定してください。')
      return total + slots[key]
    }, 0)
    return sum.toLocaleString('ja-JP')
  })
}
export const briefOf = (example: Scenario) => bind(example.brief, example.slots)
export function followUp(request: string) {
  const current = matchRecording(request)
  if (!current) return
  const next = cases.find((c) => c.id === current.example.follow)
  if (!next) return
  return current.example.carryToFollow ? { ...next, slots: { ...next.slots, ...current.slots } } : next
}
export function matchRecording(input: string) {
  for (const example of cases) {
    const keys: string[] = []
    const bits = example.brief.normalize('NFKC').split(parameter)
    let value = input.normalize('NFKC').trim()
    const slots: Record<string, number> = {}
    let ok = true
    for (let i = 0; i < bits.length; i++) {
      const token = bits[i]
      if (i % 2) {
        const digits = value.match(/^(?:\d{1,3}(?:,\d{3})+|\d+)/)?.[0]
        if (!digits) {
          ok = false
          break
        }
        const amount = Number(digits.replaceAll(',', ''))
        if (!Number.isSafeInteger(amount) || amount > 9999999) {
          ok = false
          break
        }
        slots[token] = amount
        keys.push(token)
        value = value.slice(digits.length)
      } else if (value.startsWith(token)) value = value.slice(token.length)
      else {
        ok = false
        break
      }
    }
    if (ok && !value && keys.length === Object.keys(example.slots).length) return { example, slots }
  }
}
export function available(c: Scenario, stock: Stock[], base: Recipe[] = []) {
  return (
    !c.requires || stock.some((s) => s.recipe.id === c.requires) || base.some((s) => s.id === c.requires)
  )
}
export function applicable(input: string, stock: Stock[], source?: Evidence, base: Recipe[] = []) {
  const recording = matchRecording(input)
  if (!recording || !available(recording.example, stock, base)) return
  if (
    source &&
    recording.example.sampleReference !== source.id &&
    !recording.example.directive.create.some((c) => c.recipe.basis === source.id)
  )
    return
  return recording
}
export function replay(
  match: NonNullable<ReturnType<typeof matchRecording>>,
  stock: Stock[],
  base: Recipe[] = [],
) {
  const { example, slots } = match
  const plan = directiveSchema.parse(JSON.parse(bind(JSON.stringify(example.directive), slots)))
  // Recorded alternate path: resolve an identical definition by its registered ID.
  // A conflicting definition is left for the contract checker to reject.
  plan.create = plan.create.filter(
    (next) =>
      ![...base, ...stock.map((s) => s.recipe)].some(
        (s) => JSON.stringify(s) === JSON.stringify(next.recipe),
      ),
  )
  return plan
}
