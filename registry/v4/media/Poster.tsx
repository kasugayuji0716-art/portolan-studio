import { useEvent } from '../../v3/context'
import { DateRange } from '../identity/DateRange'
import { EventRibbon } from '../info/EventRibbon'
import { PhotoCarousel } from './PhotoCarousel'

export function Poster() {
  const { site, ops, ordered, copy, image, filter } = useEvent()
  return (
    <section className="oy-poster" aria-label={site.headline}>
      <div className="oy-sheet">
        <div className="oy-overline">
          <span>MINATOMI, JAPAN</span>
          <span>{ops.dates[0].slice(0, 4)}</span>
        </div>
        <h1>
          {site.brand.split(' ').map((t) => (
            <span key={t}>{t}</span>
          ))}
        </h1>
        <p>{site.headline}</p>
        <DateRange start={ops.dates[0]} end={ops.dates[1]} />
      </div>
      <PhotoCarousel
        label="工房写真"
        slides={ordered.map((venue, i) => ({
          href: '#venue-' + venue.id,
          no: venue.no,
          title: venue.name,
          subtitle: copy(venue.id).latin + '　/　' + venue.craft,
          photo: image(i === 0 ? site.cover : venue.id),
        }))}
        onFollow={() => filter('すべて')}
      />
      <EventRibbon
        place={ops.place}
        hours={ops.opens + ' – ' + ops.closes}
        entrance={ops.entrance}
        href="#program"
        label="見学する工房を選ぶ"
      />
    </section>
  )
}
