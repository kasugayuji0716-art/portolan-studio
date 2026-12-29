import { z } from 'zod'
import { kinds, themes, type Brief, type Plan } from './model'

const name = z.string().trim().min(1).max(36)
const theme = z.enum(themes)

export const briefSchema = z.strictObject({
  name,
  theme,
  request: z.string().trim().min(5).max(500),
}) satisfies z.ZodType<Brief>

const item = z.strictObject({
  label: z.string().trim().min(1).max(48),
  text: z.string().trim().min(1).max(120),
})

const block = z
  .strictObject({
    kind: z.enum(kinds),
    title: z.string().trim().min(1).max(80),
    body: z.string().trim().max(220),
    items: z.array(item).max(4),
  })
  .refine(({ kind, items }) => {
    return kind === 'hero' || kind === 'cta' ? items.length === 0 : items.length > 0
  }, '先頭と末尾は項目なし、それ以外は1〜4項目が必要です。')

export const planSchema = z.strictObject({
  name,
  theme,
  action: z.string().trim().min(1).max(24),
  blocks: z
    .array(block)
    .min(2)
    .max(kinds.length)
    .refine(
      (list) => list[0]?.kind === 'hero' && list.at(-1)?.kind === 'cta',
      '先頭はhero、末尾はctaです。',
    )
    .refine(
      (list) => new Set(list.map((b) => b.kind)).size === list.length,
      '同じ種類のパーツは1つまでです。',
    ),
}) satisfies z.ZodType<Plan>
