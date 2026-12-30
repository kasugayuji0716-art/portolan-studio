export function FeatureCover({
  tone,
  kicker,
  heading,
  lead,
  photo,
  amount,
  unit,
}: {
  tone: 'ink' | 'fire' | 'paper'
  kicker: readonly [string, string]
  heading: readonly [string, string]
  lead: string
  photo: { src: string; alt: string }
  amount: number
  unit: string
}) {
  return (
    <section className="af-lead" data-tone={tone}>
      <div>
        <p>
          {kicker[0]}　/　{kicker[1]}
        </p>
        <h1>
          {heading[0]}
          <br />
          {heading[1]}
        </h1>
        <p>{lead}</p>
      </div>
      <div className="af-visual">
        <img fetchPriority="high" {...photo} />
        <span aria-hidden="true">
          {amount}
          <small>{unit}</small>
        </span>
      </div>
    </section>
  )
}
