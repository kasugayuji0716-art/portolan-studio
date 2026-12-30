import { describe, it, expect } from 'vitest'
import { local, verify, digest, github } from '../tools/yard/library'
import { approveProposal, getJson, promptFor, readBrief } from '../tools/yard/proposal'
import { checkPair, options, ordered } from '../works/afternoon/choices'
import { intake } from '../tools/yard/intake'
import { visits } from '../registry/v3/plan'
import { sha } from '../tools/edition/astra'

const reply = approveProposal(getJson('works/afternoon/answer.json'))
const { ops } = intake()
const all = visits(ops)
const pairs = options(all, ops, reply.match)
describe('independent registry', () => {
  it('verifies the index before reading paths and fails closed', async () => {
    let reads = 0
    await expect(
      verify(async () => {
        reads++
        return '{"files":{"../data":"x"}}'
      }),
    ).rejects.toThrow(/台帳/)
    expect(reads).toBe(1)
    await expect(github('../data')).rejects.toThrow(/パス/)
    await expect(
      verify(async (path) => (path === 'Panel.tsx' ? 'changed' : local(path))),
    ).rejects.toThrow(/Panel/)
    await expect(
      verify(async () => {
        throw Error('offline')
      }),
    ).rejects.toThrow('offline')
  })
  it('prepares a bounded design request from reviewed facts and library contracts', async () => {
    const { files, index } = await verify(local)
    expect(sha(files['index.json'])).toBe(digest)
    expect(Object.keys(files)).toHaveLength(18)
    const prompt = promptFor(readBrief(), index)
    expect(prompt).toContain('90分')
    expect(prompt).toContain('VisitCard')
    expect(prompt).not.toContain('import {')
    expect(prompt.length).toBeLessThan(60000)
  })
})
describe('new feature and constrained reuse', () => {
  it('has three feasible pairs in walking order, including an exact deadline', () => {
    expect(ordered(pairs, 'walk').map((p) => [p.id, p.duration, p.walk, p.cost, p.wait])).toEqual([
      ['0-glass-1430/0-wood-1515', 75, 4, 600, 6],
      ['0-letter-1400/0-clay-1500', 90, 11, 800, 4],
      ['0-clay-1220/0-wood-1310', 80, 13, 600, 7],
    ])
    expect(ordered(pairs, 'cost').map((p) => p.cost)).toEqual([600, 600, 800])
    expect(ordered(pairs, 'start')[0].first.venue.id).toBe('clay')
  })
  it('recalculates when budget, availability, kind, time or walk changes', () => {
    const at = (change: Partial<typeof reply.match>) => options(all, ops, { ...reply.match, ...change })
    expect(at({ maxYen: 600 })).toHaveLength(2)
    expect(at({ minutes: 74 })).toHaveLength(0)
    expect(at({ starts: '14:00' })).toHaveLength(2)
    expect(at({ ends: '15:30' })).toHaveLength(2)
    expect(at({ minutes: 120, maxYen: 1500, kinds: 'both-make' })).toHaveLength(2)
    const updated = { ...ops, full: [...ops.full, '0-wood-1515'] }
    expect(options(visits(updated), updated, reply.match)).toHaveLength(2)
    expect(
      options(all, { ...ops, walks: { ...ops.walks, 'glass:wood': null } }, reply.match),
    ).toHaveLength(2)
  })
  it('never mutates the original selection, even on a second-stop conflict', () => {
    const pair = ordered(pairs, 'walk')[0]
    const occupied = [all.find((v) => v.id === '0-wood-1310')!]
    expect(checkPair(occupied, pair, ops).state).toBe('blocked')
    expect(occupied.map((v) => v.id)).toEqual(['0-wood-1310'])
    expect(checkPair([pair.first], pair, ops).state).toBe('ready')
    expect(checkPair([pair.first, pair.last], pair, ops).state).toBe('saved')
  })
  it('refuses incomplete plans, raw features, unregistered sources, invented assets and bad dates', () => {
    const invalid = [
      { ...reply, blocks: reply.blocks.filter((x) => x !== 'PlanSheet') },
      {
        ...reply,
        candidate: {
          id: 'Test',
          gap: 'other',
          source: 'route',
          contract: 'test',
          tsx: 'throw Error()',
          css: '',
        },
      },
      { ...reply, reference: 'unknown' },
      { ...reply, story: { ...reply.story, cover: 'not-stocked' } },
      { ...reply, match: { ...reply.match, day: 2 } },
      { ...reply, match: { ...reply.match, starts: '18:00' } },
      { ...reply, story: { ...reply.story, title: '<img>' } },
      { ...reply, blocks: [...reply.blocks, 'PlanSheet'] },
      {
        ...reply,
        blocks: ['YardHeader', 'FieldGuide', 'CourseCompare', 'YardFooter', 'PlanSheet', 'VisitDetails'],
      },
    ]
    for (const value of invalid) expect(() => approveProposal(value)).toThrow()
  })
})
