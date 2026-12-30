import { parseFragment, serialize } from 'parse5'
import { z } from 'zod'
import {
  attr,
  elements,
  escapeHtml,
  validateBody,
  validateCss,
  type Element,
} from '../../tools/edition/check'
import { sha } from '../../tools/edition/astra'
import { boundaryPlan, type PlanItem, type Zone } from '../../tools/edition/boundaries'
import type { Brief, Design } from '../../tools/edition/design'

const hash = z.string().regex(/^[\da-f]{64}$/)
const slug = z.string().regex(/^[a-z][a-z0-9-]{1,31}$/)
const slotSchema = z.strictObject({
  key: z.string().regex(/^[a-z][a-z0-9-]*$/),
  kind: z.enum(['text', 'src', 'alt', 'clock', 'label', 'destination']),
  element: z.string(),
})
type Slot = z.infer<typeof slotSchema>
const definition = boundaryPlan.shape.components.element.extend({
  id: slug,
  position: z.enum(['header', 'main', 'footer']),
  slots: z.array(slotSchema),
  templateSha256: hash,
  anchors: z.array(z.string()),
  links: z.array(z.string()),
  behaviors: z.array(z.string()),
})
export type Part = z.infer<typeof definition>
export const catalogSchema = z.strictObject({
  contract: z.literal('portolan.parts/2'),
  version: z.literal('2.0.0'),
  snapshot: z.string().regex(/^[a-f0-9]{40}$/),
  sourceDocument: hash,
  approach: z.string(),
  cssSha256: hash,
  readerSha256: hash,
  parts: z.array(definition).min(1),
})
export type Catalog = z.infer<typeof catalogSchema>
export type Bundle = { catalog: Catalog; templates: Map<string, string>; css: string }
export const compositionSchema = z.strictObject({
  title: z.string().min(1),
  description: z.string().min(1),
  parts: z.array(z.strictObject({ id: slug, values: z.record(z.string(), z.string()) })).min(1),
})
export type Composition = z.infer<typeof compositionSchema>

function fieldName(el: Element, kind: Slot['kind']) {
  const label = attr(el, 'class')?.split(' ')[0] || attr(el, 'id') || el.tagName
  return (label + '-' + kind).replace(/[^a-z0-9-]/gi, '-').toLowerCase()
}

export function parameterize({
  item,
  position,
  html,
}: {
  item: PlanItem
  position: Zone
  html: string
}) {
  if (html.includes('{{')) throw Error('予約文字が含まれています。')
  const tree = parseFragment(html)
  const values: Record<string, string> = {}
  const slots: Slot[] = []
  const anchors: string[] = [],
    links: string[] = []
  const behaviors = new Set<string>()
  function slot(el: Element, kind: Slot['kind'], value: string) {
    const base = fieldName(el, kind)
    let key = base,
      n = 1
    while (Object.hasOwn(values, key)) key = base + '-' + ++n
    values[key] = value
    slots.push({ key, kind, element: el.tagName })
    return '{{' + key + '}}'
  }
  for (const el of elements(tree)) {
    const id = attr(el, 'id'),
      href = attr(el, 'href')
    if (id) anchors.push(id)
    if (href) links.push(href.slice(1))
    if (attr(el, 'data-cycle') !== undefined) behaviors.add('cycle')
    if (el.tagName === 'details')
      behaviors.add(attr(el, 'data-menu') !== undefined ? 'menu' : 'disclosure')
    let clock = ''
    for (const a of el.attrs) {
      if (a.name === 'datetime' && item.editable.includes('clock')) {
        if (
          el.childNodes.length !== 1 ||
          !('value' in el.childNodes[0]) ||
          el.childNodes[0].value !== a.value
        )
          throw Error('表示時刻と属性が一致しません。')
        clock = slot(el, 'clock', a.value)
        a.value = clock
      }
      if ((a.name === 'src' || a.name === 'alt') && item.editable.includes('photo'))
        a.value = slot(el, a.name, a.value)
      if (a.name === 'aria-label' && item.editable.includes('label'))
        a.value = slot(el, 'label', a.value)
      if (a.name === 'href' && item.editable.includes('destination'))
        a.value = slot(el, 'destination', a.value)
    }
    for (const node of el.childNodes) {
      if (!('value' in node) || !node.value.trim()) continue
      if (clock) {
        node.value = clock
        continue
      }
      // Keep ordinal counters intrinsic to this layout.
      if (el.tagName === 'time' || /^\d{2}$/.test(node.value)) continue
      if (item.editable.includes('text')) node.value = slot(el, 'text', node.value)
    }
  }
  const template = serialize(tree)
  const part = definition.parse({
    ...item,
    position,
    slots,
    templateSha256: sha(template),
    anchors,
    links: [...new Set(links)],
    behaviors: [...behaviors],
  })
  return { part, template, values }
}

export function fill(part: Part, template: string, values: Record<string, string>) {
  if (sha(template) !== part.templateSha256) throw Error('部品のハッシュ不一致 ' + part.id)
  const slots = new Set(part.slots.map((s) => s.key))
  if (Object.keys(values).length !== slots.size || Object.keys(values).some((k) => !slots.has(k)))
    throw Error('差し替え項目の過不足 ' + part.id)
  for (const { key, kind } of part.slots) {
    const v = values[key]
    if (typeof v !== 'string' || (!v.trim() && kind !== 'alt') || v.length > 480 || v.includes('\0'))
      throw Error('無効な値 ' + key)
    if (kind === 'clock' && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v)) throw Error('時刻の形式 ' + key)
    if (kind === 'src' && !/^media\/[a-z0-9-]+\.webp$/.test(v)) throw Error('写真のパス ' + key)
    if (kind === 'destination' && !/^#[a-z][\w-]*$/i.test(v)) throw Error('リンクの形式 ' + key)
  }
  const used = new Set<string>()
  const html = template.replace(/\{\{([a-z0-9-]+)\}\}/g, (_, key: string) => {
    if (!slots.has(key)) throw Error('未定義の項目 ' + key)
    used.add(key)
    return escapeHtml(values[key])
  })
  if (used.size !== slots.size) throw Error('未使用の差し替え項目')
  return html
}

export function compose(bundle: Bundle, input: Composition, photos: Brief['photos']): Design {
  const { catalog, templates, css } = bundle
  const composition = compositionSchema.parse(input)
  if (sha(css) !== catalog.cssSha256) throw Error('CSS のハッシュ不一致')
  validateCss(css)
  const groups = { header: '', main: '', footer: '' }
  const zones: Zone[] = []
  const seen = new Set<string>()
  for (const { id, values } of composition.parts) {
    const part = catalog.parts.find((p) => p.id === id)
    const template = templates.get(id)
    if (!part || !template || seen.has(id)) throw Error('未登録または重複した部品 ' + id)
    seen.add(id)
    zones.push(part.position)
    groups[part.position] += fill(part, template, values)
  }
  if (!/^(header)?(main)+(footer)?$/.test(zones.join(''))) throw Error('ページの順序が不正です。')
  const markup = groups.header + '<main>' + groups.main + '</main>' + groups.footer
  const body = validateBody(markup, photos).normalized
  return { title: composition.title, description: composition.description, body, css, decisions: [] }
}
