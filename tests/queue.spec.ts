import { expect, it, describe } from 'vitest'
import { Queue } from '../tools/yard/queue'
import { attest } from '../tools/yard/seal'
const success = async () => 'ok'
describe('review queue', () => {
  it('waits for references, then retries the dependent branch only', async () => {
    const q = new Queue([
      { id: 'a', label: 'a', requires: [], run: success },
      {
        id: 'b',
        label: 'b',
        requires: ['a'],
        run: async (count) => {
          if (count === 1) throw Error('gap')
          return 'ok'
        },
      },
      { id: 'c', label: 'c', requires: ['a'], run: success },
      { id: 'd', label: 'd', requires: ['b', 'c'], run: success },
    ])
    await q.run()
    expect(q.summary().map((t) => t.state)).toEqual(['passed', 'failed', 'passed', 'blocked'])
    expect(() => q.assertComplete()).toThrow(/未完了/)
    await q.run('b')
    expect(q.summary().map((t) => t.attempts)).toEqual([1, 2, 1, 1])
    expect(q.status('d')).toBe('passed')
    q.assertComplete()
    await q.run('c')
    expect(q.summary().map((t) => t.attempts)).toEqual([1, 2, 2, 2])
    await expect(q.run('other')).rejects.toThrow()
  })
  it('does not duplicate work while running', async () => {
    const q = new Queue([{ id: 'a', label: 'a', requires: [], run: success }])
    const work = q.run()
    await expect(q.run()).rejects.toThrow(/実行中/)
    await work
    expect(q.summary()[0].attempts).toBe(1)
  })
  it('rejects a cycle and an unverified artifact', () => {
    expect(() => new Queue([{ id: 'x', label: 'x', requires: ['x'], run: success }])).toThrow(/依存先/)
    expect(() => new Queue([]).assertComplete()).toThrow()
    expect(() => attest({ file: 'approved' }, { file: 'changed' })).toThrow(/承認/)
  })
})
