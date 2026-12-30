import type { ReactNode } from 'react'

export function IconButton({
  label,
  onPress,
  children,
  className,
}: {
  label: string
  onPress: () => void
  children: ReactNode
  className?: string
}) {
  return (
    <button type="button" aria-label={label} onClick={onPress} className={className}>
      {children}
    </button>
  )
}
