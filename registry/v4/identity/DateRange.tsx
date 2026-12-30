function day(date: string) {
  const [, month, d] = date.split('-')
  const weekday = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][
    new Date(date + 'T12:00:00Z').getUTCDay()
  ]
  return (
    <time dateTime={date}>
      {month}.{d}
      <small>{weekday}</small>
    </time>
  )
}
export function DateRange({ start, end }: { start: string; end: string }) {
  return (
    <div className="oy-dates">
      {day(start)}
      <i aria-hidden="true" />
      {day(end)}
    </div>
  )
}
