import { z } from 'zod'
import type { Recipe } from '../../registry/src/catalog'

export const model = 'gpt-6.3-astra' as const
export const version = '1.0.0'
export type Tree = Recipe['tree']
export type { Recipe }
const text = (limit: number) => z.string().trim().min(1).max(limit)
export const ident = z
  .string()
  .regex(/^[a-z][a-z0-9-]{1,46}$/)
  .refine((id) => !['constructor', 'prototype', 'to-string'].includes(id))
const hash = z.string().regex(/^[0-9a-f]{64}$/)
const https = z
  .string()
  .max(500)
  .url()
  .refine((s) => {
    if (!URL.canParse(s)) return false
    const url = new URL(s)
    return url.protocol === 'https:' && !url.username && !url.password && !url.search && !url.hash
  })
export const evidenceSchema = z.strictObject({
  id: ident,
  site: text(60),
  name: text(72),
  url: https,
  license: text(65),
  selector: text(72),
  pattern: text(140),
  document: https,
  outline: text(4400).regex(/^[a-z0-9(),]+$/),
  tags: z.record(z.string().regex(/^[a-z][a-z0-9]{0,18}$/), z.number().int().positive().max(301)),
  layout: z.array(text(32).regex(/^[a-z0-9-]+$/)).max(32),
  signature: hash,
})
export type Evidence = z.infer<typeof evidenceSchema>
export const recipeSchema = z.strictObject({
  id: ident,
  name: text(38),
  role: z.enum(['hero', 'section', 'end']),
  summary: text(140),
  basis: ident.nullable(),
  tree: z.custom<Tree>((v) => Array.isArray(v)),
})
const color = z.string().regex(/^#[0-9a-f]{6}$/i)
const dict = z.record(ident, text(100))
export const librarySchema = z.strictObject({
  version: z.literal(version),
  contract: z.literal('portolan.layout/1'),
  surface: hash,
  vocabulary: z.strictObject({ containers: dict, loops: dict, fields: dict, itemFields: dict }),
  palettes: z
    .array(
      z.strictObject({
        id: ident,
        name: text(26),
        background: color,
        ink: color,
        brand: color,
        tint: color,
        accent: color,
        font: z.enum(['serif', 'sans']),
        corner: z.number().int().min(0).max(40),
      }),
    )
    .min(1),
  photos: z
    .array(
      z.strictObject({
        id: ident,
        alt: text(100),
        number: z.number().int().positive(),
        url: https,
        hash,
        bytes: z.number().int().positive().max(1500000),
      }),
    )
    .min(1),
  sources: z.array(evidenceSchema),
  stock: z.array(recipeSchema).min(2),
})
export type Library = z.infer<typeof librarySchema>
export type Catalog = Library & {
  css: string
  delivery: 'external' | 'snapshot' | 'local'
  hash: string
}
export const lineSchema = z.strictObject({
  label: text(52),
  text: text(180),
  note: text(70).optional(),
  photo: ident.optional(),
})
export const sectionSchema = z.strictObject({
  use: ident,
  nav: text(10).optional(),
  eyebrow: text(42),
  title: text(60),
  body: z.string().trim().max(200),
  photo: ident.optional(),
  items: z.array(lineSchema).max(8),
  reason: text(200),
})
export const directiveSchema = z.strictObject({
  model: z.literal(model),
  library: z.literal(version),
  project: text(22),
  action: text(20),
  objective: text(190),
  palette: ident,
  design: text(200),
  imagery: text(200),
  checks: z.array(text(120)).max(6),
  create: z.array(z.strictObject({ recipe: recipeSchema, gap: text(180) })).max(4),
  sections: z.array(sectionSchema).min(3).max(10),
})
export const answerSchema = z.strictObject({ ticket: z.uuidv4(), directive: directiveSchema })
export type Directive = z.infer<typeof directiveSchema>
export type Section = z.infer<typeof sectionSchema>
export type Item = z.infer<typeof lineSchema>
export const briefSchema = text(1100).min(5)
export const stockSchema = z.strictObject({
  recipe: recipeSchema,
  source: evidenceSchema.optional(),
  library: z.literal(version),
  proof: hash,
  checkedAt: z.iso.datetime(),
})
export type Stock = z.infer<typeof stockSchema>
export type Result = {
  directive: Directive
  parts: Recipe[]
  created: Recipe[]
  references: Evidence[]
  usedStock: string[]
}
export const requestSchema = z.strictObject({
  ticket: answerSchema.shape.ticket,
  brief: briefSchema,
  source: evidenceSchema.optional(),
  stock: z.array(stockSchema).max(36),
  previous: directiveSchema.optional(),
  problem: text(400).optional(),
})
export type RequestData = z.infer<typeof requestSchema>

function requireThat(condition: unknown, problem: string): asserts condition {
  if (!condition) throw Error(problem)
}
const unique = (rows: { id: string }[]) => new Set(rows.map((item) => item.id)).size === rows.length
export function inspectRecipe(recipe: Recipe, lib: Library, extra?: Evidence) {
  const { vocabulary: v } = lib
  const leaves: string[] = []
  let count = 0
  function walk(node: Tree, row: boolean, depth: number) {
    requireThat(++count <= 48 && depth <= 7, '部品の階層またはノード数が上限を超えています。')
    if (typeof node === 'string') {
      requireThat(
        Object.hasOwn(row ? v.itemFields : v.fields, node),
        '使用できないフィールドか、データの範囲が違います。',
      )
      leaves.push(node)
      return
    }
    requireThat(
      Array.isArray(node) && node.length >= 2 && typeof node[0] === 'string',
      '部品の構造が不正です。',
    )
    const [type, ...children] = node
    const loop = Object.hasOwn(v.loops, type)
    requireThat(
      (loop && !row) || Object.hasOwn(v.containers, type),
      '未対応の配置・入れ子を検出しました。',
    )
    if (type === 'fold') {
      requireThat(
        leaves.includes('each') &&
          row &&
          !leaves.includes('fold') &&
          children[0] === 'label' &&
          children.length >= 2,
        '開閉枠は each の中で項目名を先頭にして一つだけ配置できます。',
      )
      leaves.push(type)
    }
    if (loop) leaves.push(type)
    for (const child of children) walk(child, row || loop, depth + 1)
  }
  walk(recipe.tree, false, 1)
  requireThat(new Set(leaves).size === leaves.length, '同じフィールドや反復を複数回配置できません。')
  const has = (word: string) => leaves.includes(word)
  const times = (word: string) => leaves.filter((s) => s === word).length
  requireThat(times('heading') === 1, '各部品には見出しが一つ必要です。')
  requireThat(
    times('action') === (recipe.role === 'hero' ? 1 : 0) &&
      times('finish') === (recipe.role === 'end' ? 1 : 0),
    '開始・終了ボタンの種類か位置が不正です。',
  )
  requireThat(recipe.role !== 'hero' || times('photo') === 1, '表紙には実写が1枚必要です。')
  requireThat(times('each') + times('choices') + times('disclosure') <= 1, '反復は1部品に1回までです。')
  const loop = has('each') || has('choices') || has('disclosure')
  requireThat(!loop || has('text'), '反復項目では本文を表示します。')
  requireThat(!has('each') || has('label'), '反復する項目には名称を表示します。')
  requireThat(
    !recipe.basis || lib.sources.some((r) => r.id === recipe.basis) || extra?.id === recipe.basis,
    '参考元の記録が見つかりません。',
  )
  return { loop, has }
}
export function inspectLibrary(lib: Library) {
  requireThat(
    [lib.sources, lib.stock, lib.photos, lib.palettes].every((list) => unique(list)),
    '台帳内に重複したIDがあります。',
  )
  lib.stock.forEach((recipe) => inspectRecipe(recipe, lib))
  return lib
}
export function verifySource(source: Evidence, lib: Library) {
  const input = evidenceSchema.parse(source)
  const base = lib.sources.find((r) => r.id === input.id)
  if (base) requireThat(JSON.stringify(base) === JSON.stringify(input), '参考元が正本と一致しません。')
  else requireThat(input.id === 'ref-' + input.signature.slice(0, 16), '出典の識別子が一致しません。')
  return input
}
export function resolveDirective(
  value: unknown,
  lib: Library,
  stock: Stock[] = [],
  source?: Evidence,
): Result {
  const directive = directiveSchema.parse(value)
  requireThat(
    lib.palettes.some((p) => p.id === directive.palette),
    '指定の配色はライブラリにありません。',
  )
  const all = new Map(lib.stock.map((p) => [p.id, p]))
  const refs = new Map(lib.sources.map((p) => [p.id, p]))
  const stockIds = new Set<string>()
  for (const entry of stock) {
    const { recipe, source: from } = stockSchema.parse(entry)
    requireThat(!all.has(recipe.id), 'ストックと正本でIDが競合しています。')
    inspectRecipe(recipe, lib, from)
    all.set(recipe.id, recipe)
    stockIds.add(recipe.id)
    if (from) {
      requireThat(
        from.id === recipe.basis && from.id === 'ref-' + from.signature.slice(0, 16),
        'ストックの出典が部品と一致しません。',
      )
      if (refs.has(from.id))
        requireThat(refs.get(from.id)!.url === from.url, '同じ参考構造に異なる出典が指定されました。')
      refs.set(from.id, from)
    }
  }
  if (source) {
    verifySource(source, lib)
    if (refs.has(source.id))
      requireThat(refs.get(source.id)!.url === source.url, '同じ参考構造に異なる出典が指定されました。')
    refs.set(source.id, evidenceSchema.parse(source))
  }
  const created: Recipe[] = []
  requireThat(unique(directive.create.map((c) => c.recipe)), '追加部品のIDが重複しています。')
  for (const { recipe } of directive.create) {
    const existing = all.get(recipe.id)
    if (existing) {
      requireThat(
        stockIds.has(recipe.id) && JSON.stringify(existing) === JSON.stringify(recipe),
        '既存部品と異なる定義を同じIDで登録できません。',
      )
      continue
    }
    requireThat(
      ![...all.values()].some((other) => JSON.stringify(other.tree) === JSON.stringify(recipe.tree)),
      '同一構造の部品が存在します。既存IDを利用してください。',
    )
    inspectRecipe(recipe, lib, recipe.basis ? refs.get(recipe.basis) : undefined)
    all.set(recipe.id, recipe)
    created.push(recipe)
  }
  const parts = directive.sections.map((section, index) => {
    const part = all.get(section.use)
    requireThat(part, '未登録の部品「' + section.use + '」です。定義または既存IDが必要です。')
    requireThat(
      part.role === (index === 0 ? 'hero' : index === directive.sections.length - 1 ? 'end' : 'section'),
      '部品の位置が役割と一致しません。',
    )
    const { has, loop } = inspectRecipe(part, lib, part.basis ? refs.get(part.basis) : undefined)
    requireThat(loop === !!section.items.length, '部品と反復データの件数が一致しません。')
    requireThat(!has('choices') || section.items.length >= 2, '切替には少なくとも2つの候補が必要です。')
    requireThat(has('body') || !section.body, '表示できない本文が指定されています。')
    const photoExists = (id?: string) => lib.photos.some((p) => p.id === id)
    requireThat(
      has('photo') ? photoExists(section.photo) : !section.photo,
      '写真IDまたは配置が正本にありません。',
    )
    for (const item of section.items) {
      requireThat(
        has('media') ? photoExists(item.photo) : !item.photo,
        '項目の実写が定義に適合しません。',
      )
      requireThat(has('note') === !!item.note, '注記のデータが定義に適合しません。')
    }
    return part
  })
  requireThat(
    directive.create.every((c) => parts.some((p) => p.id === c.recipe.id)),
    '未使用の部品は登録できません。',
  )
  if (source)
    requireThat(
      parts.some((part) => part.basis === source.id),
      '依頼した参考構造の採用を確認できません。',
    )
  const references = [...refs.values()].filter((ref) => parts.some((p) => p.basis === ref.id))
  return {
    directive,
    parts,
    created,
    references,
    usedStock: [...new Set(parts.filter((r) => stockIds.has(r.id)).map((r) => r.id))],
  }
}
