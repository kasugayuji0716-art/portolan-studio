import { useEffect, useRef, type ReactNode } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  Boxes,
  Check,
  Code2,
  FileText,
  PanelsTopLeft,
  Workflow,
  X,
} from 'lucide-react'
import { repo } from './data'
import mark from './mark.svg'

export function Header({ view }: { view: string }) {
  const tabs = [
    ['preview', '完成サイト', PanelsTopLeft],
    ['studio', '制作記録', Workflow],
    ['library', '部品ライブラリ', Boxes],
  ] as const
  return (
    <>
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('content')?.focus()
        }}
      >
        本文へ
      </a>
      <header className="topbar">
        <div className="top-shell">
          <a href="#preview" className="logo">
            <img src={mark} alt="" width="35" height="35" />
            <span>Portolan Studio</span>
          </a>
          <span className="brand-sub">AIサイトビルダー</span>
          <nav aria-label="作品を見てみる">
            {tabs.map(([id, label, Icon]) => (
              <a key={id} href={'#' + id} aria-current={view === id ? 'page' : undefined}>
                <Icon size={17} />
                {label}
              </a>
            ))}
          </nav>
          <div className="external-nav">
            <a href="./architecture.html">
              <FileText size={17} />
              設計図
              <ArrowUpRight size={14} />
            </a>
            <a href={repo} className="git" aria-label="GitHub リポジトリ">
              <Code2 size={19} />
              <span>GitHub</span>
            </a>
          </div>
        </div>
      </header>
    </>
  )
}
export function Footer() {
  return (
    <footer className="bottom">
      <div className="frame bottom-in">
        <div>
          <b>Portolan Studio</b>
          <span>Yuji Kasuga</span>
        </div>
        <nav aria-label="関連資料">
          <a href={repo + '#readme'}>
            <BookOpen size={16} />
            README
          </a>
          <a href="./architecture.html#tech">データフロー</a>
          <a href={repo + '/blob/main/works/open-yard/inputs/photographs.json'}>写真の出典</a>
          <a href="./THIRD_PARTY_NOTICES.txt">ライセンス</a>
        </nav>
      </div>
    </footer>
  )
}
export function Proof({ children }: { children: ReactNode }) {
  return (
    <span className="pass">
      <Check size={14} />
      {children}
    </span>
  )
}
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
