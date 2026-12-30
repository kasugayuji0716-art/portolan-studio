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
  caption: string
  time: string
  title: string
  description: string
  label: string
  open: () => void
}) {
  return (
    <article className="oy-visit">
      <img {...image} />
      <div>
        <span>{caption}</span>
        <time>{time}</time>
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
