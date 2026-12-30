import { describe, expect, it, beforeAll } from 'vitest'
import { compose, fill } from '../registry/src/parts'
import { extract, compareFiles, libraryFiles } from '../tools/edition/split'
import { validatePlan } from '../tools/edition/boundaries'
import { validateBody } from '../tools/edition/check'
import plan from '../editions/kasane/division/answer.json'
import { boundaryPlan } from '../tools/edition/boundaries'

describe('完成サイトから独立した部品を取り出す', () => {
  let record: Awaited<ReturnType<typeof extract>>
  beforeAll(async () => {
    record = await extract()
  })
  it('実際の応答・依頼・台帳の整合性を検査し、一字も変えずにページを戻せる', async () => {
    expect(record.assembled.body).toEqual(record.page.body)
    expect(record.assembled.css).toEqual(record.page.css)
    expect(record.bundle.catalog.parts).toHaveLength(8)
    expect([...record.bundle.templates.values()].join('')).not.toContain('汐重ね')
    await compareFiles(libraryFiles(record.bundle), 'registry/v2')
  })
  it('順番の違い、欠落や重複を検出する', () => {
    const bad = boundaryPlan.parse(plan)
    bad.components.reverse()
    expect(() => validatePlan(record.page.body, bad)).toThrow(/順序/)
    bad.components.reverse().pop()
    expect(() => validatePlan(record.page.body, bad)).toThrow(/順序/)
    bad.components.unshift(bad.components[0])
    expect(() => validatePlan(record.page.body, bad)).toThrow(/順序/)
  })
  it('文章をタグとして解釈させず、写真と時刻も検査する', () => {
    const item = record.bundle.catalog.parts[1]
    const html = record.bundle.templates.get(item.id)!
    const values = { ...record.composition.parts[1].values }
    const key = (kind: string) => item.slots.find((slot) => slot.kind === kind)!.key
    values[key('text')] = '<script>invalid</script>'
    values[key('clock')] = '12:31'
    const filled = fill(item, html, values)
    expect(filled).toContain('&lt;script&gt;')
    expect(filled).toContain('datetime="12:31">12:31</time>')
    expect(() => fill(item, html, { ...values, [key('clock')]: '33:80' })).toThrow(/時刻/)
    expect(() => fill(item, html, { ...values, [key('src')]: '../file' })).toThrow(/写真/)
    expect(() => fill(item, html, { ...values, test: 'extra' })).toThrow(/過不足/)
    expect(() => fill(item, html, {})).toThrow(/過不足/)
    expect(() => fill(item, html + ' ', values)).toThrow(/ハッシュ/)
  })
  it('CSS の変更や存在しないリンク先は表に出さない', () => {
    const { bundle, composition, request } = record
    expect(() => compose({ ...bundle, css: bundle.css + ' ' }, composition, request.photos)).toThrow(
      /ハッシュ/,
    )
    const page = structuredClone(composition)
    page.parts.splice(2, 1)
    expect(() => compose(bundle, page, request.photos)).toThrow(/対応するID/)
    page.parts.push(page.parts[0])
    expect(() => compose(bundle, page, request.photos)).toThrow(/重複/)
  })
  it('部品を別の題材で利用し、不要な章を除外できる', () => {
    const { bundle, composition, request } = record
    const page = structuredClone(composition)
    page.parts = page.parts.slice(1, 3)
    page.parts[0].values['inn-name-text'] = '朝の航路'
    const newSite = compose(bundle, page, request.photos)
    expect(newSite.body).toContain('朝の航路')
    expect(newSite.body).not.toContain('庭汐')
    expect(validateBody(newSite.body, request.photos).images.length).toEqual(5)
  })
})
