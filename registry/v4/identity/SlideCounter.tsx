export function SlideCounter({ current, total }: { current: string; total: number }) {
  return (
    <div className="oy-number">
      <span>{current}</span> / {String(total).padStart(2, '0')}
    </div>
  )
}
