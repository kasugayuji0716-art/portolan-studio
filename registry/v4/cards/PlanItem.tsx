import { X } from 'lucide-react'
import { IconButton } from '../actions/IconButton'

export function PlanItem({
  time,
  title,
  detail,
  removeLabel,
  onRemove,
}: {
  time: readonly [string, string]
  title: string
  detail: readonly [string, string]
  removeLabel: string
  onRemove: () => void
}) {
  return (
    <div className="oy-stop">
      <div>
        <span>
          {time[0]} – {time[1]}
        </span>
        <h4>{title}</h4>
        <p>
          {detail[0]}　/　{detail[1]}
        </p>
      </div>
      <IconButton label={removeLabel} onPress={onRemove}>
        <X size={18} />
      </IconButton>
    </div>
  )
}
