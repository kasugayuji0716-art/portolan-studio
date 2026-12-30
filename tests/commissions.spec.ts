import { describe, it, expect } from 'vitest'
import { readFileSync, existsSync } from 'node:fs'
import { clients, commissions } from '../works/commissions/clients'
import { lodging, supply, recruiting } from '../works/commissions/terms'
import { modules, entries, compatible, stockLink } from '../registry/v6/catalog'
import { review } from '../registry/v6/contract'
import { calendar, itinerary, estimate, visit } from '../registry/v6/rules'
import { portable } from '../registry/v5/relations'
import { libraryGroups, items, parts, commissioned } from '../studio/src/inventory'
import { approach, diagramData } from '../tools/commissions/approach'
import { verifyCommissions, github } from '../tools/commissions/stock'
import { sha } from '../tools/edition/astra'
import pin from '../registry/v6.lock.json'
import { previewImages } from '../tools/commissions/assets'

describe('client research precedes design', () => {
  it.each(commissions)('%s preserves two perspectives, facts and observable outcomes', (id) => {
    const c = clients[id],
      plan = review(id)
    expect(c.audience.person).not.toContain(c.person)
    expect(c.questions.length).toBeGreaterThan(1)
    expect(new Set(plan.blocks.flatMap((b) => b.evidence))).toEqual(
      new Set(c.questions.map((_, i) => i)),
    )
    expect(plan.blocks.map((b) => b.part)).toEqual(compatible[id])
    for (const row of plan.blocks)
      for (const part of modules[row.part].parts) expect(portable).toContain(part)
    const doc = readFileSync('docs/clients.md', 'utf8')
    for (const line of [
      c.person,
      c.audience.person,
      c.request,
      c.metric,
      c.boundary,
      c.outcome,
      plan.trial,
    ])
      expect(doc).toContain(line)
  })
  it('stops on orphaned dependencies and incompatible sections', () => {
    const plan = review('tomachi')
    expect(() => review('tomachi', { ...plan, blocks: [plan.blocks[0], plan.blocks[2]] })).toThrow(
      '先行部品',
    )
    expect(() =>
      review('tomachi', {
        ...plan,
        blocks: [plan.blocks[0], plan.blocks[1], plan.blocks[1], plan.blocks[2]],
      }),
    ).toThrow('重複')
    expect(() => review('kasane', plan)).toThrow('不一致')
    expect(() =>
      review('tomachi', { ...plan, blocks: [plan.blocks[1], plan.blocks[0], plan.blocks[2]] }),
    ).toThrow('位置')
  })
  it('the record is data, not a code or image injection channel', () => {
    const plan = review('kasane')
    expect(() => review('kasane', { ...plan, code: 'untrusted' })).toThrow()
    const photos = plan.blocks[0].photos
    photos.reverse()
    expect(() => review('kasane', plan)).toThrow('品番')
    photos[0] = 'grove'
    expect(() => review('kasane', plan)).toThrow('取り違え')
    photos.length = 0
    expect(() => review('kasane', plan)).toThrow('点数')
  })
  it('rejects ungrounded, missing and duplicated evidence', () => {
    const plan = review('misakino')
    plan.blocks[0].evidence = [99]
    expect(() => review('misakino', plan)).toThrow('依頼にない根拠')
    plan.blocks[0].evidence = [0, 0]
    expect(() => review('misakino', plan)).toThrow('重複')
    for (const block of plan.blocks) block.evidence = [0]
    expect(() => review('misakino', plan)).toThrow('未回答')
  })
  it('the annotated inventory resolves each captured part exactly once', () => {
    expect(new Set(items.map((p) => p.id)).size).toBe(items.length)
    expect(libraryGroups.reduce((n, g) => n + g.count, 0)).toBe(items.length)
    expect(parts).toHaveLength(43)
    expect(commissioned).toHaveLength(entries.length)
    expect(
      items
        .filter((i) => i.portable)
        .map((i) => i.id)
        .sort(),
    ).toEqual([...portable].sort())
    for (const id of entries)
      expect(commissioned.filter((it) => it.url === stockLink(id))).toHaveLength(1)
    for (const s of previewImages) expect(existsSync('works/commissions/screens/' + s)).toBe(true)
  })
  it('embeds the same accepted components and actual rule outputs in the diagram', async () => {
    const html = await approach(),
      data = diagramData()
    expect(html).not.toContain('/*PORTOLAN_CASES*/')
    for (const row of data) {
      expect(html).toContain(row.module)
      for (const example of row.test) expect(html).toContain(example[1])
    }
    expect(data[0].test[0][1]).toContain('送迎の対象外')
    expect(data[0].test[1][1]).toContain('39,600')
    expect(data[1].test[1][1]).toContain('送料 ¥0')
    expect(data[2].test[0][1]).toContain('保存を止めます')
  })
})
describe('pinned commission supply', () => {
  it('checks the pinned dossier, components and every screenshot', async () => {
    const files = new Set<string>()
    const result = await verifyCommissions(async (revision, path) => {
      expect(revision).toBe(pin.revision)
      files.add(path)
      return sha(readFileSync(path))
    })
    expect(result).toMatchObject({ files: 34, sections: 9, screens: 18, digest: pin.digest })
    expect(files.size).toBe(34)
  })
  it('stops before accepting mismatched or unknown files', async () => {
    await expect(
      verifyCommissions(async (_revision, path) =>
        path.endsWith('terms.ts') ? 'changed' : sha(readFileSync(path)),
      ),
    ).rejects.toThrow('不一致')
    await expect(github(pin.revision, 'other.txt')).rejects.toThrow('対象外')
  })
})
describe('operational terms of the fictional businesses', () => {
  it('a single pickup for the party, only for advertised trains and Fridays', () => {
    for (const day of lodging.dates) {
      expect(calendar(day)).toContain('（金）')
      for (const option of ['bring', 'soup'] as const) {
        expect(itinerary(day, '19:12', option)?.train.checkIn).toBe('19:35')
        expect(itinerary(day, '20:42', option)?.total).toBe(option === 'bring' ? 36000 : 39600)
        expect(itinerary(day, '21:18', option)).toBeNull()
      }
    }
    expect(() => itinerary('2027-04-03', '19:12', 'bring')).toThrow()
    expect(() => itinerary('2027-04-02', '20:41', 'bring')).toThrow()
  })
  it('freight changes on subtotal, each purchase stands alone', () => {
    expect(estimate('K-01', 'initial', 12)).toMatchObject({ shipping: 880, total: 22000, weeks: 4 })
    expect(estimate('K-01', 'initial', 13)).toMatchObject({ shipping: 0, total: 22880 })
    expect(estimate('K-01', 'repeat', 1)).toMatchObject({ shipping: 880, total: 2640, weeks: 2 })
    for (const p of supply.products)
      for (const m of ['initial', 'repeat'] as const) {
        for (const n of [0, NaN, 4.1, -1, 61, Infinity, supply[m] - 1])
          expect(() => estimate(p.id, m, n)).toThrow()
        for (let n = supply[m]; n <= 60; n++) {
          const q = estimate(p.id, m, n)
          expect(q.total).toBe(n * p.price + (p.price * n < 22000 ? 880 : 0))
        }
      }
    expect(() => estimate('K-04', 'initial', 14)).toThrow()
  })
  it('a visit is a dated list of selected questions only', () => {
    const q = recruiting.periods.map((p) => p.ask)
    for (const d of recruiting.visits) {
      expect(calendar(d)).toContain('（水）')
      expect(visit(d, [])).toBeNull()
      expect(visit(d, [q[2], q[0]])).toBe(visit(d, [q[0], q[2]]))
      expect(visit(d, [q[1]])).not.toContain(q[2])
      expect(() => visit(d, [q[0], q[0]])).toThrow()
      expect(() => visit(d, ['対象外'])).toThrow()
    }
    expect(() => visit('2027-04-14', q)).toThrow()
  })
})
