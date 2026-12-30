import { z } from 'zod'
import { digest } from '../registry/src/digest'
import {
  directiveSchema,
  evidenceSchema,
  recipeSchema,
  resolveDirective,
  version,
  type Catalog,
  type Stock,
  type Result,
} from '../src/director/contracts'
import { checkStock } from '../src/director/registry'
import { devices, widths } from '../src/core/workflow'

const report = z.object({
  width: z.number(),
  contentWidth: z.number(),
  minTarget: z.number().min(44),
  issues: z.array(z.string()).length(0),
})
const receipt = z.object({
  revision: z.number().int().positive(),
  approved: z.number().int(),
  fault: z.literal(false),
  hash: z.string().regex(/^[0-9a-f]{64}$/),
  registry: z.object({ hash: z.string(), version: z.literal(version) }),
  reports: z.object({ desktop: report, mobile: report }),
  result: z.object({
    directive: directiveSchema,
    parts: z.array(recipeSchema).max(10),
    references: z.array(evidenceSchema).max(10),
    created: z.array(recipeSchema).min(1).max(4),
    usedStock: z.array(z.string()).max(10),
  }),
})

// Reconstruct the exact inputs to the renderer. An imported receipt is a
// reproducibility aid, never an authentication credential or publication grant.
export async function reconstruct(input: unknown, lib: Catalog) {
  const data = receipt.parse(input)
  if (data.approved !== data.revision || data.registry.hash !== lib.hash)
    throw Error('承認版または正本の版が一致しません。')
  for (const key of devices) {
    if (data.reports[key].width !== widths[key] || data.reports[key].contentWidth !== widths[key])
      throw Error('検証幅が違います。')
  }
  const { directive, parts, references, created, usedStock } = data.result
  const stock: Stock[] = []
  const custom = references.filter((ref) => !lib.sources.some((s) => s.id === ref.id))
  for (const id of usedStock) {
    const recipe = parts.find((p) => p.id === id)
    if (!recipe) throw Error('再利用した部品がありません。')
    const source = custom.find((s) => s.id === recipe.basis)
    const proof = await digest(JSON.stringify({ version, recipe, source }))
    const entry = {
      recipe,
      source,
      library: version,
      proof,
      checkedAt: new Date().toISOString(),
    } satisfies Stock
    await checkStock(entry, lib)
    stock.push(entry)
  }
  const additional = custom.filter((ref) => !stock.some((p) => p.source?.id === ref.id))
  if (additional.length > 1) throw Error('出典を再構成できません。')
  const result = resolveDirective(directive, lib, stock, additional[0])
  if (
    JSON.stringify(result.parts) !== JSON.stringify(parts) ||
    JSON.stringify(result.created) !== JSON.stringify(created)
  )
    throw Error('部品定義が一致しません。')
  return { result, hash: data.hash }
}

export async function candidates(result: Result, lib: Catalog) {
  const output = []
  for (const recipe of result.created) {
    const source = result.references.find(
      (r) => r.id === recipe.basis && !lib.sources.some((s) => s.id === r.id),
    )
    const proof = await digest(JSON.stringify({ version, recipe, source }))
    await checkStock(
      { recipe, source, proof, library: version, checkedAt: new Date().toISOString() },
      lib,
    )
    output.push({ recipe, source })
  }
  return output
}
