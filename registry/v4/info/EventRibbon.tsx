import { MapPin, Clock3, ArrowDown } from 'lucide-react'

export function EventRibbon({
  place,
  hours,
  entrance,
  href,
  label,
}: {
  place: string
  hours: readonly [string, string]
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
        {hours[0]} – {hours[1]}
      </span>
      <span>{entrance}</span>
      <a href={href}>
        {label}
        <ArrowDown />
      </a>
    </div>
  )
}
