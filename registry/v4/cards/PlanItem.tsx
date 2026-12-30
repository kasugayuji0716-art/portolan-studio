import { X } from 'lucide-react'
import { IconButton } from '../actions/IconButton'

export function PlanItem({
  time,
  title,
  detail,
  removeLabel,
  onRemove,
}: {
  time: string
  title: string
  detail: string
  removeLabel: string
  onRemove: () => void
}) {
  return (
    <div className="oy-stop">
      <div>
        <span>{time}</span>
        <h4>{title}</h4>
        <p>{detail}</p>
      </div>
      <IconButton label={removeLabel} onPress={onRemove}>
        <X size={18} />
      </IconButton>
    </div>
  )
}
