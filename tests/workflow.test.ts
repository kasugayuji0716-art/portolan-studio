import { questionsFor } from '../src/core/questions'
import { it, expect } from 'vitest'
import { samples } from '../src/core/catalog'
import {
  start,
  revise,
  begin,
  record,
  approve,
  canExport,
  passed,
  phases,
  type Job,
} from '../src/core/workflow'
import { documentFor } from '../src/core/render'
const initial = start(samples[0])
const good = (width: number) => ({ width, contentWidth: width, duration: 5, minTarget: 44, issues: [] })
function complete(input: Job) {
  const job = begin(input)
  const result = record(job, job.revision, job.attempt, 'mobile', good(390))
  expect(passed(result)).toBe(false)
  expect(() => approve(result)).toThrow()
  return record(result, result.revision, result.attempt, 'desktop', good(1200))
}
it('両方の幅で合格し、明示承認した版だけが出力可能', () => {
  const checked = complete(initial)
  expect(canExport(checked)).toBe(false)
  const approved = approve(checked)
  expect(canExport(approved)).toBe(true)
  const updated = revise(approved, { plan: { ...approved.plan, action: '申し込む' } })
  expect(canExport(updated)).toBe(false)
  expect(updated.reports).toEqual({})
  expect(phases(updated, false, false, false).approval).toBe('待機中')
  expect(phases(approved, true, false, false).export).toBe('待機中')
})
it('検証失敗・別幅・旧版・前の試行の遅延応答を許可しない', () => {
  const first = begin(initial)
  const job = begin(first)
  for (const [revision, attempt, width] of [
    [0, 2, 390],
    [1, 1, 390],
    [1, 2, 1200],
  ]) {
    expect(record(job, revision, attempt, 'mobile', good(width))).toBe(job)
  }
  const failed = record(job, 1, 2, 'mobile', { ...good(390), issues: ['overflow'] })
  const final = record(failed, 1, 2, 'desktop', good(1200))
  expect(final.running).toBe(false)
  expect(() => approve(final)).toThrow()
  expect(record(final, 1, 2, 'mobile', good(390))).toBe(final)
  expect(phases(final, false, false, false).mobile).toBe('要修正')
})
it('部品の文字列をHTMLとして解釈せず、成果物はスクリプトやリモート資産を含まない', () => {
  const html = documentFor({
    ...initial.plan,
    name: '</title><script>bad()</script>',
    action: '<img src=x>',
  })
  expect(html).toContain('&lt;/title&gt;')
  expect(html).not.toMatch(/<script|<img|<link|src="https?:/i)
  expect(html).toContain('data:image/svg+xml')
  expect(html).toContain("default-src 'none'")
})

it('依頼で指定しなかった日付と金額を確認事項にし、明記されたら除外する', () => {
  expect(questionsFor(initial.brief, initial.plan)).toHaveLength(2)
  expect(
    questionsFor(
      { ...initial.brief, request: '灯台を巡る。８月２日。参加費は１,５００円。' },
      initial.plan,
    ),
  ).toEqual([])
})
