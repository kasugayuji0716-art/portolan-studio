import { ArrowRight } from 'lucide-react'
import { ActionButton } from '../actions/ActionButton'

export function JourneyCard({
  image,
  caption,
  time,
  title,
  description,
  label,
  open,
}: {
  image: { src: string; alt: string }
  caption: readonly [string, string]
  time: readonly [string, string]
  title: string
  description: string
  label: string
  open: () => void
}) {
  return (
    <article className="oy-visit">
      <img {...image} />
      <div>
        <span>
          {caption[0]}　/　{caption[1]}
        </span>
        <time>
          {time[0]} – {time[1]}
        </time>
        <h2>{title}</h2>
        <p>{description}</p>
        <ActionButton variant="text" onPress={open}>
          {label}
          <ArrowRight size={17} />
        </ActionButton>
      </div>
    </article>
  )
}
