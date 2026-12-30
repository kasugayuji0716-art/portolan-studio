import type { ReactNode } from 'react'

export function SectionHeading({
  title,
  caption,
  children,
}: {
  title: string
  caption: string
  children?: ReactNode
}) {
  return (
    <div className="oy-title">
      <h2>{title}</h2>
      <span>{caption}</span>
      {children}
    </div>
  )
}
