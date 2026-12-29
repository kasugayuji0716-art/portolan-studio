import { describe, expect, it } from 'vitest'
import { samples } from '../src/core/catalog'
import { kinds } from '../src/core/model'
import { compose, defaultBlock, explain } from '../src/core/planner'
import { planSchema } from '../src/core/schema'

const brief = (request: string) => ({ ...samples[0], request })
const order = (request: string) => compose(brief(request)).blocks.map((b) => b.kind)

describe('公開版の構成アシスタント', () => {
  it('灯台見学の依頼を親子向けのページにし、指定順に並べる', () => {
    const plan = compose(samples[0])
    expect(plan.blocks.map((b) => b.kind)).toEqual(['hero', 'highlights', 'schedule', 'pricing', 'cta'])
    expect(plan.blocks[0].title).toEqual('海と空のあいだ、\n灯台をめぐる。')
    expect(plan.blocks[0].body).toContain('親子')
    expect(plan.action).toEqual('ツアーを予約')
    expect(explain('pricing', samples[0])).toContain('料金')
  })

  it('別の例では題材、順序、金額、時刻、参加方法を依頼から読み取る', () => {
    const coffee = compose(samples[1])
    expect(coffee.blocks.map((b) => b.kind)).toEqual([
      'hero',
      'pricing',
      'highlights',
      'faq',
      'access',
      'cta',
    ])
    expect(coffee.blocks[1].items).toEqual([{ label: 'お一人', text: '3,500円' }])
    expect(coffee.blocks[0].title).toContain('焙煎')
    expect(coffee.action).toContain('申し込む')

    const cruise = compose(samples[2])
    expect(cruise.blocks.map((b) => b.kind)).toEqual(['hero', 'access', 'schedule', 'faq', 'cta'])
    expect(cruise.blocks[2].items[0]).toMatchObject({
      label: '17:00',
      text: expect.stringContaining('出航'),
    })
    expect(cruise.action).toEqual('問い合わせる')
  })

  it('初見の題材も反映し、ボタンの指定を優先する', () => {
    const plan = compose(
      brief('家族向けの陶芸教室。CTAは「空き日程を見る」。問い合わせと予約につなげたい。'),
    )
    expect(plan.blocks[0].title).toContain('陶芸教室')
    expect(plan.blocks[0].body).toContain('陶芸教室')
    expect(plan.action).toBe('空き日程を見る')
    expect(order('陶芸体験。料金のみ紹介。CTAは「空き日程を見る」。')).toEqual([
      'hero',
      'pricing',
      'cta',
    ])
  })

  it('同じ種類をまとめて、明示的な順番と除外を反映する', () => {
    expect(
      order('星空観察会。見どころとアクセス、料金を一番上に。FAQと日程は省いて、地図も掲載。'),
    ).toEqual(['hero', 'pricing', 'highlights', 'access', 'cta'])
    expect(order(samples[0].request + 'ただし、参加料金を一番上に変更。')).toEqual([
      'hero',
      'pricing',
      'highlights',
      'schedule',
      'cta',
    ])
    expect(order('灯台見学。料金は不要。')).toEqual(['hero', 'highlights', 'schedule', 'cta'])
    expect(order('ヒーローとCTAだけのページ')).toEqual(['hero', 'cta'])
    expect(order('FAQを最後に、当日の流れと見どころも掲載。')).toEqual([
      'hero',
      'schedule',
      'highlights',
      'faq',
      'cta',
    ])
  })

  it('全角の日時、所要時間、料金区分、集合場所を反映する', () => {
    const request = brief(
      '８月２日午後２時半から１時間半の散策。大人２５００円、子どもは無料。集合場所は青い塔。',
    )
    expect(defaultBlock('schedule', request).body).toBe('8月2日 14:30〜16:00（所要90分）')
    expect(defaultBlock('pricing', request).items).toEqual([
      { label: '大人', text: '2,500円' },
      { label: '子ども', text: '無料' },
    ])
    expect(defaultBlock('access', request).items[0].text).toBe('青い塔')
    expect(defaultBlock('schedule', brief('23:40〜00:25 星空ガイド')).body).toBe(
      '23:40〜翌00:25（所要45分）',
    )
  })

  it('すべての作例が共通データ形式に収まり、再生成やパーツ編集により内容が混ざらない', () => {
    for (const sample of [...samples, brief('自由な題材'.repeat(100))]) {
      const plan = compose(sample)
      expect(planSchema.parse(plan)).toEqual(plan)
      expect(compose(sample)).toEqual(plan)
      expect(
        planSchema.parse({ ...plan, blocks: kinds.map((kind) => defaultBlock(kind, sample)) }),
      ).toBeDefined()
      plan.blocks[0].title = '編集中'
      expect(compose(sample).blocks[0].title).not.toBe('編集中')
    }
  })
})
