export function PhotoLabel({ number, label }: { number: string; label: string }) {
  return (
    <span className="oy-bug">
      {number} <i /> {label}
    </span>
  )
}
