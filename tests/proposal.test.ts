import { describe, expect, it } from 'vitest'
import captures from '../src/core/recordings.json'
import { assemble, proposalSchema, recordingSchema } from '../src/core/proposal'
import { compose } from '../src/core/planner'
import { library } from '../src/core/catalog'
import { planSchema } from '../src/core/schema'
import { start, revise, restore, differences } from '../src/core/workflow'
import { dateOf, timeOf } from '../src/core/facts'
import { questionsFor, reviewFor } from '../src/core/questions'

const records = captures.map((value) => recordingSchema.parse(value))
const { brief, proposal } = records[0]
describe('生成の根拠と依頼の優先', () => {
  it('収録した全件に生の候補と時刻があり、同じ入力で再構成できる', () => {
    expect(records).toHaveLength(4)
    for (const r of records) {
      const plan = assemble(r.brief, r.proposal)
      expect(planSchema.parse(plan)).toEqual(plan)
      expect(plan.blocks[0].title).toBe(r.proposal.headline)
      expect(plan.blocks[0].body).toBe(r.proposal.intro)
      expect(r.elapsedMs).toBeGreaterThan(0)
      expect(plan.blocks[0].title).not.toEqual(compose(r.brief).blocks[0].title)
    }
  })
  it('文案を生かし、指定された順番・料金・目的を優先する', () => {
    const coffee = records[1]
    const next = assemble(coffee.brief, coffee.proposal)
    expect(next.blocks.map((b) => library[b.kind].name)).toEqual([
      'ヒーロー',
      '参加料金',
      '見どころ',
      'よくある質問',
      'アクセス',
      '申込・予約',
    ])
    expect(next.blocks[1].items[0].text).toBe('3,500円')
    expect(next.blocks[2].items).toEqual(coffee.proposal.highlights)
    expect(assemble(brief, proposal).action).toBe('ツアーを予約')
    expect(assemble(records[3].brief, records[3].proposal).action).toBe('工房に相談する')
  })
  it('部品名を指定しない依頼ではモデルの選択を使い、明示的な除外は守る', () => {
    const idea = { ...brief, request: '海の陶芸教室を宣伝したい。' }
    expect(
      assemble(idea, { ...proposal, sections: ['アクセス', 'よくある質問'] }).blocks.map((b) => b.kind),
    ).toEqual(['hero', 'access', 'faq', 'cta'])
    expect(
      assemble(
        { ...idea, request: idea.request + '料金とアクセスを載せずに。' },
        { ...proposal, sections: ['アクセス', '参加料金', 'よくある質問'] },
      ).blocks.map((b) => b.kind),
    ).toEqual(['hero', 'faq', 'cta'])
  })
  it('出力の重複・未知の部品・長い文字列・勝手な日時と金額を拒否する', () => {
    for (const change of [
      { sections: ['見どころ', '見どころ'] },
      { sections: ['script'] },
      { intro: '編集者。'.repeat(120) },
      { closing: '参加費は１２，０００円です。' },
      { intro: '夜の19時に集合' },
      { intro: '４月５日開催' },
      { intro: 'https://example.invalid/' },
      { headline: ' ' },
      { action: '削除' },
      { extra: true },
    ])
      expect(proposalSchema.safeParse({ ...proposal, ...change }).success).toBe(false)
  })
  it('保管された版を復元しても、承認、出力、計測、生成元の取り違えを防ぐ', () => {
    const previous = { ...start(brief), approved: 1, exported: 1 }
    const recording = records[1]
    const next = revise(previous, {
      brief: recording.brief,
      plan: assemble(recording.brief, recording.proposal),
      source: 'recorded',
      recording,
    })
    expect(differences(previous, next)).toContain('生成方法')
    const restored = restore(next, previous)
    expect(restored).toMatchObject({
      source: 'demo',
      revision: 3,
      attempt: 0,
      reports: {},
      plan: previous.plan,
    })
    expect(restored.approved).toBeUndefined()
    expect(restored.exported).toBeUndefined()
    expect(restored.recording).toBeUndefined()
    expect(restore(restored, next).recording).toEqual(recording)
  })
})
describe('掲載情報と承認前の確認', () => {
  it('開催日の表記を統一し、存在しない日付は採用しない', () => {
    for (const [raw, day] of [
      ['8/2', '8月2日'],
      ['8月2日10時', '8月2日'],
      ['2027-08-02', '2027年8月2日'],
      ['2028/2/29', '2028年2月29日'],
    ]) {
      const input = { ...brief, request: '灯台見学は' + raw + 'から。' }
      const plan = compose(input)
      expect(plan.blocks.find((b) => b.kind === 'schedule')?.body).toContain(day)
      expect(questionsFor(input, plan)).toHaveLength(0)
    }
    expect(dateOf('2027-02-29')).toBeUndefined()
    expect(dateOf('12月32日')).toBeUndefined()
  })
  it('無料駐車場やキャンセル料と参加費を区別し、空白を含む額も保持する', () => {
    const request = {
      ...brief,
      request: '無料駐車場あり。キャンセル料は500円。大人 ２，５００ 円、子ども無料。',
    }
    expect(compose(request).blocks[1].items).toEqual([
      { label: '大人', text: '2,500円' },
      { label: '子ども', text: '無料' },
    ])
  })
  it('午後が省略された終了時刻と日付をまたぐ開催に対応する', () => {
    expect(timeOf('午後1時から2時')).toEqual({ start: 780, minutes: 60 })
    expect(timeOf('22:15〜01:30')).toEqual({ start: 1335, minutes: 195 })
  })
  it('参加費と会場は未定だと明示されたら仮の情報で確定させない', () => {
    const b = { ...brief, request: '無料駐車場あり。参加費は未定。集合場所は調整中。' }
    const plan = compose(b)
    expect(plan.blocks[1].items[0].text).toBe('未定')
    expect(plan.blocks[2].items[0].text).toBe('未定')
    expect(questionsFor(b, plan)).toHaveLength(2)
  })
})

describe('掲載前に依頼の指定値と照合する', () => {
  const b = {
    ...brief,
    request:
      '親子の工作体験。8/2 午後1時から2時。料金は大人2,000円、子ども無料。集合場所は青い塔。ボタンは「相談する」。',
  }
  it('正規化後の日時・料金は同じ内容として扱い、指定がない場合には架空の値を依頼としない', () => {
    for (const input of [
      b,
      ...records.map((record) => record.brief),
      { ...b, request: '星空観察会。12/15 23:40〜00:25。' },
    ]) {
      expect(reviewFor(input, compose(input)).fields.filter((item) => item.requested)).toEqual([])
    }
    const { fields, questions } = reviewFor(b, compose(b))
    expect(questions).toHaveLength(0)
    expect(fields.map((f) => f.value)).toEqual([
      '8月2日 13:00〜14:00（所要60分）',
      '大人 2,000円、子ども 無料',
      '青い塔',
      '相談する',
    ])
  })
  it('編集した掲載値の横に依頼時の日時・料金・集合場所・ボタンを示す', () => {
    const plan = compose(b)
    plan.blocks[1].body = '8月2日 12:00〜13:00'
    plan.blocks[2].items[0].text = '5,000円'
    plan.blocks[3].items[0].text = '海辺の駅'
    plan.action = '申し込む'
    const { fields } = reviewFor(b, plan)
    expect(fields.map((f) => f.requested)).toEqual([
      '8月2日 13:00 所要60分',
      '大人 2,000円、子ども 無料',
      '青い塔',
      '相談する',
    ])
  })
})
