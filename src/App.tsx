import { useEffect, useState, useSyncExternalStore } from 'react'
import {
  Activity,
  ArrowUpRight,
  Bot,
  Box,
  ChevronRight,
  CircleHelp,
  Download,
  Maximize2,
  Minimize2,
  Network,
  PanelsTopLeft,
  Pencil,
  SlidersHorizontal,
} from 'lucide-react'
import { devices, passed, widths, type Device } from './core/workflow'
import { useStudio } from './ui/useStudio'
import { About, Canvas, Dialog } from './ui/parts'
import { Inspector } from './ui/Inspector'
import { HistoryButton, VersionPicker } from './ui/History'
import { Compare } from './ui/Compare'
import { Library } from './ui/Library'
import { ConsolePage, CtaIcon, Review, ScreenIcon, deviceTitle, nextText } from './ui/Review'
import './ui/app.css'

const narrowScreen = window.matchMedia('(max-width:800px)')
function watchWidth(callback: () => void) {
  narrowScreen.addEventListener('change', callback)
  return () => narrowScreen.removeEventListener('change', callback)
}
const sources = { demo: 'デモ', recorded: '保存済み AI', apple: 'Mac 内 AI', ollama: 'Ollama' }

const pages = [
  { key: 'builder', title: 'ビルダー', Icon: PanelsTopLeft },
  { key: 'compare', title: 'AI生成例', Icon: Bot },
  { key: 'library', title: 'ライブラリ', Icon: Box },
  { key: 'console', title: 'コンソール', Icon: Activity },
] as const
type Page = (typeof pages)[number]['key']
function current() {
  return pages.find((p) => location.hash === '#' + p.key)?.key ?? 'builder'
}
export default function App() {
  const s = useStudio()
  const { job } = s
  const [page, setPage] = useState<Page>(current)
  const narrow = useSyncExternalStore(watchWidth, () => narrowScreen.matches)
  const [device, view] = useState<Device>(narrow ? 'mobile' : 'desktop')
  const drawerOpen = page === 'builder' && s.drawer && narrow
  useEffect(() => {
    if (!drawerOpen) return
    document.querySelector<HTMLButtonElement>('#inspector .close')?.focus({ preventScroll: true })
    return () =>
      document
        .querySelector<HTMLButtonElement>('[aria-controls="inspector"]')
        ?.focus({ preventScroll: true })
  }, [drawerOpen])
  const [focus, expand] = useState(false)
  const [dialog, show] = useState<'about' | 'review' | 'rename' | 'history' | null>(null)
  const [name, rename] = useState('')
  const close = () => show(null)
  function go(key: Page) {
    close()
    expand(false)
    s.setDrawer(false)
    setPage(key)
    location.hash = key
  }
  useEffect(() => {
    function update() {
      setPage(current())
      expand(false)
      close()
      if (current() !== 'builder') {
        s.setDrawer(false)
      }
    }
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) {
        expand(false)
        s.setDrawer(false)
      }
    }
    window.addEventListener('hashchange', update)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('hashchange', update)
      window.removeEventListener('keydown', key)
    }
  }, [s.setDrawer])
  useEffect(() => {
    const timer = window.setTimeout(() => s.setNotice(''), 2700)
    return () => clearTimeout(timer)
  }, [s.notice, s.setNotice])
  const review = () => {
    if (s.modified) {
      s.setDrawer(true)
      s.setNotice('変更を反映するか、構成に戻ってください')
      return
    }
    s.setEdit(undefined)
    show('review')
  }
  function changePage(key: Page) {
    if (!s.modified) s.setEdit(undefined)
    go(key)
  }
  function builder() {
    go('builder')
    s.setDrawer(true)
  }
  function next() {
    if (s.modified) {
      review()
      return
    }
    if (s.pending) {
      builder()
      return
    }
    if (!passed(job)) s.validate(job.fault ? 'fix' : 'test')
    review()
  }
  const state = s.pending
    ? '未反映'
    : s.downloadable
      ? '承認済み'
      : passed(job)
        ? '検証済み'
        : job.fault
          ? '要修正'
          : '下書き'
  return (
    <div className={'app' + (focus ? ' focus' : '')}>
      <header className="top">
        <button className="brand" onClick={() => changePage('builder')}>
          <img src="./mark.svg" alt="" />
          Portolan <span>Studio</span>
        </button>
        <nav>
          {pages.map(({ key, title, Icon }) => (
            <button
              key={key}
              aria-current={page === key ? 'page' : undefined}
              onClick={() => changePage(key)}
            >
              <Icon />
              {title}
            </button>
          ))}
        </nav>
        <div className="utilities">
          <button className="icon" aria-label="使い方" title="使い方" onClick={() => show('about')}>
            <CircleHelp />
          </button>
          <a className="secondary" href="./architecture.html" target="_blank" rel="noreferrer">
            <Network />
            設計図
            <ArrowUpRight />
          </a>
        </div>
      </header>
      {page === 'builder' ? (
        <main className={'workspace' + (s.drawer ? ' open' : '')}>
          <div className="curtain" onClick={() => s.setDrawer(false)} />
          <Inspector s={s} parts={() => changePage('library')} about={() => show('about')} />
          <div className="workbench" inert={drawerOpen}>
            <div className="toolbar">
              <div className="identity">
                <button
                  disabled={s.locked || !!s.edit}
                  onClick={() => {
                    rename(job.plan.name)
                    show('rename')
                  }}
                  title="サイト名を変更"
                >
                  <span>{job.plan.name}</span>
                  <Pencil />
                </button>
                <span className="tag">{state}</span>
                <small className="origin-text">
                  {sources[job.source]} · v{job.revision}
                </small>
              </div>
              <div className="devices">
                {devices.map((d) => (
                  <button
                    key={d}
                    title={deviceTitle[d] + ' ' + widths[d] + ' px'}
                    aria-label={deviceTitle[d]}
                    aria-pressed={device === d}
                    onClick={() => view(d)}
                  >
                    <ScreenIcon device={d} />
                    <span>{deviceTitle[d]}</span>
                  </button>
                ))}
              </div>
              <div className="tools">
                {s.history.length > 0 && <HistoryButton s={s} compact onClick={() => show('history')} />}
                <button
                  className="icon"
                  aria-label={focus ? '通常表示に戻す' : 'プレビューを拡大'}
                  title={focus ? '通常表示に戻す' : 'プレビューを拡大'}
                  onClick={() => expand(!focus)}
                >
                  {focus ? <Minimize2 /> : <Maximize2 />}
                </button>
                <button className="secondary" aria-label="書き出し" onClick={review}>
                  <Download />
                  <span>書き出し</span>
                </button>
              </div>
            </div>
            <div className={'surface ' + device}>
              <Canvas
                html={s.preview}
                width={widths[device]}
                revision={job.revision}
                target={s.target}
              />
              {s.modified && (
                <span className="draft-note">
                  {s.editedPlan ? '編集中 ・ 未反映' : '入力を確認してください'}
                </span>
              )}
            </div>
            <div className="workflow">
              <button
                className="secondary mobile"
                aria-controls="inspector"
                aria-expanded={drawerOpen}
                onClick={() => s.setDrawer(true)}
              >
                <SlidersHorizontal />
                依頼・編集
              </button>
              <button
                className="status"
                title="実行コンソールを開く"
                onClick={() => changePage('console')}
              >
                <Activity className="accent" />
                <b>検証状況</b>
                {devices.map((d) => (
                  <span
                    key={d}
                    className={
                      s.status[d] === '完了' ? 'accent' : s.status[d] === '要修正' ? 'error' : ''
                    }
                  >
                    <i />
                    {deviceTitle[d]}{' '}
                    {s.status[d] === '実行可' ? '未検証' : s.status[d] === '完了' ? '合格' : s.status[d]}
                  </span>
                ))}
                <ChevronRight />
              </button>
              <button className="primary" disabled={s.busy} onClick={next}>
                <CtaIcon s={s} />
                {nextText(s)}
              </button>
            </div>
          </div>
        </main>
      ) : (
        <main className="scroll" key={page}>
          {page === 'compare' ? (
            <Compare
              s={s}
              builder={() => {
                go('builder')
                if (s.pending) s.setDrawer(true)
              }}
            />
          ) : page === 'library' ? (
            <Library s={s} builder={builder} />
          ) : (
            <ConsolePage s={s} review={review} builder={builder} history={() => show('history')} />
          )}
        </main>
      )}
      {dialog === 'history' && <VersionPicker s={s} close={close} applied={() => go('builder')} />}
      {dialog === 'about' && (
        <Dialog title="Portolan Studio の使い方" close={close}>
          <About />
        </Dialog>
      )}
      {dialog === 'review' && (
        <Dialog title="検証・承認・書き出し" close={close}>
          <Review s={s} returnToBuilder={builder} />
        </Dialog>
      )}
      {dialog === 'rename' && (
        <Dialog title="サイト名を変更" close={close}>
          <form
            className="editform"
            onSubmit={(e) => {
              e.preventDefault()
              if (name.trim()) {
                s.update({ ...job.plan, name: name.trim() }, 'サイト名を更新しました')
                close()
              }
            }}
          >
            <label>
              サイト名
              <input value={name} maxLength={36} onChange={(e) => rename(e.target.value)} autoFocus />
            </label>
            <button className="primary" disabled={!name.trim()}>
              変更を反映
            </button>
          </form>
        </Dialog>
      )}
      {s.notice && !dialog && (
        <div className="toast" role="status">
          {s.notice}
        </div>
      )}
    </div>
  )
}
