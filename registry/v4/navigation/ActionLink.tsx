import type { ReactNode } from 'react'

export function ActionLink({
  children,
  href,
  variant = 'text',
  className,
  onFollow,
}: {
  children: ReactNode
  href: string
  variant?: 'solid' | 'text'
  className?: string
  onFollow?: () => void
}) {
  return (
    <a
      href={href}
      className={[variant === 'solid' ? 'oy-dark' : 'oy-text', className].filter(Boolean).join(' ')}
      onClick={onFollow}
    >
      {children}
    </a>
  )
}
