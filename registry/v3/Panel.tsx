import { type ReactNode, useRef, useId, useEffect } from 'react'
import { X } from 'lucide-react'

export function Panel({ close, children, label }: { close: () => void; children: ReactNode; label: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  const heading = useId()
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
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
          <button onClick={close} aria-label="閉じる">
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
