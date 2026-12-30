import { expect, it } from 'vitest'
import {
  applicable,
  bind,
  briefOf,
  cases,
  followUp,
  matchRecording,
  replay,
} from '../src/director/replay'
import {
  resolveDirective,
  inspectRecipe,
  model,
  type Directive,
  type Tree,
} from '../src/director/contracts'
import { acceptAnswer, makePrompt } from '../src/director/protocol'
import { renderDocument } from '../src/director/render'
import { example, lib, makeStock, record, request, result } from './helpers'

it('replays exact requests and rejects approximate or unrelated requests', () => {
  expect(cases).toHaveLength(9)
  for (const item of cases) {
    const request = briefOf(item)
    const matched = matchRecording(request)
    expect(matched?.example.id).toBe(item.id)
    expect(matchRecording(request + ' 変更して')).toBeUndefined()
    expect(JSON.stringify(replay(matched!, []))).not.toContain('{{')
  }
  expect(applicable(briefOf(example('birds')), [])).toBeUndefined()
  expect(matchRecording('灯台 料金を比較したい')).toBeUndefined()
})
it('binds typed prices, carries a changed price across a follow-up and computes real totals', () => {
  const custom = briefOf(example('cape')).replace('2,400', '３，１００').replace('1,200', '900')
  const next = followUp(custom)!
  expect(briefOf(next)).toContain('3,100')
  const prices = replay(matchRecording(briefOf(next))!, []).sections[1].items.map((i) => i.note)
  expect(prices).toEqual(['合計 4,000円', '合計 7,100円', '合計 8,000円'])
  for (const value of ['-6', '123.4', '1,00', '10,000,000'])
    expect(matchRecording(briefOf(example('cape')).replace('2,400', value))).toBeUndefined()
  expect(() => bind('{{unknown}}', {})).toThrow()
})
it('reuses the same stock definition with other copy, prices and projects', async () => {
  const first = result('family')
  const stock = [await makeStock(first.created[0])]
  const second = resolveDirective(record('cruise', stock), lib, stock)
  expect(first.created).toHaveLength(1)
  expect(second.usedStock).toEqual(['party-fares'])
  expect(second.created).toHaveLength(0)
  expect(second.parts[1]).toEqual(first.parts[1])
  expect(second.directive.sections[1].items).not.toEqual(first.directive.sections[1].items)
  expect(second.directive.palette).not.toBe(first.directive.palette)
})
it('accepts an unseen layout definition with slots, without installing any JSX', () => {
  const plan = record('coffee')
  plan.create[0].recipe.id = 'new-source-split'
  plan.create[0].recipe.tree = [
    'tint',
    [
      'stack',
      ['intro', 'eyebrow', 'heading', 'body'],
      ['pair', ['each', ['panel', 'media', 'label', 'text', 'note']]],
    ],
  ]
  plan.sections[1].use = 'new-source-split'
  const built = resolveDirective(plan, lib)
  expect(built.created[0].id).toBe('new-source-split')
  expect(built.references.some((r) => r.id === 'uk-tabs')).toBe(true)
})
const mutations: [string, (d: Directive) => void][] = [
  ['unknown palette', (p) => (p.palette = 'new-brand')],
  ['missing image', (p) => (p.sections[0].photo = 'unknown')],
  ['wrong position', (p) => p.sections.reverse()],
  ['unknown recipe', (p) => (p.sections[2].use = 'unknown')],
  ['missing note', (p) => delete p.sections[1].items[0].note],
  ['missing media', (p) => delete p.sections[1].items[0].photo],
  ['missing items', (p) => (p.sections[1].items = [])],
  ['one choice', (p) => p.sections[1].items.pop()],
  ['duplicate ID', (p) => p.create.push(p.create[0])],
  ['overwriting base', (p) => (p.create[0].recipe.id = 'editorial')],
  ['copied structure', (p) => (p.create[0].recipe.tree = lib.stock[3].tree)],
  ['unused recipe', (p) => p.sections.splice(1, 1)],
  ['wrong evidence', (p) => (p.create[0].recipe.basis = 'made-up')],
  ['too much copy', (p) => (p.sections[0].body = 'あ'.repeat(201))],
]
it.each(mutations)('rejects %s', (_, mutate) => {
  const data = record('coffee')
  mutate(data)
  expect(() => resolveDirective(data, lib)).toThrow()
})
const unsafe: Tree[] = [
  ['script', 'heading'],
  ['stack', 'heading', 'label'],
  ['stack', 'heading', 'heading'],
  ['stack', 'body'],
  ['stack', 'heading', 'finish'],
  ['stack', 'heading', ['fold', 'label', 'text']],
  ['stack', 'heading', ['each', 'label', ['choices', 'text']]],
  ['stack', 'heading', ['each', 'label', 'text'], ['disclosure', 'text']],
  ['stack', 'heading', ...Array<string>(52).fill('body')],
  ['stack', 'heading', ['stack', ['stack', ['stack', ['stack', ['stack', ['stack', 'body']]]]]]],
]
it.each(unsafe.map((value, i) => ({ value, i })))('rejects invalid tree $i', ({ value }) => {
  expect(() => inspectRecipe({ ...lib.stock[3], tree: value }, lib)).toThrow()
})
it('rejects collisions with an existing local recipe', async () => {
  const stock = [await makeStock(result('coffee').created[0])]
  const plan = record('pottery')
  plan.create[0].recipe.name = 'different'
  expect(() => resolveDirective(plan, lib, stock)).toThrow('同じID')
})
it('requires a matching ticket, exact model, known schema and parseable JSON', () => {
  const data = request()
  const envelope = { ticket: data.ticket, directive: record('cape') }
  const raw = JSON.stringify(envelope)
  expect(acceptAnswer(raw, data, lib).directive.model).toBe(model)
  expect(acceptAnswer('```json\n' + raw + '\n```', data, lib).parts).toHaveLength(5)
  for (const bad of [
    'not-json',
    'a'.repeat(90001),
    raw.replace(data.ticket, crypto.randomUUID()),
    raw.replace(model, 'another-model'),
    raw.replace('1.0.0', '9.9.9'),
    JSON.stringify({ ...envelope, code: 'unsafe' }),
  ]) {
    expect(() => acceptAnswer(bad, data, lib)).toThrow()
  }
})
it('passes only the structured context to the model and includes prior design and layout problems', async () => {
  const data = request()
  data.previous = record('cape')
  data.problem = '幅の再検証'
  data.stock = [await makeStock(result('coffee').created[0])]
  const prompt = makePrompt(data, lib)
  const context = JSON.parse(prompt.split('\n').at(-1)!)
  expect(context.ticket).toBe(data.ticket)
  expect(context.previous).toEqual(data.previous)
  expect(context.problem).toBe(data.problem)
  expect(context.recipes.at(-1).id).toBe('course-switch')
  expect(context.references[0].outline).toBeTruthy()
  expect(prompt).not.toMatch(/https?:|data:image|github_pat|personal access token/i)
})
it('renders data as text with no network, scripts or active form', () => {
  const data = record('family')
  data.sections[0].title = '<script>alert("hi")</script>'
  const page = renderDocument(
    resolveDirective(data, lib),
    lib,
    new Map(lib.photos.map((p) => [p.id, 'data:image/jpeg;base64,AA=='])),
  )
  expect(page).toContain('&lt;script&gt;')
  expect(page).toContain("default-src 'none'")
  expect(page).toContain('type="radio"')
  expect(page).not.toMatch(/https?:|<script|<form|<iframe|\sonclick=/i)
})
it('accepts a pinned source as an optional constraint but rejects impersonation', () => {
  const reference = lib.sources.find((r) => r.id === 'uk-tabs')!
  expect(resolveDirective(record('coffee'), lib, [], reference).created[0].basis).toBe('uk-tabs')
  expect(() => resolveDirective(record('cape'), lib, [], reference)).toThrow('採用')
  expect(() =>
    resolveDirective(record('coffee'), lib, [], { ...reference, url: 'https://example.org/' }),
  ).toThrow('正本')
})
it('treats promoted recipes as canonical on the next compatible release', () => {
  const promoted = result('family').created[0]
  const next = { ...lib, stock: [...lib.stock, promoted] }
  const match = matchRecording(briefOf(example('cruise')))!
  const resolved = resolveDirective(replay(match, [], next.stock), next)
  expect(resolved.parts[1]).toEqual(promoted)
  expect(resolved.created).toHaveLength(0)
})
