import { Footprints } from 'lucide-react'

export function Transfer({
  minutes,
  margin,
  variant = 'row',
}: {
  minutes: number
  margin: number
  variant?: 'row' | 'compact'
}) {
  if (variant === 'compact')
    return (
      <div className="af-walk">
        <Footprints size={22} />
        <b>徒歩{minutes}分</b>
        <span>到着後 {margin}分の余裕</span>
      </div>
    )
  return (
    <p className="oy-transfer">
      <Footprints size={16} />
      徒歩 {minutes}分　到着後の余裕 {margin}分
    </p>
  )
}
