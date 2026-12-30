import { MapPin, Clock3, ArrowDown } from 'lucide-react'

export function EventRibbon({
  place,
  hours,
  entrance,
  href,
  label,
}: {
  place: string
  hours: string
  entrance: string
  href: string
  label: string
}) {
  return (
    <div className="oy-ribbon">
      <span>
        <MapPin />
        {place}
      </span>
      <span>
        <Clock3 />
        {hours}
      </span>
      <span>{entrance}</span>
      <a href={href}>
        {label}
        <ArrowDown />
      </a>
    </div>
  )
}
