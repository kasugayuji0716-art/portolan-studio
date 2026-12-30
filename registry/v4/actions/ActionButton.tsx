import type { ReactNode } from 'react'

export function ActionButton({
  children,
  onPress,
  variant = 'solid',
  className,
}: {
  children: ReactNode
  onPress: () => void
  variant?: 'solid' | 'text'
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onPress}
      className={[variant === 'text' ? 'oy-text' : 'oy-dark', className].filter(Boolean).join(' ')}
    >
      {children}
    </button>
  )
}
