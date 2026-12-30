import { useEvent } from '../../v3/context'
import { itinerary, totals, fee, travel, clock } from '../../v3/plan'
import { CalendarDays, ArrowRight } from 'lucide-react'
import { Panel } from './Panel'
import { PlanItem } from '../cards/PlanItem'
import { Transfer } from '../info/Transfer'
import { PlanTotals } from '../info/PlanTotals'
import { EmptyState } from '../feedback/EmptyState'
import { DownloadButton } from '../actions/DownloadButton'
import { ActionLink } from '../navigation/ActionLink'

export function PlanSheet() {
  const { ops, sheet, setSheet, selected, choose, days, guide, base, local, signal } = useEvent()
  if (!sheet) return null
  const sum = totals(selected, ops)
  const close = () => setSheet(false)
  return (
    <Panel label="見学プラン" close={close}>
      <div className="oy-itinerary">
        {selected.length === 0 ? (
          <EmptyState
            icon={<CalendarDays size={45} />}
            title="最初の工房を選びましょう。"
            help="工房一覧で時刻を押すと、ここに見学順と徒歩時間が表示されます。"
          />
        ) : (
          <>
            <PlanTotals count={selected.length} walking={sum.walking} cost={fee(sum.cost)} />
            {days.map((d, i) => {
              const list = selected.filter((v) => v.day === i)
              if (!list.length) return null
              return (
                <section key={d}>
                  <h3>{d}</h3>
                  {list.map((v, k) => {
                    const prev = list[k - 1],
                      walk = prev ? travel(prev, v, ops) : null
                    return (
                      <div key={v.id}>
                        {prev && walk !== null && (
                          <Transfer minutes={walk} margin={v.start - prev.end - walk} />
                        )}
                        <PlanItem
                          time={clock(v.start) + ' – ' + clock(v.end)}
                          title={v.venue.name}
                          detail={v.venue.address + '　/　' + fee(v.venue.price)}
                          removeLabel={d + v.venue.name + 'を外す'}
                          onRemove={() => choose(v)}
                        />
                      </div>
                    )
                  })}
                </section>
              )
            })}
            <div aria-live="polite" className="oy-sr">
              {signal}
            </div>
            <DownloadButton
              label="予定表を保存（TXT）"
              name="open-yard-plan"
              getText={() => itinerary(selected, ops)}
            />
            <p className="oy-storage">
              {local
                ? 'このブラウザに選択した回を保存します。'
                : '端末の保存が使えないため、画面を閉じる前に予定表を保存してください。'}
              実際の予約は行われません。
            </p>
          </>
        )}
        <ActionLink href={(guide ? base : '') + '#program'} onFollow={close}>
          工房と時間を見る
          <ArrowRight size={17} />
        </ActionLink>
      </div>
    </Panel>
  )
}
