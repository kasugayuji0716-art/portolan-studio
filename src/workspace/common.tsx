import { useEffect, useRef, useState, type ReactNode } from 'react'
import { X } from 'lucide-react'
export function save(content: string, name: string, mime = 'application/json') {
  const url = URL.createObjectURL(new Blob([content], { type: mime + ';charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
export function Dialog({
  title,
  children,
  close,
  wide = false,
}: {
  title: string
  children: ReactNode
  close: () => void
  wide?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      className={wide ? 'wide' : ''}
      aria-label={title}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="dialog-inner">
        <div className="heading">
          <h2>{title}</h2>
          <button className="icon" aria-label="閉じる" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function Canvas({
  html,
  width,
  height,
  revision,
  target,
}: {
  html: string
  width: number
  height?: number
  revision?: number
  target?: { id: string }
}) {
  const box = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  function reveal() {
    if (!target) return
    const view = frame.current?.contentWindow
    const section = frame.current?.contentDocument?.getElementById(target.id)
    if (view && section) view.scrollTo(0, target.id === 'hero' ? 0 : section.offsetTop)
  }
  useEffect(reveal, [target, width])
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [url, setUrl] = useState('')
  useEffect(() => {
    const src = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }))
    setUrl(src)
    return () => URL.revokeObjectURL(src)
  }, [html, revision])
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) =>
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height }),
    )
    watch.observe(box.current!)
    return () => watch.disconnect()
  }, [])
  const scale = Math.min(1, size.width / width)
  return (
    <div
      className="canvas"
      ref={box}
      style={{ maxWidth: width, height: height ? height * scale : undefined }}
    >
      {scale > 0 && url && (
        // Reuse would add a revoked blob URL to browser history on each keystroke.
        <iframe
          key={url}
          ref={frame}
          onLoad={reveal}
          title="制作ページのプレビュー"
          sandbox="allow-same-origin"
          src={url}
          style={{
            width,
            height: height || Math.ceil(size.height / scale),
            transform: `scale(${scale})`,
          }}
        />
      )}
    </div>
  )
}
