import { catalog, type PartId } from './catalog'
import type { Block, Design } from './contract'
import { pages, type Brand, type Leaf } from '../../works/series/briefs'

// Ordered roles are portable. Illustration, tone, names, dimensions and destinations are late-bound.
export type Layout = {
  parts: PartId[]
  requires: string[]
  serves: string[]
  instances: { brand: Brand; page: Leaf; variants: string[] }[]
}
export type RecordOfLayouts = Record<string, Layout>
export function distil(designs: Record<Brand, Design>) {
  const layouts: RecordOfLayouts = {}
  for (const [brand, design] of Object.entries(designs) as [Brand, Design][]) {
    for (const page of pages) {
      const parts = design[page].blocks.map((b) => b.part)
      const id = parts.join('.')
      const record = (layouts[id] ??= {
        parts,
        requires: [...new Set(parts.map((p) => catalog[p].need))],
        serves: [...new Set(parts.flatMap((p) => catalog[p].serves))],
        instances: [],
      })
      record.instances.push({ brand, page, variants: design[page].blocks.map((b) => b.variant) })
    }
  }
  return layouts
}

export function compatible(layouts: RecordOfLayouts, data: string[], goals: string[]) {
  return Object.values(layouts).filter(
    (layout) =>
      layout.requires.every((d) => data.includes(d)) && goals.every((g) => layout.serves.includes(g)),
  )
}

export function bindLayout(layout: Layout, content: Block[], variants: string[]) {
  if (
    new Set(content.map((b) => b.part)).size !== content.length ||
    content.length !== layout.parts.length ||
    layout.parts.length !== variants.length
  )
    throw Error('部品の過不足')
  return layout.parts.map((part, i) => {
    const copy = content.find((b) => b.part === part)
    if (!copy || !catalog[part].variants.includes(variants[i]))
      throw Error('部品に合わない原稿または配置 ' + part)
    return { ...copy, variant: variants[i] }
  })
}

export function replay(layouts: RecordOfLayouts, brand: Brand, design: Design) {
  const result = structuredClone(design)
  for (const page of pages) {
    const matches = Object.values(layouts).flatMap((layout) =>
      layout.instances
        .filter((i) => i.page === page && i.brand === brand)
        .map((i) => ({ layout, variants: i.variants })),
    )
    if (matches.length !== 1) throw Error('構成の登録に過不足があります ' + brand + '/' + page)
    const [{ layout, variants }] = matches
    result[page].blocks = bindLayout(layout, result[page].blocks, variants)
  }
  return result
}

// The same photograph is intentional on a review desk and its teaser.
// Repeating an opening still as the editorial interlude is a different case.
export function repeatedPhotos(home: Block[]) {
  const lead = home[0]?.image
  if (!lead) return []
  return home
    .slice(1)
    .filter((b) => b.part === 'PhotoEssay' && b.image === lead)
    .map((b) => b.image)
}
