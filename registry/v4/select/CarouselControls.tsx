import { ArrowLeft, ArrowRight } from 'lucide-react'
import { IconButton } from '../actions/IconButton'

export function CarouselControls({
  label,
  index,
  count,
  onChange,
}: {
  label: string
  index: number
  count: number
  onChange: (index: number) => void
}) {
  if (count < 2) return null
  return (
    <div className="oy-swipe">
      <IconButton label={'前の' + label} onPress={() => onChange((index + count - 1) % count)}>
        <ArrowLeft />
      </IconButton>
      <IconButton label={'次の' + label} onPress={() => onChange((index + 1) % count)}>
        <ArrowRight />
      </IconButton>
    </div>
  )
}
