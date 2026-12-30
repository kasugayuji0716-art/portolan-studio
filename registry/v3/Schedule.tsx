import { useEvent } from './context'
import { ArrowUpRight, ArrowRight } from 'lucide-react'
import { type Day } from './plan'
import { VisitCard } from './VisitCard'

export function Schedule() {
  const { ordered, filter, kind, changeDay, day, days, selected, setSheet } = useEvent()
  const show = ordered.filter((v) => kind === 'すべて' || v.kind === kind)
  return (
    <section className="oy-section oy-program" id="program">
      <div className="oy-title">
        <h2>工房と時間</h2>
        <span>PROGRAM</span>
        <a className="oy-text oy-course-link" href="./guide/">
          午前の2軒コース
          <ArrowUpRight size={16} />
        </a>
      </div>
      <p className="oy-explain">
        日時を選んで、見学プランを作れます。移動に間に合わない回は、時刻を押すと理由と別の候補が分かります。
      </p>
      <div className="oy-tabs">
        <div role="group" aria-label="見学する日">
          {days.map((label, i) => (
            <button key={label} aria-pressed={day === i} onClick={() => changeDay(i as Day)}>
              {label}
            </button>
          ))}
        </div>
        <div role="group" aria-label="プログラムの種類">
          {['すべて', '見学', '体験'].map((tag) => (
            <button key={tag} aria-pressed={kind === tag} onClick={() => filter(tag)}>
              {tag}
              <small>
                {tag === 'すべて' ? ordered.length : ordered.filter((v) => v.kind === tag).length}
              </small>
            </button>
          ))}
        </div>
      </div>
      <div className="oy-grid">
        {show.map((venue) => (
          <VisitCard venue={venue} key={venue.id} />
        ))}
      </div>
      {selected.length > 0 && (
        <button className="oy-dark oy-plan-link" onClick={() => setSheet(true)}>
          見学プランを確認　{selected.length}件<ArrowRight />
        </button>
      )}
    </section>
  )
}
