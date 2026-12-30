import { useEffect, useState } from 'react'
import {
  BookOpen,
  Network,
  ArrowUpRight,
  PanelsTopLeft,
  Workflow,
  Boxes,
  Activity,
  LifeBuoy,
  RotateCcw,
} from 'lucide-react'
import { repo, loadRegistry, readStock, type StockState } from './director/registry'
import type { Catalog } from './director/contracts'
import { useDirector } from './workspace/useDirector'
import { Builder } from './workspace/Builder'
import { Atlas } from './workspace/Atlas'
import { Decisions, Console } from './workspace/Trace'
import { Help, Packet, Review, History, Briefs } from './workspace/Dialogs'
import './workspace/app.css'
const pages = [
  { id: 'builder', label: 'サイト生成', Icon: PanelsTopLeft },
  { id: 'compare', label: '判断の根拠', Icon: Workflow },
  { id: 'library', label: 'ライブラリ', Icon: Boxes },
  { id: 'console', label: '実行状況', Icon: Activity },
] as const
export type Page = (typeof pages)[number]['id']
export type Modal = 'about' | 'review' | 'history' | 'examples' | 'packet' | null
export type Actions = {
  go: (p: Page) => void
  show: (m: Modal) => void
  edit: () => void
  expanded: boolean
  expand: (v: boolean) => void
  panel: boolean
  drawer: (v: boolean) => void
}
function current() {
  return pages.find((p) => '#' + p.id === location.hash)?.id ?? 'builder'
}

export default function App() {
  const [loaded, set] = useState<{ lib: Catalog; storage: StockState }>()
  const [failure, error] = useState('')
  const [attempt, retry] = useState(0)
  useEffect(() => {
    let live = true
    error('')
    loadRegistry()
      .then(async (lib) => {
        const storage = await readStock(lib)
        if (live) set({ lib, storage })
      })
      .catch((e) => {
        if (live)
          error(
            e instanceof Error && e.name === 'Error' ? e.message : 'ライブラリを検査できませんでした。',
          )
      })
    return () => {
      live = false
    }
  }, [attempt])
  if (!loaded)
    return (
      <div className="welcome">
        <img src="./mark.svg" alt="" />
        <h1>Portolan Studio</h1>
        <p role="status">{failure || '部品ライブラリの版を照合中…'}</p>
        {failure && (
          <button className="primary" onClick={() => retry(attempt + 1)}>
            <RotateCcw />
            再試行
          </button>
        )}
      </div>
    )
  return <Studio catalog={loaded.lib} storage={loaded.storage} />
}
function Studio({ catalog, storage }: { catalog: Catalog; storage: StockState }) {
  const d = useDirector(catalog, storage)
  const [page, setPage] = useState<Page>(current)
  const [modal, show] = useState<Modal>(null)
  const [expanded, expand] = useState(false)
  const [panel, drawer] = useState(false)
  const close = () => show(null)
  function go(next: Page) {
    if (d.phase === 'waiting') return
    expand(false)
    drawer(false)
    close()
    setPage(next)
    if (current() !== next || !location.hash) location.hash = next
  }
  function edit() {
    go('builder')
    drawer(true)
  }
  useEffect(() => {
    function sync() {
      setPage(current())
      if (current() !== 'builder') drawer(false)
      expand(false)
      show(null)
    }
    function key(event: KeyboardEvent) {
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) {
        drawer(false)
        expand(false)
      }
    }
    window.addEventListener('hashchange', sync)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('keydown', key)
    }
  }, [])
  const actions = { go, show, edit, expanded, expand, panel, drawer }
  return (
    <div className={'app' + (expanded ? ' expanded' : '')}>
      <header className="top">
        <button className="brand" onClick={() => go('builder')}>
          <img src="./mark.svg" alt="" />
          Portolan <span>Studio</span>
        </button>
        <nav>
          {pages.map(({ id, label, Icon }) => (
            <button key={id} aria-current={page === id ? 'page' : undefined} onClick={() => go(id)}>
              <Icon />
              {label}
            </button>
          ))}
        </nav>
        <div className="group">
          <button
            className="help desktop"
            aria-label="使い方"
            title="使い方"
            onClick={() => show('about')}
          >
            <LifeBuoy />
            使い方
          </button>
          <button className="icon mobile" aria-label="使い方" onClick={() => show('about')}>
            <BookOpen />
          </button>
          <a className="help readme" target="_blank" rel="noreferrer" href={repo + '#readme'}>
            README
            <ArrowUpRight />
          </a>
          <a href="./architecture.html" target="_blank" rel="noreferrer" className="secondary">
            <Network />
            設計図
            <ArrowUpRight />
          </a>
        </div>
      </header>
      {page === 'builder' ? (
        <Builder d={d} a={actions} />
      ) : (
        <main className="scroll" key={page}>
          {page === 'library' ? (
            <Atlas d={d} a={actions} />
          ) : page === 'compare' ? (
            <Decisions d={d} a={actions} />
          ) : (
            <Console d={d} a={actions} />
          )}
        </main>
      )}
      {modal === 'about' && <Help close={close} />}
      {modal === 'packet' && <Packet d={d} a={actions} />}
      {modal === 'review' && <Review d={d} a={actions} />}
      {modal === 'history' && <History d={d} a={actions} />}
      {modal === 'examples' && <Briefs d={d} a={actions} />}
      {!!d.notice && !modal && (
        <div role="status" className="toast">
          {d.notice}
        </div>
      )}
      {d.phase === 'waiting' && !modal && (
        <div role="status" className="toast">
          Astra の応答待ち <button onClick={d.cancel}>キャンセル</button>
        </div>
      )}
    </div>
  )
}
