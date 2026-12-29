import { z } from 'zod'
import type { Brief, Plan } from './model'
import { defaultBlock, requestedAction, requestedSections, type Section } from './planner'
import { briefSchema, planSchema } from './schema'

export const engineName = 'Apple Foundation Models / SystemLanguageModel'
const fieldNames = {
  見どころ: 'highlights',
  当日の流れ: 'schedule',
  参加料金: 'pricing',
  アクセス: 'access',
  よくある質問: 'faq',
} as const satisfies Record<string, Section>

const sectionName = z.enum(Object.keys(fieldNames) as (keyof typeof fieldNames)[])
const prose = (limit: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(limit)
    .refine((text) => {
      // Operational facts belong in typed sections, never in creative copy.
      const normalized = text.normalize('NFKC')
      return !/(?:https?:\/\/|[\d,]+\s*円|\d{1,2}月\d{1,2}日|\d{1,2}(?:時(?!間)|:\d{2}))/.test(
        normalized,
      )
    })
export const proposalSchema = z.strictObject({
  sections: z
    .array(sectionName)
    .max(5)
    .refine((choices) => new Set(choices).size === choices.length, '部品が重複しています。'),
  headline: prose(80),
  intro: prose(220),
  highlights: z.array(z.strictObject({ label: prose(48), text: prose(120) })).length(3),
  action: z.enum([
    '予約する',
    '参加を申し込む',
    '問い合わせる',
    'チケットを購入',
    '参加登録する',
    '資料を請求',
  ]),
  closing: prose(80),
})
export type Proposal = z.infer<typeof proposalSchema>

export const recordingSchema = z.strictObject({
  engine: z.literal(engineName),
  capturedAt: z.iso.datetime(),
  elapsedMs: z.number().int().nonnegative(),
  brief: briefSchema,
  proposal: proposalSchema,
})
export type Recording = z.infer<typeof recordingSchema>

// A recognized list in the brief is authoritative. Otherwise the model chooses
// the middle sections. Both paths enforce explicit exclusions and CTA wording.
export function assemble(brief: Brief, proposal: Proposal): Plan {
  const { sections, headline, intro, highlights, action, closing } = proposalSchema.parse(proposal)
  const selected = requestedSections(
    brief,
    sections.map((name) => fieldNames[name]),
  )
  const blocks = selected.map((kind) => {
    const block = defaultBlock(kind, brief)
    if (kind === 'highlights') block.items = highlights
    return block
  })
  return planSchema.parse({
    name: brief.name,
    theme: brief.theme,
    action: requestedAction(brief, action),
    blocks: [
      { ...defaultBlock('hero', brief), title: headline, body: intro },
      ...blocks,
      { ...defaultBlock('cta', brief), title: closing },
    ],
  })
}
