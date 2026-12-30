import { useEvent } from './context'
import { useState } from 'react'
import { ArrowDownRight, ArrowLeft, ArrowRight, MapPin, Clock3, ArrowDown } from 'lucide-react'

export function Poster() {
  const { site, ops, ordered, copy, image, filter } = useEvent()
  const [index, select] = useState(0)
  const venue = ordered[index]
  const word = copy(venue.id)
  const [month, first] = ops.dates[0].split('-').slice(1)
  const [endMonth, second] = ops.dates[1].split('-').slice(1)
  const weekday = (date: string) =>
    ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][new Date(date + 'T12:00:00Z').getUTCDay()]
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
        <div className="oy-dates">
          <time dateTime={ops.dates[0]}>
            {month}.{first}
            <small>{weekday(ops.dates[0])}</small>
          </time>
          <i aria-hidden="true" />
          <time dateTime={ops.dates[1]}>
            {endMonth}.{second}
            <small>{weekday(ops.dates[1])}</small>
          </time>
        </div>
      </div>
      <div className="oy-lead">
        <img {...image(index === 0 ? site.cover : venue.id)} key={venue.id} fetchPriority="high" />
        <div className="oy-number">
          <span>{venue.no}</span> / {String(ordered.length).padStart(2, '0')}
        </div>
        <div className="oy-lead-tools">
          <a href={'#venue-' + venue.id} onClick={() => filter('すべて')} aria-live="polite">
            <span>
              <small>
                {word.latin}　/　{venue.craft}
              </small>
              {venue.name}
            </span>
            <ArrowDownRight />
          </a>
          <div className="oy-swipe">
            <button
              aria-label="前の工房写真"
              onClick={() => select((index - 1 + ordered.length) % ordered.length)}
            >
              <ArrowLeft />
            </button>
            <button aria-label="次の工房写真" onClick={() => select((index + 1) % ordered.length)}>
              <ArrowRight />
            </button>
          </div>
        </div>
      </div>
      <div className="oy-ribbon">
        <span>
          <MapPin />
          {ops.place}
        </span>
        <span>
          <Clock3 />
          {ops.opens} – {ops.closes}
        </span>
        <span>{ops.entrance}</span>
        <a href="#program">
          見学する工房を選ぶ
          <ArrowDown />
        </a>
      </div>
    </section>
  )
}
