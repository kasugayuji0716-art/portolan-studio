import type { ReactNode } from 'react'

export function EmptyState({ icon, title, help }: { icon: ReactNode; title: string; help: string }) {
  return (
    <div className="oy-empty">
      {icon}
      <h3>{title}</h3>
      <p>{help}</p>
    </div>
  )
}
