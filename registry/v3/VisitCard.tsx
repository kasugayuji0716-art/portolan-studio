import { type Visit, canAdd, alternative, travel, clock, type Venue, fee } from './plan'
import { useEvent } from './context'
import { useRef, useEffect } from 'react'
import { X, RefreshCw, Plus, ArrowUpRight, Check } from 'lucide-react'

function Advice({ visit }: { visit: Visit }) {
  const { ops, all, selected, choose, replace, setProblem } = useEvent()
  const message = useRef<HTMLDivElement>(null)
  useEffect(() => {
    message.current?.scrollIntoView({ block: 'nearest' })
  }, [visit.id])
  const issue = canAdd(selected, visit, ops)
  if (!issue || issue.type === 'duplicate') return null
  const other = issue.other
  const conflicts = issue.type === 'same-venue'
  const next = alternative(selected, visit, all, ops)
  const blocked = conflicts
    ? canAdd(
        selected.filter((item) => item.id !== other?.id),
        visit,
        ops,
      )
    : null
  const prior = other && other.start <= visit.start
  const time = other ? travel(other, visit, ops) : null
  return (
    <div ref={message} className="oy-advice" role="status">
      <button className="oy-advice-close" aria-label="案内を閉じる" onClick={() => setProblem(null)}>
        <X size={17} />
      </button>
      <strong>
        {clock(visit.start)}　{issue.label}
      </strong>
      {issue.type === 'walk' && other && (
        <p>
          {prior
            ? other.venue.craft +
              'の終了は' +
              clock(other.end) +
              '。ここまで徒歩' +
              time +
              '分で、到着は' +
              clock(other.end + Number(time)) +
              'です。'
            : other.venue.craft +
              'は' +
              clock(other.start) +
              '開始。ここから徒歩' +
              time +
              '分で、到着は' +
              clock(visit.end + Number(time)) +
              'です。'}
        </p>
      )}
      {issue.type === 'overlap' && other && (
        <p>
          {other.venue.name}（{clock(other.start)}〜{clock(other.end)}）と時間が重なります。
        </p>
      )}
      {conflicts && (
        <p>{blocked ? 'この回はほかの予定に重なります。' : '同じ工房は1日に1回選べます。'}</p>
      )}
      {conflicts && !blocked && (
        <button className="oy-text" onClick={() => replace(visit)}>
          {clock(visit.start)}の回に変更
          <RefreshCw size={15} />
        </button>
      )}
      {next && (
        <button className="oy-text" onClick={() => choose(next)}>
          {clock(next.start)}の回を追加
          <Plus size={16} />
        </button>
      )}
      {!next && !conflicts && <p>この日に追加できる別の回はありません。</p>}
    </div>
  )
}

export function VisitCard({ venue }: { venue: Venue }) {
  const { selected, all, day, ops, choose, openDetail, copy, image, problem } = useEvent()
  const visits = all.filter((v) => v.venue.id === venue.id && v.day === day)
  const words = copy(venue.id)
  const active = selected.find((v) => v.venue.id === venue.id && v.day === day)
  return (
    <article className="oy-card" data-picked={!!active} id={'venue-' + venue.id}>
      <button
        aria-label={venue.name + 'の見どころ'}
        className="oy-still"
        onClick={() => openDetail(venue)}
        aria-haspopup="dialog"
      >
        <img {...image(venue.id)} loading="lazy" />
        <span className="oy-bug">
          {venue.no} <i /> {words.latin}
        </span>
        <span className="oy-plus">
          <ArrowUpRight size={22} />
        </span>
      </button>
      <div className="oy-card-head">
        <p>{venue.name}</p>
        <span>{venue.kind}</span>
      </div>
      <h3>{words.title}</h3>
      <p className="oy-lead-copy">{words.lead}</p>
      <div className="oy-card-info">
        <span>
          {venue.minutes}分　/　{fee(venue.price)}
        </span>
        <span>{venue.address}</span>
      </div>
      <div className="oy-hours">
        {visits.map((v) => {
          const issue = canAdd(selected, v, ops)
          const chosen = issue?.type === 'duplicate'
          const blocked = !!issue && !chosen && issue.type !== 'same-venue'
          const label = chosen
            ? '選択中'
            : issue?.type === 'same-venue'
              ? '入替'
              : issue?.type === 'walk'
                ? issue.minutes + '分不足'
                : issue?.type === 'overlap'
                  ? '重複'
                  : (issue?.label ?? '追加')
          return (
            <button
              className="oy-slot"
              data-kind={chosen ? 'yes' : blocked ? 'busy' : 'add'}
              key={v.id}
              type="button"
              onClick={() => choose(v)}
              aria-label={venue.craft + ' ' + clock(v.start) + ' ' + label}
              aria-pressed={chosen}
            >
              <time>{clock(v.start)}</time>
              <span>
                {chosen ? <Check size={13} /> : !issue ? <Plus size={13} /> : null}
                {label}
              </span>
            </button>
          )
        })}
      </div>
      {problem?.venue.id === venue.id && <Advice visit={problem} />}
    </article>
  )
}
