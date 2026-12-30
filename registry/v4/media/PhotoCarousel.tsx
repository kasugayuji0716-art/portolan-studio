import { useState } from 'react'
import { ArrowDownRight } from 'lucide-react'
import { CarouselControls } from '../select/CarouselControls'
import { SlideCounter } from '../identity/SlideCounter'

type Slide = {
  href: string
  no: string
  title: string
  subtitle: readonly [string, string]
  photo: { src: string; alt: string }
}
export function PhotoCarousel({
  label,
  slides,
  onFollow,
}: {
  label: string
  slides: readonly Slide[]
  onFollow?: () => void
}) {
  const [index, select] = useState(0)
  const slide = slides[index] ?? slides[0]
  if (!slide) return null
  return (
    <div className="oy-lead">
      <img {...slide.photo} key={slide.href} fetchPriority="high" />
      <SlideCounter current={slide.no} total={slides.length} />
      <div className="oy-lead-tools">
        <a href={slide.href} onClick={onFollow} aria-live="polite">
          <span>
            <small>
              {slide.subtitle[0]}　/　{slide.subtitle[1]}
            </small>
            {slide.title}
          </span>
          <ArrowDownRight />
        </a>
        <CarouselControls
          label={label}
          index={slides.indexOf(slide)}
          count={slides.length}
          onChange={select}
        />
      </div>
    </div>
  )
}
