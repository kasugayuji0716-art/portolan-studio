import { PhotoTrigger } from '../media/PhotoTrigger'
import { useEvent } from '../../v3/context'
import { clock, fee, type Visit } from '../../v3/plan'

export function CourseStop({ visit }: { visit: Visit }) {
  const { copy, image, openDetail } = useEvent()
  const { venue, start, end } = visit
  return (
    <div className="af-stop">
      <PhotoTrigger
        label={venue.name + 'の作業の詳細'}
        photo={image(venue.id)}
        open={() => openDetail(venue)}
        variant={{ kind: 'compact', label: venue.kind }}
      />
      <div>
        <p>
          {clock(start)} – {clock(end)}
        </p>
        <h3>{copy(venue.id).title}</h3>
        <small>
          {venue.name}　/　{fee(venue.price)}
        </small>
      </div>
    </div>
  )
}
