import { useEvent } from './context'
import { itinerary, totals, fee, travel, clock } from './plan'
import { Download, CalendarDays, Footprints, X, ArrowRight } from 'lucide-react'
import { Panel } from './Panel'

function DownloadPlan() {
  const { selected, ops } = useEvent()
  function save() {
    const text = itinerary(selected, ops)
    const url = URL.createObjectURL(new Blob(['\ufeff', text], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'open-yard-plan.txt'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 10000)
  }
  return (
    <button onClick={save} className="oy-dark">
      予定表を保存（TXT）
      <Download size={18} />
    </button>
  )
}

export function PlanSheet() {
  const { ops, sheet, setSheet, selected, choose, days, guide, base, local, signal } = useEvent()
  if (!sheet) return null
  const sum = totals(selected, ops)
  return (
    <Panel label="見学プラン" close={() => setSheet(false)}>
      <div className="oy-itinerary">
        {selected.length === 0 ? (
          <div className="oy-empty">
            <CalendarDays size={45} />
            <h3>最初の工房を選びましょう。</h3>
            <p>工房一覧で時刻を押すと、ここに見学順と徒歩時間が表示されます。</p>
          </div>
        ) : (
          <>
            <div className="oy-subtotal">
              <span>{selected.length}件</span>
              <span>徒歩 {sum.walking}分</span>
              <span>1名分 {fee(sum.cost)}</span>
            </div>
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
                          <p className="oy-transfer">
                            <Footprints size={16} />
                            徒歩 {walk}分　到着後の余裕 {v.start - prev.end - walk}分
                          </p>
                        )}
                        <div className="oy-stop">
                          <div>
                            <span>
                              {clock(v.start)} – {clock(v.end)}
                            </span>
                            <h4>{v.venue.name}</h4>
                            <p>
                              {v.venue.address}　/　{fee(v.venue.price)}
                            </p>
                          </div>
                          <button onClick={() => choose(v)} aria-label={d + v.venue.name + 'を外す'}>
                            <X size={18} />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </section>
              )
            })}
            <div aria-live="polite" className="oy-sr">
              {signal}
            </div>
            <DownloadPlan />
            <p className="oy-storage">
              {local
                ? 'このブラウザに選択した回を保存します。'
                : '端末の保存が使えないため、画面を閉じる前に予定表を保存してください。'}
              実際の予約は行われません。
            </p>
          </>
        )}
        <a className="oy-text" href={(guide ? base : '') + '#program'} onClick={() => setSheet(false)}>
          工房と時間を見る
          <ArrowRight size={17} />
        </a>
      </div>
    </Panel>
  )
}
