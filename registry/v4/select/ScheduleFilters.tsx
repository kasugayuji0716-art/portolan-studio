import { useEvent } from '../../v3/context'
import type { Day } from '../../v3/plan'
import { ChoiceGroup } from './ChoiceGroup'

export function ScheduleFilters() {
  const { days, day, changeDay, kind, filter, ordered } = useEvent()
  const dates = days.map((label, index) => ({ label, value: index as Day }))
  const kinds = ['すべて', ...new Set(ordered.map((v) => v.kind))].map((label) => ({
    label,
    value: label,
    count: ordered.filter((v) => label === 'すべて' || v.kind === label).length,
  }))
  return (
    <div className="oy-tabs">
      <ChoiceGroup label="見学する日" options={dates} value={day} onSelect={changeDay} />
      <ChoiceGroup label="プログラムの種類" options={kinds} value={kind} onSelect={filter} />
    </div>
  )
}
