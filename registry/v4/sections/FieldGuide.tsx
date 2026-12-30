import { useEvent } from '../../v3/context'
import { FactList } from '../info/FactList'
import { SectionHeading } from '../identity/SectionHeading'
import { Disclosure } from '../feedback/Disclosure'

export function FieldGuide() {
  const { ops, days } = useEvent()
  const items = [
    [
      '来場には予約が必要ですか？',
      'これは架空のイベントです。各回の状態や料金は見本で、予約や決済は行いません。',
    ],
    [
      '見学と体験はどう違いますか？',
      '見学では職人の作業をそばで見られます。体験は、作ったものを持ち帰る材料費を含むプログラムです。',
    ],
    [
      '徒歩時間はどのように決まりますか？',
      '各工房の入口から次の工房の入口まで、架空の運営表にある徒歩時間を使っています。混雑や休憩は含まれません。',
    ],
    [
      'プランを持ち歩くには？',
      '見学プランから予定表を保存してください。スマホのファイルアプリなどで通信せずに読めます。',
    ],
  ]
  return (
    <section id="info" className="oy-section oy-info">
      <div>
        <SectionHeading title="開催概要" caption="INFO" />
        <FactList
          items={[
            ['開催日', ops.dates[0].slice(0, 4) + '年' + days.join('・')],
            ['時間', ops.opens + ' 〜 ' + ops.closes],
            ['会場', ops.place],
            ['アクセス', ops.access],
            ['費用', ops.entrance],
          ]}
        />
      </div>
      <div>
        {items.map(([q, a]) => (
          <Disclosure key={q} question={q} answer={a} />
        ))}
      </div>
    </section>
  )
}
