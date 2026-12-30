import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Review, Proof } from '../../registry/v5/contract'
export { assessment, type Review } from '../../registry/v5/contract'
import { verifyReceipt, sha } from '../edition/astra'
import { briefs, pages, type Brand } from '../../works/series/briefs'
import { catalog, ids, palettes, partsFor, type PartId } from '../../registry/v5/catalog'
import photos from '../../works/series/photography.json'
import { repeatedPhotos } from '../../registry/v5/composition'
import { inherited } from '../../registry/v5/relations'
import { answer, examples, previewVariant, promptFor, planFor, wireFor, type Design } from './brief'
export const file = (path: string): unknown => JSON.parse(readFileSync(path, 'utf8'))
export const runFolder = (key: Brand) => 'works/series/' + key
export async function readRun(
  key: Brand,
  folder = runFolder(key),
  inputs = { text: promptFor(key), images: examples(key) },
) {
  const raw = await verifyReceipt(folder, inputs.text, wireFor(key))
  const log = file(join(folder, 'receipt.json')) as Proof
  if (
    !log.bannerMatchesModel ||
    JSON.stringify(log.images) !==
      JSON.stringify(inputs.images.map(({ name, bytes }) => ({ name, sha256: sha(bytes) })))
  )
    throw Error('モデルまたは添付画像が記録と異なります ' + key)
  return { raw: answer.parse(raw), log }
}
const includesAll = (x: string[], y: string[]) =>
  JSON.stringify([...x].sort()) === JSON.stringify([...y].sort())
export function inspect(key: Brand, proposal: Design) {
  const b = briefs[key]
  const errors: string[] = []
  if (!palettes[key].some((p) => p === proposal.brand.palette)) errors.push('未承認の色')
  if (
    !includesAll(
      proposal.items.map((i) => i.id),
      b.items.map((i) => i.id),
    )
  )
    errors.push('品目の不一致')
  if (
    proposal.rationale.length < 3 ||
    proposal.rationale.length > 5 ||
    proposal.rationale.some((r) => !r.reason.trim())
  )
    errors.push('採用理由の不足または過剰')
  if (
    !includesAll(
      proposal.references.map((i) => i.id),
      b.references.map((i) => i.id),
    )
  )
    errors.push('参考先の不一致')
  if (proposal.steps.length !== (key === 'cuepin' ? 3 : 0)) errors.push('手順の不一致')
  const { id, atoms, reference } = proposal.brand.signature
  if (
    !/^[A-Z][a-zA-Z]{2,52}$/.test(id) ||
    ids.includes(id as PartId) ||
    inherited.some((p) => p.id === id) ||
    id === 'PinBoard' ||
    !b.references.some((i) => i.id === reference)
  )
    errors.push('新部品の識別子または根拠')
  if (
    atoms.length < 3 ||
    atoms.length > 5 ||
    !atoms.includes('label') ||
    !atoms.includes('number') ||
    new Set(atoms).size !== atoms.length
  )
    errors.push('組版の要素')
  const lex = (v: unknown) => {
    if (
      typeof v === 'string' &&
      (/[<>\u0000-\u001f\u202a-\u202e\u2066-\u2069]|https?:|javascript:|data:|\\/iu.test(v) ||
        v.length > 320)
    )
      errors.push('不正なテキスト')
    if (v && typeof v === 'object') Object.values(v).forEach(lex)
  }
  lex(proposal)
  const lead = proposal.home.blocks[0],
    other = proposal.alternative.cover
  if (lead?.part === other.part && lead.variant === other.variant) errors.push('比較対象が同じ')
  const all = new Set<string>()
  for (const page of pages) {
    const fields = b.routes[page],
      blocks = proposal[page].blocks
    const candidate = page === 'home' ? [blocks, previewVariant(proposal).home.blocks] : [blocks]
    for (const [pos, rows] of candidate.entries()) {
      const tag = page + (pos ? ' B' : ' A')
      for (const err of planFor(
        fields.data,
        rows.map((s) => s.part),
        fields.goals,
      ))
        errors.push(tag + ' ' + err)
      for (const block of rows) {
        const { part, variant, image, line1, line2 } = block
        all.add(part)
        for (const c of partsFor(part)) all.add(c)
        if (!catalog[part].variants.includes(variant)) errors.push(tag + ' バリエーション ' + part)
        if (!block.english.trim()) errors.push(tag + ' 欧文なし ' + part)
        if (!line1.trim() || [line1, line2].some((l) => Array.from(l).length > 10))
          errors.push(tag + ' 見出し長 ' + part + ' ' + line1 + ' ' + line2)
        if (!block.reason.trim()) errors.push(tag + ' 理由なし ' + part)
        const meaningful = ['StillLife', 'PhotoEssay', 'Launch', 'Desk'].includes(part)
        if ((image || meaningful) && !photos.some((p) => p.site === key && p.id === image))
          errors.push(tag + ' 画像 ' + part + ' ' + image)
        if (image && !meaningful && part !== 'Panorama') errors.push(tag + ' 動的な画像の上書き ' + part)
        if (part === 'Panorama' && image !== proposal.items[0]?.id)
          errors.push(tag + ' 表紙と一覧の不一致')
      }
    }
  }
  if (key === 'cuepin' && lead?.image !== proposal.detail.blocks[0]?.image)
    errors.push('ポスターが一致しない')
  for (const { part } of proposal.rationale)
    if (!all.has(part) && part !== id) errors.push('未使用の採用理由 ' + part)
  return [...new Set(errors)]
}
export function applyReview(key: Brand, raw: Design, review: Review) {
  const staged = structuredClone(raw)
  for (const edit of review.adjustments) {
    const row =
      edit.page === 'alternative'
        ? staged.alternative.cover
        : staged[edit.page].blocks.find((b) => b.part === edit.part)
    if (!row || row.part !== edit.part || row[edit.field] !== edit.was)
      throw Error('修正前の値が一致しません ' + key)
    row[edit.field] = edit.set
  }
  for (const edit of review.annotations ?? []) {
    if (!edit.set.trim()) throw Error('空の記録')
    const { id, was, set } = edit
    if (edit.target === 'intent') {
      const page = pages.find((p) => p === id)
      if (!page || staged[page].intent !== was) throw Error('ページの目的が一致しません')
      staged[page].intent = set
    } else if (edit.target === 'reference') {
      const ref = staged.references.find((r) => r.id === id)
      if (!ref || ref.change !== was) throw Error('参考先が一致しません')
      ref.change = set
    } else {
      if (id !== 'brand' || staged.brand.art !== was) throw Error('方針が一致しません')
      staged.brand.art = set
    }
  }
  const issues = inspect(key, answer.parse(staged))
  if (issues.length) throw Error(key + ' ' + issues.join('、'))
  const alternate = previewVariant(staged)
  if (key === 'cuepin' && alternate.home.blocks[0].image !== staged.detail.blocks[0].image)
    throw Error('比較画面のポスターが一致しません')
  const chosen = review.adopt === 'A' ? staged : alternate
  const conflicts = repeatedPhotos((review.adopt === 'A' ? raw : previewVariant(raw)).home.blocks)
  if (repeatedPhotos(chosen.home.blocks).length)
    throw Error('採用案で表紙と読み物の写真が重複しています')
  return { A: staged, B: alternate, chosen, conflicts }
}
