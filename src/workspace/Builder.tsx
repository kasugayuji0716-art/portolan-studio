import { useEffect, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Expand,
  History,
  Layers,
  LoaderCircle,
  Minimize2,
  Monitor,
  PanelLeft,
  Plus,
  ScanLine,
  Smartphone,
  Sparkles,
  SquarePen,
  X,
} from 'lucide-react'
import type { Actions } from '../App'
import type { Director } from './useDirector'
import { cases, followUp } from '../director/replay'
import { devices, labels, passed, widths, type Device } from '../core/workflow'
import { Canvas } from './common'

const isNarrow = () => matchMedia('(max-width:820px)').matches
export function Builder({ d, a }: { d: Director; a: Actions }) {
  const [view, setView] = useState<Device>(() => (isNarrow() ? 'mobile' : 'desktop'))
  const [small, narrow] = useState(isNarrow)
  useEffect(() => {
    const check = () => narrow(isNarrow())
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])
  const { job } = d
  const { directive, parts } = job?.result ?? {}
  const example = cases.find((c) => job?.scenario === c.id)
  const next = job && example ? followUp(job.request) : undefined
  const locked = small && a.panel
  const choose = async () => {
    if (!d.match) {
      if (d.prepare()) a.show('packet')
      return
    }
    a.drawer(false)
    await d.generate()
  }
  const review = () => {
    if (d.pending || d.error) {
      a.drawer(true)
      document.querySelector<HTMLTextAreaElement>('#request')?.focus()
      return
    }
    if (!job) return
    if (passed(job)) a.show('review')
    else a.go('console')
  }
  useEffect(() => {
    if (locked) document.querySelector<HTMLButtonElement>('.close-panel')?.focus({ preventScroll: true })
  }, [locked])
  return (
    <main className={'workspace' + (locked ? ' open' : '')}>
      {locked && <div className="curtain" onClick={() => a.drawer(false)} />}
      <aside id="inspector">
        <div className="request">
          <div className="heading">
            <h2>
              <span className="orbit">
                <Sparkles />
              </span>
              Astra 6.3
            </h2>
            <div className="group">
              <button className="tag quiet" onClick={() => a.show('about')}>
                {d.match ? '記録デモ' : d.pending ? '新規依頼' : job ? labels[job.origin] : '新規依頼'}
              </button>
              <button
                className="icon mobile close-panel"
                aria-label="パネルを閉じる"
                onClick={() => a.drawer(false)}
              >
                <X />
              </button>
            </div>
          </div>
          <p className="scope">構成・文章・実写を選び、不足する部品も設計します。</p>
          <div className="heading field-label">
            <label htmlFor="request">{d.extend ? '追加の依頼' : '制作依頼'}</label>
            <button className="link" disabled={d.busy} onClick={() => a.show('examples')}>
              依頼例を選ぶ
              <ChevronDown />
            </button>
          </div>
          <textarea
            id="request"
            value={d.brief}
            placeholder={
              d.extend
                ? '例　プランごとの違いを写真で比べたい'
                : 'どんな人に、何を伝え、どう行動してほしいですか？'
            }
            onChange={(e) => d.change(e.target.value)}
            disabled={d.busy}
            maxLength={1100}
          />
          {d.source && (
            <button
              className="reference-tag"
              title="参考元を外す"
              onClick={() => d.selectReference(undefined)}
            >
              <span>
                参考 ・ {d.source.site} / {d.source.name}
              </span>
              <X />
            </button>
          )}
          {d.pending && !d.source && (
            <button className="link attach" disabled={d.busy} onClick={() => a.go('library')}>
              <Plus />
              参考元を添える
            </button>
          )}
          <div className="brief-controls">
            <button className="primary" disabled={d.busy || d.brief.trim().length < 5} onClick={choose}>
              {d.busy ? <LoaderCircle className="spin" /> : <Sparkles />}
              {d.phase === 'waiting'
                ? '応答待ち'
                : d.phase === 'measuring'
                  ? '2画面を検証中'
                  : d.phase === 'layout'
                    ? 'ページを作成中'
                    : d.match
                      ? '設計を再生'
                      : 'Astra に依頼'}
            </button>
            {job && (
              <button
                className="secondary"
                aria-label="新しい依頼を書く"
                title="新しい依頼を書く"
                disabled={d.busy}
                onClick={() => {
                  d.selectReference(undefined)
                  d.updateIntent(false)
                  d.change('')
                  document.querySelector<HTMLTextAreaElement>('#request')?.focus()
                }}
              >
                <SquarePen />
              </button>
            )}
          </div>
          <p className="caption">
            {d.match
              ? '公開デモは設計記録を再生 ・ 料金は変更可能'
              : d.connection === 'codex'
                ? 'Codex を使って新しい設計を依頼できます'
                : d.connection === 'file'
                  ? 'この端末のファイル経由で連携'
                  : '新規依頼は回答ファイルで連携 ・ 自動送信なし'}
          </p>
          {(d.pending || d.error) && job ? (
            <div className="heading mini-actions">
              <button className="link" onClick={d.reset} disabled={d.busy}>
                現在の依頼に戻す
              </button>
              <label>
                <input
                  type="checkbox"
                  disabled={d.busy}
                  checked={d.extend}
                  onChange={(e) => d.updateIntent(e.target.checked)}
                />{' '}
                現在の案を引き継ぐ
              </label>
            </div>
          ) : null}
          {d.error && (
            <p className="error" role="alert">
              {d.error}
            </p>
          )}
          {!d.pending && job && (
            <div className="suggestions">
              {next && example && (
                <button
                  className="pill"
                  disabled={d.busy}
                  onClick={() => {
                    a.drawer(false)
                    void d.generate(next, true)
                  }}
                >
                  <Plus />
                  {example.followText}
                  <ArrowRight />
                </button>
              )}
              <button
                className="link"
                disabled={d.busy}
                onClick={() => {
                  d.updateIntent(true)
                  d.change('')
                  document.querySelector<HTMLTextAreaElement>('#request')?.focus()
                }}
              >
                <SquarePen />
                追加の依頼を書く
              </button>
            </div>
          )}
        </div>
        {directive && job && parts && (
          <section className="intent">
            <div className="heading">
              <h2>
                <Layers />
                設計の判断
              </h2>
              <button className="link" onClick={() => a.go('compare')}>
                詳しく
                <ArrowUpRight />
              </button>
            </div>
            <p>{directive.objective}</p>
            {(d.lastStored.length > 0 || job.result.usedStock.length > 0) && (
              <button className="recorded-part" onClick={() => a.go('library')}>
                <Boxes />
                {d.lastStored.length
                  ? d.lastStored.length + ' 部品を検証してストック'
                  : job.result.usedStock.length + ' 部品をストックから再利用'}
                <ChevronRight />
              </button>
            )}
            <ol>
              {parts.map((part, i) => {
                const basis = job.result.references.find((r) => r.id === part.basis)
                const fresh = job.result.created.some((r) => r.id === part.id)
                return (
                  <li key={i}>
                    <button
                      className="plan-row"
                      onClick={() => {
                        d.point(
                          part.role === 'hero' ? 'hero' : part.role === 'end' ? 'cta' : 'part-' + i,
                        )
                        a.drawer(false)
                      }}
                    >
                      <span className="number">{String(i + 1).padStart(2, '0')}</span>
                      <b>{part.name}</b>
                      <span className={'part-status' + (fresh ? ' fresh' : '')}>
                        {fresh
                          ? basis
                            ? '再構成'
                            : '新規'
                          : job.result.usedStock.includes(part.id)
                            ? '再利用'
                            : (basis?.site ?? '標準')}
                      </span>
                      <ChevronRight />
                    </button>
                  </li>
                )
              })}
            </ol>
            <button className="link" onClick={() => a.go('library')}>
              <Boxes />
              部品台帳 v{d.lib.version}
              <ChevronRight />
            </button>
          </section>
        )}
        {d.warning && <p className="warning">{d.warning}</p>}
      </aside>
      <div className="workbench" inert={locked}>
        <div className="toolbar">
          <div className="identity">
            <div>
              <b>{directive?.project ?? 'Portolan Studio'}</b>
              {job && <small>v{job.revision}</small>}
            </div>
            <span>{job && 'Astra 6.3 · ' + labels[job.origin]}</span>
          </div>
          <div role="group" aria-label="画面幅" className="device-switch">
            {devices.map((v) => {
              const Icon = v === 'desktop' ? Monitor : Smartphone
              const title = v === 'desktop' ? 'PC' : 'スマホ'
              return (
                <button
                  key={v}
                  aria-label={title}
                  title={title + ' ' + widths[v] + ' px'}
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                >
                  <Icon />
                  <span>{title}</span>
                </button>
              )
            })}
          </div>
          <div className="group">
            <button
              className="icon"
              disabled={!d.history.length || d.blocked}
              title="版履歴"
              aria-label="版履歴"
              onClick={() => a.show('history')}
            >
              <History />
            </button>
            <button
              className="icon"
              title={a.expanded ? '通常表示' : '拡大表示'}
              aria-label={a.expanded ? '通常表示' : '拡大表示'}
              onClick={() => a.expand(!a.expanded)}
            >
              {a.expanded ? <Minimize2 /> : <Expand />}
            </button>
          </div>
        </div>
        <div className={'surface ' + view}>
          {job ? (
            <Canvas width={widths[view]} html={job.html} revision={job.revision} target={d.target} />
          ) : (
            <div className="welcome">
              {d.error ? (
                <>
                  <p>{d.error}</p>
                  <button className="secondary" onClick={() => d.generate(cases[0])}>
                    読み込みを再試行
                  </button>
                </>
              ) : (
                <>
                  <LoaderCircle className="spin" />
                  実写と構成を照合中…
                </>
              )}
            </div>
          )}
          {job && d.pending && <span className="draft">現在の版を表示中 ・ 依頼は未反映</span>}
        </div>
        <div className="bottom">
          <button
            className="secondary mobile"
            aria-expanded={locked}
            aria-controls="inspector"
            onClick={() => a.drawer(true)}
          >
            <PanelLeft />
            依頼・生成
          </button>
          <button className="checks" aria-label="実行状況を開く" onClick={() => a.go('console')}>
            <ScanLine className="desktop" />
            {devices.map((v) => {
              const report = job?.reports[v]
              return (
                <span className={report?.issues.length ? 'error' : report ? 'success' : ''} key={v}>
                  {report ? (
                    report.issues.length ? (
                      <CircleAlert />
                    ) : (
                      <CheckCircle2 />
                    )
                  ) : (
                    <LoaderCircle className="spin" />
                  )}
                  <span>
                    {v === 'desktop' ? 'PC' : 'スマホ'} <em>{widths[v]} px</em>
                  </span>
                </span>
              )
            })}
            <ChevronRight className="desktop" />
          </button>
          <button className="primary" disabled={d.busy || !job} onClick={review}>
            {d.busy
              ? '処理中'
              : d.pending || d.error
                ? '依頼を確認'
                : !job || !passed(job)
                  ? '検証結果へ'
                  : job.approved
                    ? '書き出す'
                    : '承認・書き出し'}
            <ArrowRight />
          </button>
        </div>
      </div>
    </main>
  )
}
