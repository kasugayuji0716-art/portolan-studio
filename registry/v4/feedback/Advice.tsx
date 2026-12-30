import { type Visit, canAdd, alternative, travel, clock } from '../../v3/plan'
import { useEvent } from '../../v3/context'
import { useRef, useEffect } from 'react'
import { X, RefreshCw, Plus } from 'lucide-react'
import { ActionButton } from '../actions/ActionButton'
import { IconButton } from '../actions/IconButton'

export function Advice({ visit }: { visit: Visit }) {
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
      <IconButton className="oy-advice-close" label="案内を閉じる" onPress={() => setProblem(null)}>
        <X size={17} />
      </IconButton>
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
        <ActionButton variant="text" onPress={() => replace(visit)}>
          {clock(visit.start)}の回に変更
          <RefreshCw size={15} />
        </ActionButton>
      )}
      {next && (
        <ActionButton variant="text" onPress={() => choose(next)}>
          {clock(next.start)}の回を追加
          <Plus size={16} />
        </ActionButton>
      )}
      {!next && !conflicts && <p>この日に追加できる別の回はありません。</p>}
    </div>
  )
}
