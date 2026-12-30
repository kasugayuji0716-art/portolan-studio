import { canAdd, clock, type Venue, fee } from '../../v3/plan'
import { useEvent } from '../../v3/context'
import { Advice } from '../feedback/Advice'
import { PhotoTrigger } from '../media/PhotoTrigger'
import { TimeSlot } from '../select/TimeSlot'

export function VisitCard({ venue }: { venue: Venue }) {
  const { selected, all, day, ops, choose, openDetail, copy, image, problem } = useEvent()
  const visits = all.filter((v) => v.venue.id === venue.id && v.day === day)
  const words = copy(venue.id)
  const active = selected.find((v) => v.venue.id === venue.id && v.day === day)
  return (
    <article className="oy-card" data-picked={!!active} id={'venue-' + venue.id}>
      <PhotoTrigger
        label={venue.name + 'の見どころ'}
        photo={image(venue.id)}
        open={() => openDetail(venue)}
        variant={{ kind: 'numbered', number: venue.no, label: words.latin }}
      />
      <div className="oy-card-head">
        <p>{venue.name}</p>
        <span>{venue.kind}</span>
      </div>
      <h3>{words.title}</h3>
      <p className="oy-lead-copy">{words.lead}</p>
      <div className="oy-card-info">
        <span>
          {venue.minutes}分　/　{fee(venue.price)}
        </span>
        <span>{venue.address}</span>
      </div>
      <div className="oy-hours">
        {visits.map((v) => {
          const issue = canAdd(selected, v, ops)
          const chosen = issue?.type === 'duplicate'
          const blocked = !!issue && !chosen && issue.type !== 'same-venue'
          const label = chosen
            ? '選択中'
            : issue?.type === 'same-venue'
              ? '入替'
              : issue?.type === 'walk'
                ? issue.minutes + '分不足'
                : issue?.type === 'overlap'
                  ? '重複'
                  : (issue?.label ?? '追加')
          return (
            <TimeSlot
              key={v.id}
              name={venue.craft}
              time={clock(v.start)}
              label={label}
              state={chosen ? 'selected' : blocked ? 'blocked' : issue ? 'replace' : 'available'}
              onSelect={() => choose(v)}
            />
          )
        })}
      </div>
      {problem?.venue.id === venue.id && <Advice visit={problem} />}
    </article>
  )
}
