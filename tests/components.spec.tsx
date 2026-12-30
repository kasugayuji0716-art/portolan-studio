import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import { data } from '../tools/yard/compile'
import { approveProposal, getJson } from '../tools/yard/proposal'
import { catalog, inspect } from '../tools/next/catalog'
import stored from '../registry/v4/index.json'
import { Site } from '../registry/v4/pages/Site'
import { Guide } from '../registry/v4/pages/Guide'
import { Campaign } from '../registry/v4/pages/Campaign'
import { Site as First } from '../registry/v3/Site'
import { Guide as Second } from '../registry/v3/Guide'
import { Campaign as Third } from '../registry/v3.1/CourseCompare'
import { TimeSlot } from '../registry/v4/select/TimeSlot'
import { ChoiceGroup } from '../registry/v4/select/ChoiceGroup'
import { CarouselControls } from '../registry/v4/select/CarouselControls'
import { DateRange } from '../registry/v4/identity/DateRange'

const registry = catalog()
describe('component registry', () => {
  it('derives the committed inventory from the actual typed implementation', () => {
    expect(registry).toEqual(stored)
    expect(registry.parts).toHaveLength(43)
    expect([...new Set(registry.parts.map((p) => p.category))].sort()).toEqual(
      Object.keys(registry.categories).sort(),
    )
    expect(registry.parts.every((p) => p.usedBy.length && p.rule.length && p.purpose.length)).toBe(true)
  })
  it('distinguishes indirect consumers, direct parents and prop contracts', () => {
    const find = (id: string) => registry.parts.find((p) => p.id === id)!
    expect(find('PhotoTrigger').parents.sort()).toEqual(['CourseStop', 'VisitCard'])
    expect(find('PhotoTrigger').usedBy).toEqual(['Site', 'Campaign'])
    expect(find('TimeSlot').props.find((p) => p.name === 'state')?.type).toContain("'blocked'")
    expect(find('PlanItem').usesContext).toBe(false)
    expect(find('PlanSheet').usesContext).toBe(true)
    expect(find('ChoiceGroup').usedBy).toEqual(['Site', 'Campaign'])
  })
  it('rejects dead imports, unregistered paths and components without exported names', () => {
    const parse = (text: string) => inspect('actions/Child.tsx', text)
    expect(() => parse("import {A} from './A';export function Child(){return null}")).toThrow(/未使用/)
    expect(() => parse("import {A} from '../mystery/A';export function Child(){return <A/>}")).toThrow(
      /未登録/,
    )
    expect(() => parse('function Child(){}')).toThrow(/公開部品/)
  })
})

describe('reusable controls', () => {
  it('describes the state and time for assistive technology even if blocked', () => {
    const node = renderToStaticMarkup(
      <TimeSlot time="10:45" state="blocked" label="7分不足" name="ガラス" onSelect={() => {}} />,
    )
    expect(node).toContain('aria-label="ガラス 10:45 7分不足"')
    expect(node).toContain('aria-pressed="false"')
    expect(node).not.toContain('disabled')
  })
  it('shows zero counts and only one active option', () => {
    const html = renderToStaticMarkup(
      <ChoiceGroup
        label="種類"
        value={1}
        options={[
          { label: '全て', value: 1, count: 2 },
          { label: '空き', value: 2, count: 0 },
        ]}
        onSelect={() => {}}
      />,
    )
    expect(html).toContain('<small>0</small>')
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1)
  })
  it('hides carousel arrows for one image and keeps dates independent of timezone', () => {
    expect(
      renderToStaticMarkup(<CarouselControls label="写真" index={0} count={1} onChange={() => {}} />),
    ).toBe('')
    expect(renderToStaticMarkup(<DateRange start="2030-10-19" end="2030-10-20" />)).toMatch(/SAT.*SUN/)
  })
})

describe('original content after extraction', () => {
  const site = data()
  const proposal = approveProposal(getJson('works/afternoon/answer.json'))
  const pages = [
    [Site, First, { site, base: './', guide: false }],
    [Guide, Second, { site, base: '../', guide: true }],
    [Campaign, Third, { site, base: '../', guide: true, proposal }],
  ] as const
  for (const [component, reference, props] of pages)
    it('preserves all visible text and native element order in ' + component.name, () => {
      const render = (c: typeof component) =>
        renderToStaticMarkup(createElement(c, { proposal, ...props })).replace(
          /<([a-z0-9]+) [^>]*>/g,
          '<$1>',
        )
      expect(render(component)).toBe(render(reference))
    })
})
