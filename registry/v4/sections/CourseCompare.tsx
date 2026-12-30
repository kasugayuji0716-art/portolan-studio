import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { useEvent } from '../../v3/context'
import { options, ordered, type Order, type Proposal } from '../../v3.1/choices'
import { FeatureCover } from '../media/FeatureCover'
import { CoursePair } from '../cards/CoursePair'
import { ActionLink } from '../navigation/ActionLink'
import { ChoiceGroup } from '../select/ChoiceGroup'

export function CourseCompare({ proposal }: { proposal: Proposal }) {
  const { days, all, ops, base, image } = useEvent()
  const { match, story } = proposal
  const [sort, order] = useState<Order>(story.sort)
  const pairs = ordered(options(all, ops, match), sort)
  const amount = story.emphasis === 'minutes'
  const orderNames = { walk: '徒歩が短い順', start: '開始が早い順', cost: '料金が安い順' }
  const kind = {
    mixed: '見学と体験を1軒ずつ',
    'both-make': '体験を2軒',
    'both-watch': '見学を2軒',
    any: '工房を2軒',
  }[match.kinds]
  return (
    <main id="intro">
      <FeatureCover
        tone={story.tone}
        kicker={days[match.day] + '　/　' + story.title}
        heading={story.heading}
        lead={story.lead}
        photo={image(story.cover)}
        amount={amount ? match.minutes : match.maxYen}
        unit={amount ? 'MIN.' : 'YEN'}
      />
      <section className="oy-section af-options" aria-label="条件に合う工房めぐり">
        <div className="af-tools">
          <div>
            <h2 aria-live="polite">{pairs.length}通りの巡り方</h2>
            <p>
              {match.starts} – {match.ends}の間に{kind}。{match.minutes}分以内、1人
              {match.maxYen.toLocaleString('ja-JP')}円まで。
            </p>
          </div>
          {pairs.length > 1 && (
            <ChoiceGroup
              label="並べ替え"
              options={(Object.keys(orderNames) as Order[]).map((value) => ({
                value,
                label: orderNames[value],
              }))}
              value={sort}
              onSelect={order}
            />
          )}
        </div>
        {pairs.map((pair) => (
          <CoursePair pair={pair} key={pair.id} />
        ))}
        {!pairs.length && (
          <p className="af-none">
            この条件で巡れる組み合わせはありません。工房一覧から別の回をお探しください。
          </p>
        )}
        <div className="af-note">
          <p>所要時間は1軒目の開始から2軒目の終了までです。駅からの往復や混雑は含みません。</p>
          <ActionLink href={base + '#program'}>
            工房と時間をすべて見る
            <ArrowRight size={17} />
          </ActionLink>
        </div>
      </section>
    </main>
  )
}
