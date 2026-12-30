import { useEvent } from '../../v3/context'
import { ArrowUpRight, ArrowRight } from 'lucide-react'
import { VisitCard } from '../cards/VisitCard'
import { ScheduleFilters } from '../select/ScheduleFilters'
import { SectionHeading } from '../identity/SectionHeading'
import { ActionLink } from '../navigation/ActionLink'
import { ActionButton } from '../actions/ActionButton'

export function Schedule() {
  const { ordered, kind, selected, setSheet } = useEvent()
  const show = ordered.filter((v) => kind === 'すべて' || v.kind === kind)
  return (
    <section className="oy-section oy-program" id="program">
      <SectionHeading title="工房と時間" caption="PROGRAM">
        <ActionLink className="oy-course-link" href="./guide/">
          午前の2軒コース
          <ArrowUpRight size={16} />
        </ActionLink>
      </SectionHeading>
      <p className="oy-explain">
        日時を選んで、見学プランを作れます。移動に間に合わない回は、時刻を押すと理由と別の候補が分かります。
      </p>
      <ScheduleFilters />
      <div className="oy-grid">
        {show.map((venue) => (
          <VisitCard venue={venue} key={venue.id} />
        ))}
      </div>
      {selected.length > 0 && (
        <ActionButton className="oy-plan-link" onPress={() => setSheet(true)}>
          見学プランを確認　{selected.length}件<ArrowRight />
        </ActionButton>
      )}
    </section>
  )
}
