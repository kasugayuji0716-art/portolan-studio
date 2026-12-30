import { Check, Plus } from 'lucide-react'

export function TimeSlot({
  name,
  time,
  state,
  label,
  onSelect,
}: {
  name: string
  time: string
  state: 'available' | 'selected' | 'replace' | 'blocked'
  label: string
  onSelect: () => void
}) {
  const chosen = state === 'selected'
  return (
    <button
      className="oy-slot"
      type="button"
      data-kind={chosen ? 'yes' : state === 'blocked' ? 'busy' : 'add'}
      onClick={onSelect}
      aria-label={[name, time, label].join(' ')}
      aria-pressed={chosen}
    >
      <time>{time}</time>
      <span>
        {chosen ? <Check size={13} /> : state === 'available' ? <Plus size={13} /> : null}
        {label}
      </span>
    </button>
  )
}
