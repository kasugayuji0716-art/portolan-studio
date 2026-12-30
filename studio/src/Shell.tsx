import { type ReactNode } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  Boxes,
  Check,
  Code2,
  FileText,
  PanelsTopLeft,
  Workflow,
} from 'lucide-react'
import { repo, home } from '../paths'

export function Header({ view }: { view: string }) {
  const legacy = view === 'studio' || view === 'library'
  const tab = view === 'design' ? 'studio' : view === 'patterns' ? 'library' : view
  const tabs = [
    ['preview', '完成サイト', PanelsTopLeft],
    ['studio', '制作記録', Workflow],
    ['library', '部品ライブラリ', Boxes],
  ] as const
  return (
    <>
      <a className="skip" href="#content">
        本文へ
      </a>
      <header className="topbar">
        <div className="top-shell">
          <a href={home} className="logo">
            <img src={home + 'mark.svg'} alt="" width="35" height="35" />
            <span>Portolan Studio</span>
          </a>
          <span className="brand-sub">AIサイトビルダー</span>
          <nav aria-label="作品を見てみる">
            {tabs.map(([id, label, Icon]) => (
              <a
                key={id}
                href={
                  id === 'library'
                    ? home + (legacy ? 'library/' : 'patterns/')
                    : id === 'studio'
                      ? home + (legacy ? 'record/brief/' : 'design/sen/')
                      : home
                }
                aria-current={tab === id ? 'page' : undefined}
              >
                <Icon size={17} />
                {label}
              </a>
            ))}
          </nav>
          <div className="external-nav">
            <a href={home + (legacy ? 'architecture.html' : 'composition.html')}>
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
          <a href={home + 'composition.html#data'}>データフロー</a>
          <a href={repo + '/blob/main/works/series/photography.json'}>写真の出典</a>
          <a href={home + 'THIRD_PARTY_NOTICES.txt'}>ライセンス</a>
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

export function Frame({
  view,
  children,
}: {
  view: 'preview' | 'studio' | 'library' | 'design' | 'patterns'
  children: ReactNode
}) {
  return (
    <>
      <Header view={view} />
      <main className="frame" id="content" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </>
  )
}
