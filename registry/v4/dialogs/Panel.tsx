import { IconButton } from '../actions/IconButton'
import { type ReactNode, useRef, useId, useEffect } from 'react'
import { X } from 'lucide-react'

export function Panel({
  close,
  children,
  label,
}: {
  close: () => void
  children: ReactNode
  label: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const heading = useId()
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
      className="oy-panel"
      ref={ref}
      onCancel={close}
      aria-labelledby={heading}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="oy-panel-wrap">
        <div className="oy-panel-head">
          <h2 id={heading}>{label}</h2>
          <IconButton onPress={close} label="閉じる">
            <X />
          </IconButton>
        </div>
        {children}
      </div>
    </dialog>
  )
}
