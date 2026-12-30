import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { briefs, keys, pages, type Brand } from '../works/series/briefs'
import { catalog, ids, partsFor, optionsFor } from '../registry/v5/catalog'
import { inherited, portable } from '../registry/v5/relations'
import { addresses, outputPaths } from '../registry/v5/routes'
import { review, empty, estimate, validState, report } from '../registry/v5/reviewState'
import { repeatedPhotos, bindLayout, compatible, distil, replay } from '../registry/v5/composition'
import { readRun, inspect, file, assessment, applyReview } from '../tools/series/review'
import { verifyV5 } from '../tools/series/supply'
import { imageArgs, sha } from '../tools/edition/astra'
import { answer, previewVariant, examples, planFor, promptFor, type Design } from '../tools/series/brief'
import { candidates, nextBrief } from '../tools/series/nextBrief'
import specimens from '../works/series/specimens.json'
import { seriesFiles } from '../tools/series/assets'

const raw = (k: Brand) => answer.parse(file('works/series/' + k + '/answer.json'))
const adjudication = (k: Brand) => assessment.parse(file('works/series/' + k + '/review.json'))
const mutation = (k: Brand, edit: (proposal: Design) => void) => {
  const data = raw(k)
  edit(data)
  return inspect(k, data)
}
describe('実際のAstra出力と資料を再生する', () => {
  it.each(keys)('%s の原回答を各資料の記録と照合する', async (key) => {
    const { raw: design, log } = await readRun(key)
    expect(log.bannerMatchesModel).toBe(true)
    expect(inspect(key, design)).toEqual([])
    expect(new Date(log.completedAt).getTime()).toBeGreaterThan(new Date(log.startedAt).getTime())
    const prompt = promptFor(key)
    expect(sha(prompt)).toEqual(log.promptSha256)
    expect(prompt.length).toBeLessThan(60000)
    const context = JSON.parse(prompt.split('\n').at(-1)!)
    expect(context.library.inheritance.map((p: { id: string }) => p.id).sort()).toEqual(
      [...portable].sort(),
    )
    expect(context.library.restrictedToEvent).toHaveLength(35)
    expect(context.imagesInOrder).toEqual(log.images)
    expect(imageArgs(examples(key))).toEqual(log.images.flatMap((i) => ['--image', i.name]))
    expect(
      context.photography.every(({ id }: { id: string }) =>
        log.images.some((s) => s.name === id + '.jpg'),
      ),
    ).toBe(true)
    for (const p of pages) {
      expect(context.library.placements[p]).toEqual(optionsFor(briefs[key].routes[p].data))
    }
  })
  it.each(keys)('次の %s の依頼では適合する既存構成だけを提案資料に追加する', async (key) => {
    const { text, images, guidance } = await nextBrief(key)
    expect(text.startsWith(promptFor(key))).toBe(true)
    expect(images.length).toBeLessThanOrEqual(12)
    expect(guidance.examples.length).toBeGreaterThan(0)
    const offers = candidates(key, 'detail')
    expect(offers.prior.every((g) => g.parts.includes(key === 'cuepin' ? 'Desk' : 'ObjectView'))).toBe(
      true,
    )
    expect(offers.prior.length).toBeGreaterThan(0)
    for (const item of guidance.examples)
      expect(sha(images.find((a) => a.name === item.name)!.bytes)).toBe(item.digest)
  })
  it('同名添付・ディレクトリ移動・形式違い・過剰な画像は受け付けない', () => {
    const jpeg = examples('sen')[0]
    expect(() => imageArgs([jpeg, jpeg])).toThrow()
    expect(() => imageArgs([{ ...jpeg, name: '../secret.jpg' }])).toThrow()
    expect(() => imageArgs([{ ...jpeg, bytes: Buffer.from('not a photo') }])).toThrow()
    expect(() => imageArgs(Array(13).fill(jpeg))).toThrow()
  })
  it('提案から関数や任意のスタイルを追加できない', () => {
    expect(() => answer.parse({ ...raw('sen'), tsx: 'anything' })).toThrow()
    expect(
      mutation('sen', (a) => {
        a.items[0].story = '<a>test</a>'
      }),
    ).toContain('不正なテキスト')
    expect(
      mutation('sen', (a) => {
        a.home.blocks[0].copy = 'https://example.com'
      }),
    ).toContain('不正なテキスト')
    expect(
      mutation('sen', (a) => {
        a.brand.signature.id = 'ChoiceGroup'
      }),
    ).toContain('新部品の識別子または根拠')
    expect(
      mutation('sen', (a) => {
        a.brand.signature.atoms = ['label', 'label', 'number']
      }),
    ).toContain('組版の要素')
  })
  it('色、写真、品目、見出し、参考先、A/B差分を検査する', () => {
    expect(
      mutation('sen', (a) => {
        a.brand.palette = 'ocean'
      }),
    ).toContain('未承認の色')
    expect(
      mutation('sen', (a) => {
        a.items[0] = a.items[1]
      }),
    ).toContain('品目の不一致')
    expect(
      mutation('sen', (a) => {
        a.home.blocks[0].line1 = 'あ'.repeat(11)
      }).join(),
    ).toContain('見出し長')
    expect(
      mutation('sen', (a) => {
        a.references.pop()
      }),
    ).toContain('参考先の不一致')
    expect(
      mutation('tohaku', (a) => {
        a.alternative.cover.image = 'louvre'
      }).join(),
    ).toContain('画像 StillLife')
    expect(
      mutation('cuepin', (a) => {
        a.detail.blocks[0].image = 'cape'
      }),
    ).toContain('ポスターが一致しない')
    expect(
      mutation('cuepin', (a) => {
        a.alternative.cover = a.home.blocks[0]
      }),
    ).toContain('比較対象が同じ')
    expect(
      mutation('tohaku', (a) => {
        a.more.blocks[0].variant = 'unsupported'
      }).join(),
    ).toContain('バリエーション')
  })
})
describe('部品同士の関係と制作判断', () => {
  it('重複・主役の競合・隣接禁止・必要な機能を検査する', () => {
    const { data, goals } = briefs.sen.routes.home
    expect(planFor(data, ['Panorama', 'IndexGrid'], goals)).toEqual([])
    expect(planFor(data, ['Panorama', 'StillLife'], goals)).toContain('主役の競合')
    expect(planFor(data, ['Panorama', 'PhotoEssay'], goals)).toEqual(
      expect.arrayContaining(['未達成 browse', '隣接 Panorama / PhotoEssay']),
    )
    expect(planFor(data, ['IndexGrid', 'IndexGrid'], goals)).toContain('重複 IndexGrid')
    expect(planFor(data, ['Door', 'IndexGrid'], goals)).toContain('位置 Door')
    expect(planFor(data, ['Panorama', 'Desk'], goals)).toContain('このページでは使えません Desk')
    expect(planFor(data, [], goals)).toContain('本文がありません')
  })
  it('料金の試算が比較表より先、質問が本文の最後になる', () => {
    const { data, goals } = briefs.cuepin.routes.more
    expect(planFor(data, ['Chapter', 'PlanTable', 'Estimator', 'Questions', 'Door'], goals)).toContain(
      '順序 PlanTable',
    )
    expect(planFor(data, ['Chapter', 'Questions', 'Estimator', 'PlanTable', 'Door'], goals)).toContain(
      '順序 Estimator',
    )
  })
  it('同じ写真に切り替えた場合は採用を止め、差分の適用後だけ採用する', () => {
    const original = raw('tohaku')
    const decision = adjudication('tohaku')
    expect(repeatedPhotos(original.home.blocks)).toEqual([])
    expect(repeatedPhotos(previewVariant(original).home.blocks)).toEqual(['kiln'])
    expect(() => applyReview('tohaku', original, { ...decision, adjustments: [] })).toThrow(/重複/)
    const { chosen, conflicts } = applyReview('tohaku', original, decision)
    expect(conflicts).toEqual(['kiln'])
    expect(repeatedPhotos(chosen.home.blocks)).toEqual([])
    expect(chosen.home.blocks[0].part).toBe('StillLife')
    expect(chosen.home.blocks[2].image).toBe('shelf')
    expect(original).toEqual(raw('tohaku'))
    decision.adjustments[0].was = 'wrong'
    expect(() => applyReview('tohaku', original, decision)).toThrow(/一致/)
  })
  it('全43点の役割と親の条件を備え、候補は8点と補助部品のみ', () => {
    expect(inherited).toHaveLength(43)
    expect(inherited.every((p) => p.role && p.host && p.avoid && p.expression)).toBe(true)
    expect(portable).toHaveLength(8)
    expect(new Set(ids.flatMap(partsFor))).toEqual(new Set([...portable, 'PinBoard']))
    expect(partsFor('Desk')).toEqual(
      expect.arrayContaining(['PinBoard', 'IconButton', 'DownloadButton', 'ActionButton']),
    )
    for (const id of ids)
      for (const name of [...catalog[id].avoid, ...catalog[id].prefer]) expect(ids).toContain(name)
  })
  it('ページ構成には原稿を含めず、部品順の違う原稿に同じ構成を再適用できる', async () => {
    const { data, proof } = await verifyV5()
    expect(proof.layouts).toBe(7)
    const designs = { sen: data.sen.design, tohaku: data.tohaku.design, cuepin: data.cuepin.design }
    const layouts = distil(designs)
    expect(JSON.stringify(layouts)).not.toContain('copy')
    expect(layouts).toEqual(file('registry/v5/layouts.json'))
    for (const key of keys) expect(replay(layouts, key, designs[key])).toEqual(designs[key])
    const goals = briefs.sen.routes.detail
    const matching = compatible(layouts, goals.data, goals.goals)
    expect(matching).toHaveLength(1)
    expect(matching[0].instances.map((i) => i.brand)).toEqual(['sen', 'tohaku'])
    const copy = [...designs.tohaku.detail.blocks].reverse()
    const mixed = bindLayout(matching[0], copy, matching[0].instances[0].variants)
    expect(mixed.map((v) => v.part)).toEqual(designs.sen.detail.blocks.map((v) => v.part))
    expect(mixed[0].variant).toBe('wide')
    expect(mixed[0].english).toBe(designs.tohaku.detail.blocks[0].english)
    expect(() => bindLayout(matching[0], copy, ['wide', 'wrong', 'type'])).toThrow()
    expect(() => replay({}, 'sen', designs.sen)).toThrow()
    expect(compatible(layouts, ['series'], ['review'])).toEqual([])
  })
  it('15ページと20件の採用見本を照合し、未使用の3枚を配信しない', async () => {
    const { proof } = await verifyV5()
    expect(specimens.library).toBe(proof.digest)
    expect(addresses()).toHaveLength(15)
    expect(new Set(outputPaths()).size).toBe(15)
    expect(specimens.samples).toHaveLength(20)
    for (const s of specimens.samples) {
      expect(outputPaths()).toContain(s.route)
      expect(sha(readFileSync('works/series/specimens/' + s.id + '.jpg'))).toBe(s.digest)
    }
    expect(seriesFiles.filter((f) => f.endsWith('.webp'))).toHaveLength(17)
    for (const id of ['cape', 'pale', 'cove'])
      expect(seriesFiles).not.toContain('series/media/' + id + '.webp')
  })
})
describe('Cuepin 操作の条件', () => {
  it('初稿のまま、未確認、書き換えた保存値からは承認できない', () => {
    expect(review(empty, { type: 'mark', id: 2, version: 1 })).toEqual(empty)
    expect(review(empty, { type: 'mark', id: 9, version: 2 })).toEqual(empty)
    const partial = review(empty, { type: 'mark', id: 1, version: 2 })
    expect(review(partial, { type: 'approve', version: 2 })).toEqual(partial)
    expect(validState({ checked: [2, 2, 3], approved: true })).toEqual({ checked: [2], approved: false })
    expect(validState(null)).toEqual(empty)
    expect(() => report({ checked: [], approved: true })).toThrow()
  })
  it('再確認・承認・テキスト保存・再開の順序を守る', () => {
    const both = { checked: [1, 2], approved: false }
    expect(review(both, { type: 'mark', id: 2, version: 2 }).checked).toEqual([1])
    expect(review(both, { type: 'approve', version: 1 })).toEqual(both)
    const done = review(both, { type: 'approve', version: 2 })
    expect(report(done)).toContain('07.12')
    expect(review(done, { type: 'mark', id: 1, version: 2 })).toEqual(done)
    expect(review(done, { type: 'restart' })).toEqual(empty)
  })
  it('全人数で追加枠と年払いを計算し、範囲外と端数を拒む', () => {
    for (let n = 1; n <= 30; n++) {
      const due = n === 1 ? 1200 : 4800 + Math.max(0, n - 5) * 900
      expect(estimate(n, false).amount).toBe(due)
      expect(estimate(n, true).amount).toBe(due * 10)
      expect(estimate(n, true).saving).toBe(due * 2)
    }
    for (const n of [-1, 0, 1.5, 31, NaN]) expect(() => estimate(n, true)).toThrow()
  })
})
