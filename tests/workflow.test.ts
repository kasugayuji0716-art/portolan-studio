import { expect, it } from 'vitest'
import {
  approve,
  begin,
  canExport,
  complete,
  differences,
  passed,
  receive,
  snapshot,
  steps,
  type Job,
} from '../src/core/workflow'
import { candidates, reconstruct } from '../scripts/candidate'
import { lib, result } from './helpers'

const make = (scenario = 'family'): Job => ({
  revision: 8,
  attempt: 1,
  request: '架空の申込み',
  origin: 'recorded',
  result: result(scenario),
  html: '<html></html>',
  hash: 'a'.repeat(64),
  fault: false,
  reports: {},
})
const report = (width: number, problem = false) => ({
  width,
  contentWidth: width,
  minTarget: 46,
  issues: problem ? ['画面外'] : [],
  duration: 120,
})
function success() {
  const first = receive(make(), 8, 1, 'desktop', report(1200))
  return receive(first, 8, 1, 'mobile', report(390))
}
it('can only store or export after two independent measurements', () => {
  const a = make()
  expect(() => approve(a)).toThrow()
  const b = receive(a, 8, 1, 'mobile', report(390))
  expect(() => approve(b)).toThrow()
  const c = receive(b, 8, 1, 'desktop', report(1200))
  expect(complete(c)).toBe(true)
  expect(passed(c)).toBe(true)
  expect(canExport(c)).toBe(false)
  expect(canExport(approve(c))).toBe(true)
  expect(canExport({ ...approve(c), revision: 9 })).toBe(false)
  expect(snapshot(c)).not.toHaveProperty('html')
  expect(steps.slice(3, 5).map((s) => s.needs)).toEqual([[2], [2]])
  expect(steps.slice(5).map((s) => s.needs)).toEqual([
    [3, 4],
    [3, 4],
  ])
})
it('ignores stale, misrouted, late and duplicate measurements and revokes approval on retry', () => {
  const a = approve(success())
  const retry = begin({ ...a, exported: 8 })
  expect(retry.approved).toBeUndefined()
  expect(retry.exported).toBeUndefined()
  expect(receive(retry, 7, 2, 'desktop', report(1200))).toBe(retry)
  expect(receive(retry, 8, 1, 'desktop', report(1200))).toBe(retry)
  expect(receive(retry, 8, 2, 'desktop', report(390))).toBe(retry)
  const b = receive(retry, 8, 2, 'mobile', report(390, true))
  expect(receive(b, 8, 2, 'mobile', report(390))).toBe(b)
  const c = receive(b, 8, 2, 'desktop', report(1200))
  expect(complete(c)).toBe(true)
  expect(() => approve(c)).toThrow()
  expect(canExport(c)).toBe(false)
})
it('describes observable revisions', () => {
  expect(differences(make(), make('cape'))).toContain('部品・順序')
  expect(differences(make(), make('coffee'))).toContain('配色')
  expect(differences(make(), { ...make(), fault: true })).toBe('ボタン幅')
})
const receipt = () => ({
  ...snapshot(approve(success())),
  registry: { version: lib.version, hash: lib.hash },
})
it('builds review candidates without model copy, brief or project content', async () => {
  const data = receipt()
  const restored = await reconstruct(data, lib)
  const rows = await candidates(restored.result, lib)
  expect(JSON.parse(JSON.stringify(rows))).toEqual([{ recipe: data.result.created[0] }])
  expect(JSON.stringify(rows)).not.toMatch(/架空の申込み|岬のアトリエ|1,200円|家族みんな/)
})
it('rejects edited or non-approved records during promotion', async () => {
  const valid = receipt()
  for (const bad of [
    { ...valid, fault: true },
    { ...valid, approved: 4 },
    { ...valid, registry: { hash: 'wrong', version: '1.0.0' } },
    { ...valid, reports: { desktop: report(1200), mobile: report(390, true) } },
  ]) {
    await expect(reconstruct(bad, lib)).rejects.toThrow()
  }
  const changed = structuredClone(valid)
  changed.result.parts[0].name = '変更された部品'
  await expect(reconstruct(changed, lib)).rejects.toThrow('一致')
})
