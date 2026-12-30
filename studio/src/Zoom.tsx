'use client'
import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
export function Zoom({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    const trigger = document.activeElement
    el.showModal()
    return () => {
      el.close()
      // React can detach the dialog before Chrome restores its invoker.
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      ref={ref}
      className="zoom"
      aria-label={alt}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <button className="hit" onClick={onClose} aria-label="拡大表示を閉じる">
        <X />
      </button>
      <img src={src} alt={alt} />
    </dialog>
  )
}
