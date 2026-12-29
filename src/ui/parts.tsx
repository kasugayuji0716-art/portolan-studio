import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  CircleHelp,
  CreditCard,
  Flag,
  Image,
  LayoutGrid,
  MapPin,
  X,
} from 'lucide-react'
import type { Kind } from '../core/model'
import { repo } from '../core/catalog'

export const icons = {
  hero: Image,
  highlights: LayoutGrid,
  schedule: CalendarDays,
  pricing: CreditCard,
  access: MapPin,
  faq: CircleHelp,
  cta: Flag,
}
export function PartIcon({ kind }: { kind: Kind }) {
  const Icon = icons[kind]
  return <Icon size={17} />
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
  target?: Kind
}) {
  const box = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  function reveal() {
    if (!target) return
    const view = frame.current?.contentWindow
    const section = frame.current?.contentDocument?.getElementById(target)
    if (view && section) view.scrollTo(0, target === 'hero' ? 0 : section.offsetTop)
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
export function About() {
  return (
    <div className="prose">
      <p>架空のツアーサイトを、依頼文から HTML に仕上げます。アカウントや API キーは不要です。</p>
      <ol>
        <li>
          依頼例を選ぶか、架空の題材で依頼を書いて「構成を生成」を押します。最初の例は生成済みです。
        </li>
        <li>「ページ構成」で部品を選んで編集します。ライブラリで別の部品を追加できます。</li>
        <li>「レイアウトを検証」で PC とスマホの結果を確認し、内容を承認して HTML を保存します。</li>
        <li>コンソールで「不具合を再現」を押すと、スマホだけで失敗する原因と修正を試せます。</li>
      </ol>
      <h3>デモと AI の違い</h3>
      <p>
        公開デモは入力語や記載順に応じて部品を選ぶルール方式です。入力は端末内だけで処理し、ページを再読み込みするとリセットされます。日程、料金などの補完値は架空です。予約ボタンは案内を開くだけです。
      </p>
      <p>
        「AI生成例」では、Mac
        の端末内モデルで生成した記録とルールの案を比較できます。公開画面での再生成はルール方式です。ローカル開発版では、Node
        API 経由で Apple Foundation Models または Ollama を使えます。
      </p>
      <div className="links">
        <a href="./architecture.html" target="_blank" rel="noreferrer">
          設計図とテスト
          <ArrowUpRight />
        </a>
        <a href={repo + '#readme'} target="_blank" rel="noreferrer">
          GitHub・再現手順
          <ArrowUpRight />
        </a>
      </div>
    </div>
  )
}
export function Back({ onClick, modified }: { onClick: () => void; modified?: boolean }) {
  return (
    <button className="link" onClick={onClick}>
      <ChevronLeft />
      {modified ? '変更を取り消して戻る' : '構成に戻る'}
    </button>
  )
}
