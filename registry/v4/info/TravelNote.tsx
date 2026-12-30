import { Footprints } from 'lucide-react'
import type { ReactNode } from 'react'

export function TravelNote({ minutes, children }: { minutes: number; children: ReactNode }) {
  return (
    <div className="oy-route-leg">
      <strong>
        <Footprints size={23} />
        徒歩{minutes}分
      </strong>
      <p>{children}</p>
    </div>
  )
}
