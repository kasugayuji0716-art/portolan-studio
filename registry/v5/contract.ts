import { pages } from '../../works/series/briefs'
import { z } from 'zod'
import { ids, signatureAtoms, colorways } from './catalog'
const text = z.string()
export const tuple = <T extends string>(xs: T[]) => xs as [T, ...T[]]
export const manifest = z.strictObject({
  premise: text,
  art: text,
  visitor: text,
  consistent: text,
  exception: text,
  palette: z.enum(tuple(Object.keys(colorways))),
  typeface: z.enum(['modern', 'serif', 'rounded']),
  space: z.enum(['air', 'steady']),
  signature: z.strictObject({
    id: text,
    name: text,
    reason: text,
    reference: text,
    atoms: z.array(z.enum(signatureAtoms)),
    gap: z.enum(['tight', 'calm', 'loose']),
    shape: z.enum(['plain', 'frame', 'underline']),
    ink: z.enum(['text', 'accent']),
    check: text,
  }),
})
const fields = {
  variant: text,
  english: text,
  line1: text,
  line2: text,
  copy: text,
  image: text,
  action: text,
  reason: text,
}
export const row = z.strictObject({ part: z.enum(ids), ...fields })
export const leaf = z.strictObject({ intent: text, blocks: z.array(row) })
const common = {
  references: z.array(z.strictObject({ id: text, adopt: text, change: text })),
  rationale: z.array(z.strictObject({ part: text, reason: text })),
  items: z.array(z.strictObject({ id: text, story: text, detail: text })),
  steps: z.array(z.strictObject({ name: text, body: text })),
}
export const answer = z.strictObject({
  brand: manifest,
  ...common,
  home: leaf,
  detail: leaf,
  more: leaf,
  alternative: z.strictObject({ cover: row, hypothesis: text }),
})
export type Design = z.infer<typeof answer>
export type Block = z.infer<typeof row>
const adjustment = z.strictObject({
  page: z.enum([...pages, 'alternative']),
  part: z.enum(ids),
  field: z.enum(['line1', 'line2', 'image', 'action', 'variant', 'english', 'copy', 'reason']),
  was: z.string(),
  set: z.string(),
  why: z.string().min(1),
})
export const assessment = z.strictObject({
  model: z.literal('gpt-6.3-astra'),
  origin: z.literal('session'),
  adopt: z.enum(['A', 'B']),
  reason: z.string().min(1),
  desktop: z.string().min(1),
  mobile: z.string().min(1),
  annotations: z
    .array(
      z.strictObject({
        target: z.enum(['intent', 'reference', 'art']),
        id: text,
        was: text,
        set: text,
        why: z.string().min(1),
      }),
    )
    .optional(),
  adjustments: z.array(adjustment),
  fixes: z.array(z.string().min(1)),
})
export type Review = z.infer<typeof assessment>

export type Measurement = {
  width: number
  height: number
  label: 'A' | 'B'
  headingBottom: number
  actionBottom: number
  visiblePins: number
  overflow: number
}
export type Proof = {
  images: { name: string; sha256: string }[]
  bannerMatchesModel: boolean
  cli: string
  startedAt: string
  completedAt: string
  outputSha256: string
  promptSha256: string
}
export type Portfolio = {
  design: Design
  conflicts: string[]
  log: Proof
  review: Review
  comparisons: Measurement[]
  original: Block
  alternate: Block
}
