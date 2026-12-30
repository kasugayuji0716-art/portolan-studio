import { TravelNote } from '../info/TravelNote'
import { JourneyCard } from '../cards/JourneyCard'
import { ActionLink } from '../navigation/ActionLink'
import { ActionButton } from '../actions/ActionButton'
import { useEvent } from '../../v3/context'
import { travel, canAdd, type Visit, clock, fee, totals } from '../../v3/plan'
import { ArrowRight, ArrowLeft, Check, Plus } from 'lucide-react'

export function MorningWalk() {
  const { all, ops, selected, addCourse, setSheet, base, copy, image, openDetail, days } = useEvent()
  const route = ['0-forge-1000', '0-glass-1130'].map((id) => all.find((v) => v.id === id)!)
  const [first, last] = route
  const minutes = travel(first, last, ops)!
  const selectedAll = route.every((a) => selected.some((v) => v.id === a.id))
  const next = [...selected]
  let problem = ''
  for (const v of route) {
    if (next.some((item) => item.id === v.id)) continue
    const issue = canAdd(next, v, ops)
    if (issue) {
      problem = v.venue.craft + 'の回を追加できません。' + issue.label + '。今のプランはそのままです。'
      break
    }
    next.push(v)
  }
  function stop(v: Visit) {
    const word = copy(v.venue.id)
    return (
      <JourneyCard
        image={image(v.venue.id)}
        caption={v.venue.craft + '　/　' + v.venue.address}
        time={clock(v.start) + ' – ' + clock(v.end)}
        title={v.venue.name}
        description={word.detail}
        label="手元の写真を見る"
        open={() => openDetail(v.venue)}
      />
    )
  }
  return (
    <main className="oy-morning" id="intro">
      <section className="oy-route">
        <div>
          <ActionLink href={base}>
            <ArrowLeft size={16} />
            工房開放日のトップ
          </ActionLink>
          <p className="oy-route-legend">FIELD GUIDE　/　{days[first.day]}</p>
          <h1>
            鉄から、
            <br />
            ガラスへ。
          </h1>
          <p>
            運河北の鍛造所から、高架下のガラス工房まで。午前中に火を使う二つの仕事を見比べるコースです。
          </p>
          <p className="oy-route-facts">
            {clock(first.start)} – {clock(last.end)}　/　徒歩{minutes}分　/
            {'　' + fee(totals(route, ops).cost)}
          </p>
          {problem ? <p role="status">{problem}</p> : null}
          <ActionButton onPress={() => (problem || selectedAll ? setSheet(true) : addCourse(route))}>
            {problem
              ? '見学プランを確認'
              : selectedAll
                ? '追加済みのプランを開く'
                : 'このコースをプランに追加'}
            {problem || selectedAll ? <Check size={18} /> : <Plus size={19} />}
          </ActionButton>
        </div>
        <img {...image('forge-detail')} fetchPriority="high" />
      </section>
      <section className="oy-section oy-journey" aria-label="見学順">
        {stop(first)}
        <TravelNote minutes={minutes}>
          運河を渡って高架下へ。{clock(first.end)}に出発すると、{clock(first.end + minutes)}に到着。
          <br />
          次の回まで{last.start - first.end - minutes}分あるので、岸辺でひと休みできます。
        </TravelNote>
        {stop(last)}
        <ActionLink href={base + '#program'} variant="solid">
          午後の工房を探す
          <ArrowRight size={18} />
        </ActionLink>
      </section>
    </main>
  )
}
