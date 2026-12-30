import { describe, it, expect } from 'vitest'
import {
  alternative,
  canAdd,
  restore,
  totals,
  visits,
  itinerary,
  type Visit,
} from '../works/open-yard/production/plan'
import { intake, readProgram, missing, input, checkDirection } from '../tools/yard/intake'
const { ops, baseline, photos, plan } = intake()
const list = visits(ops)
const byId = (id: string) => list.find((v) => v.id === id)!
const forge = byId('0-forge-1000'),
  glass = byId('0-glass-1045'),
  later = byId('0-glass-1130')
describe('公開前に運営が確定した事実だけを使う', () => {
  it('未確定の徒歩時間をゼロ分とみなさない', () => {
    expect(missing(baseline)).toEqual(['forge:glass'])
    expect(canAdd([forge], later, baseline)?.type).toEqual('unknown')
    expect(missing(ops)).toEqual([])
    expect(canAdd([forge], later, ops)).toBeNull()
  })
  it('回答で確認済みの経路を書き換えない', () =>
    expect(() => readProgram(ops, input('confirmation'))).toThrow(/上書き/))
  it('会場IDと時刻表を検証する', () => {
    const bad = structuredClone(ops)
    bad.venues[0].starts[0] = ['10:00', '10:01']
    expect(() => readProgram(bad)).toThrow(/重複/)
    expect(() => readProgram({ ...ops, walks: {} })).toThrow(/会場間/)
    expect(() => readProgram({ ...ops, full: ['0-test-1000'] })).toThrow(/満席/)
  })
  it('AIが未登録の工房や参照元を追加したら止める', () => {
    expect(() => checkDirection({ ...plan, order: plan.order.slice(1) }, ops, photos, [])).toThrow(
      /工房/,
    )
    expect(() => checkDirection(plan, ops, photos, [])).toThrow(/出典/)
  })
})
describe('次の工房へ歩いて間に合うか', () => {
  it('移動に7分不足。次の11時30分を提案する', () => {
    expect(canAdd([forge], glass, ops)).toMatchObject({ type: 'walk', minutes: 7 })
    expect(alternative([forge], glass, list, ops)).toEqual(later)
    expect(canAdd([glass], forge, ops)).toMatchObject({ type: 'walk', minutes: 7 })
  })
  it('終了後の余白と徒歩時間が同じなら追加できる', () => {
    expect(canAdd([forge], { ...glass, start: forge.end + 12 }, ops)).toBeNull()
  })
  it('途中での立ち寄りは直後の予定にも間に合うこと', () => {
    const add = byId('0-wood-1050')
    expect(canAdd([forge, later], add, ops)).toBeNull()
    expect(canAdd([forge, later], { ...add, end: later.start - 1 }, ops)).toMatchObject({
      type: 'walk',
      minutes: 3,
    })
  })
  it('同日・同じ工房は一回だけ。別日・満席・過去の保存も処理する', () => {
    expect(list.length).toBe(36)
    expect(canAdd([forge], byId('0-forge-1320'), ops)?.type).toEqual('same-venue')
    expect(canAdd([], byId('0-letter-1000'), ops)?.type).toEqual('full')
    expect(canAdd([forge], byId('1-forge-1030'), ops)).toBeNull()
    const selected = restore(
      ['missing', forge.id, glass.id, forge.id, '0-letter-1000', later.id],
      list,
      ops,
    )
    expect(selected).toEqual([forge, later])
    expect(totals(selected, ops)).toEqual({ minutes: 75, walking: 12, cost: 0 })
    expect(itinerary(selected, ops)).toContain('徒歩 12分')
    expect(restore(null, list, ops)).toEqual([])
  })
  it('全36回の異なる2回、3回の組み合わせを別の定義と照合する', () => {
    const allowed = (items: Visit[]) => {
      if (items.some((v) => v.full)) return false
      const ordered = [...items].sort((a, b) => a.day - b.day || a.start - b.start)
      if (new Set(items.map((i) => i.day + '-' + i.venue.id)).size !== items.length) return false
      return ordered
        .slice(1)
        .every(
          (v, i) =>
            v.day !== ordered[i].day ||
            ordered[i].end + ops.walks[[v.venue.id, ordered[i].venue.id].sort().join(':')]! <= v.start,
        )
    }
    function assemble(items: Visit[]) {
      const accepted: Visit[] = []
      for (const item of items) {
        if (canAdd(accepted, item, ops)) return false
        accepted.push(item)
      }
      return true
    }
    let count = 0
    for (let a = 0; a < list.length; a++)
      for (let b = a + 1; b < list.length; b++) {
        const first = list[a],
          second = list[b]
        expect(assemble([first, second])).toBe(allowed([first, second]))
        count++
        for (const third of list.slice(b + 1)) {
          expect(assemble([first, second, third])).toBe(allowed([first, second, third]))
          for (const [before, next, extra] of [
            [first, second, third],
            [first, third, second],
            [second, third, first],
          ]) {
            if (allowed([before, next]))
              expect(!canAdd([before, next], extra, ops)).toBe(allowed([first, second, third]))
          }
          count++
        }
      }
    expect(count).toBe(7770)
  })
})
