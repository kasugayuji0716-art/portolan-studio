export function FactList({ items }: { items: readonly [string, string][] }) {
  return (
    <dl>
      {items.map(([key, value]) => (
        <div key={key}>
          <dt>{key}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
