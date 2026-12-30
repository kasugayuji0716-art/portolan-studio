import { Fragment, useState } from 'react'
import { ArrowRight, ArrowUpRight, Check, Footprints, Plus } from 'lucide-react'
import { EventProvider, useEvent, type View } from '../../registry/v3/context'
import { clock, fee, type Visit } from '../../registry/v3/plan'
import { YardHeader } from '../../registry/v3/YardHeader'
import { FieldGuide } from '../../registry/v3/FieldGuide'
import { PlanSheet } from '../../registry/v3/PlanSheet'
import { VisitDetails } from '../../registry/v3/VisitDetails'
import { YardFooter } from '../../registry/v3/YardFooter'
import { checkPair, options, ordered, type Order, type Proposal, type Choice } from './choices'

function Stop({ visit }: { visit: Visit }) {
  const { copy, image, openDetail } = useEvent()
  const text = copy(visit.venue.id)
  return (
    <div className="af-stop">
      <button
        className="af-image"
        onClick={() => openDetail(visit.venue)}
        aria-label={visit.venue.name + 'の作業の詳細'}
        aria-haspopup="dialog"
      >
        <img {...image(visit.venue.id)} loading="lazy" />
        <span>
          {visit.venue.kind} <ArrowUpRight size={15} />
        </span>
      </button>
      <div>
        <p>
          {clock(visit.start)} – {clock(visit.end)}
        </p>
        <h3>{text.title}</h3>
        <small>
          {visit.venue.name}　/　{fee(visit.venue.price)}
        </small>
      </div>
    </div>
  )
}
function Pair({ pair }: { pair: Choice }) {
  const { ops, selected, setSheet, addCourse } = useEvent()
  const { first, last, cost, duration, walk, wait } = pair
  const test = checkPair(selected, pair, ops)
  return (
    <article className="af-row" data-choice={pair.id}>
      <div className="af-overview">
        <h2>
          {clock(first.start)}
          <span>–</span>
          {clock(last.end)}
        </h2>
        <strong>
          {duration}分　/　1名 {fee(cost)}
        </strong>
      </div>
      <Stop visit={first} />
      <div className="af-walk">
        <Footprints size={22} />
        <b>徒歩{walk}分</b>
        <span>到着後 {wait}分の余裕</span>
      </div>
      <Stop visit={last} />
      <div className="af-pick">
        {test.state === 'blocked' && <p>{test.reason}</p>}
        {test.state === 'ready' ? (
          <button className="oy-dark" onClick={() => addCourse([first, last])}>
            2軒をプランに追加
            <Plus size={17} />
          </button>
        ) : (
          <button className="oy-dark" onClick={() => setSheet(true)}>
            {test.state === 'saved' ? (
              <>
                追加済み
                <Check size={17} />
              </>
            ) : (
              <>
                プランを確認
                <ArrowRight size={17} />
              </>
            )}
          </button>
        )}
      </div>
    </article>
  )
}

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
      <section className="af-lead" data-tone={story.tone}>
        <div>
          <p>
            {days[match.day]}　/　{story.title}
          </p>
          <h1>
            {story.heading[0]}
            <br />
            {story.heading[1]}
          </h1>
          <p>{story.lead}</p>
        </div>
        <div className="af-visual">
          <img fetchPriority="high" {...image(story.cover)} />
          <span aria-hidden="true">
            {amount ? match.minutes : match.maxYen}
            <small>{amount ? 'MIN.' : 'YEN'}</small>
          </span>
        </div>
      </section>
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
            <div role="group" aria-label="並べ替え">
              {(Object.keys(orderNames) as Order[]).map((key) => (
                <button aria-pressed={key === sort} onClick={() => order(key)} key={key}>
                  {orderNames[key]}
                </button>
              ))}
            </div>
          )}
        </div>
        {pairs.map((pair) => (
          <Pair pair={pair} key={pair.id} />
        ))}
        {!pairs.length && (
          <p className="af-none">
            この条件で巡れる組み合わせはありません。工房一覧から別の回をお探しください。
          </p>
        )}
        <div className="af-note">
          <p>所要時間は1軒目の開始から2軒目の終了までです。駅からの往復や混雑は含みません。</p>
          <a className="oy-text" href={base + '#program'}>
            工房と時間をすべて見る
            <ArrowRight size={17} />
          </a>
        </div>
      </section>
    </main>
  )
}

export type CampaignView = View & { proposal: Proposal }
export function Campaign({ proposal, ...view }: CampaignView) {
  const sections = {
    YardHeader: <YardHeader />,
    CourseCompare: <CourseCompare proposal={proposal} />,
    FieldGuide: <FieldGuide />,
    YardFooter: <YardFooter />,
    PlanSheet: <PlanSheet />,
    VisitDetails: <VisitDetails />,
  }
  return (
    <EventProvider {...view}>
      <div className="oy" id="start">
        {proposal.blocks.map((key) => (
          <Fragment key={key}>{sections[key as keyof typeof sections]}</Fragment>
        ))}
      </div>
    </EventProvider>
  )
}
