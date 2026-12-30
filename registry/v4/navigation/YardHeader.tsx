import { useEvent } from '../../v3/context'
import { Mark } from '../identity/Mark'
import { SectionNav } from './SectionNav'
import { PlanButton } from '../actions/PlanButton'

export function YardHeader() {
  const { site, selected, setSheet, guide, base } = useEvent()
  return (
    <header className="oy-header">
      <a className="oy-brand" href={guide ? base : '#start'}>
        <Mark />
        <span>{site.name}</span>
      </a>
      <SectionNav
        label="会場案内"
        links={[
          { href: guide ? base + '#program' : '#program', label: '工房と時間' },
          { href: guide ? '#intro' : '#courses', label: '初めての方へ' },
          { href: '#info', label: '開催概要' },
        ]}
      />
      <PlanButton label="見学プラン" count={selected.length} open={() => setSheet(true)} />
    </header>
  )
}
