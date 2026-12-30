'use client'
import { useEffect, useState, type ReactNode } from 'react'

// A static page can be visible over a slow connection before React has attached its handlers.
export function useReady() {
  const [ready, enable] = useState(false)
  useEffect(() => enable(true), [])
  return ready
}

// Native links and the details/summary disclosure keep working even without JavaScript.
// The event buttons become available after the page restores the saved visit plan.
export function EventControls({ children }: { children: ReactNode }) {
  const ready = useReady()
  return (
    <fieldset disabled={!ready} aria-busy={!ready} style={{ display: 'contents' }}>
      {children}
    </fieldset>
  )
}
