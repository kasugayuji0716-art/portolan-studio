'use client'
import { useEffect } from 'react'
export function FocusPart() {
  useEffect(() => {
    const reveal = () => {
      const id = location.hash.slice(1)
      const node = document.getElementById(id)
      if (node instanceof HTMLDetailsElement) {
        node.open = true
        node.scrollIntoView({ block: 'start' })
      }
    }
    reveal()
    window.addEventListener('hashchange', reveal)
    return () => window.removeEventListener('hashchange', reveal)
  }, [])
  return null
}
