import { useState, useRef, useEffect, useId, type ReactNode } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ArrowUp,
  Plus,
  Check,
  CalendarDays,
  Footprints,
  X,
  Clock3,
  ChevronDown,
  Download,
  MapPin,
  RefreshCw,
  Bookmark,
  ArrowDownRight,
} from 'lucide-react'
import { EventProvider, useEvent, type View } from './context'
import {
  alternative,
  canAdd,
  clock,
  fee,
  itinerary,
  totals,
  travel,
  type Venue,
  type Visit,
  type Day,
} from './plan'

function Mark() {
  return (
    <span className="oy-mark" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  )
}

export function YardHeader() {
  const { site, selected, setSheet, guide, base } = useEvent()
  return (
    <header className="oy-header">
      <a className="oy-brand" href={guide ? base : '#start'}>
        <Mark />
        <span>{site.name}</span>
      </a>
      <nav aria-label="会場案内">
        <a href={guide ? base + '#program' : '#program'}>工房と時間</a>
        <a href={guide ? '#intro' : '#courses'}>初めての方へ</a>
        <a href="#info">開催概要</a>
      </nav>
      <button className="oy-bookmark" onClick={() => setSheet(true)} aria-haspopup="dialog">
        <Bookmark size={18} />
        <span>見学プラン</span>
        <b>{selected.length}</b>
      </button>
    </header>
  )
}

export function Poster() {
  const { site, ops, ordered, copy, image, filter } = useEvent()
  const [index, select] = useState(0)
  const venue = ordered[index]
  const word = copy(venue.id)
  const [month, first] = ops.dates[0].split('-').slice(1)
  const [endMonth, second] = ops.dates[1].split('-').slice(1)
  const weekday = (date: string) =>
    ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][new Date(date + 'T12:00:00Z').getUTCDay()]
  return (
    <section className="oy-poster" aria-label={site.headline}>
      <div className="oy-sheet">
        <div className="oy-overline">
          <span>MINATOMI, JAPAN</span>
          <span>{ops.dates[0].slice(0, 4)}</span>
        </div>
        <h1>
          {site.brand.split(' ').map((t) => (
            <span key={t}>{t}</span>
          ))}
        </h1>
        <p>{site.headline}</p>
        <div className="oy-dates">
          <time dateTime={ops.dates[0]}>
            {month}.{first}
            <small>{weekday(ops.dates[0])}</small>
          </time>
          <i aria-hidden="true" />
          <time dateTime={ops.dates[1]}>
            {endMonth}.{second}
            <small>{weekday(ops.dates[1])}</small>
          </time>
        </div>
      </div>
      <div className="oy-lead">
        <img {...image(index === 0 ? site.cover : venue.id)} key={venue.id} fetchPriority="high" />
        <div className="oy-number">
          <span>{venue.no}</span> / {String(ordered.length).padStart(2, '0')}
        </div>
        <div className="oy-lead-tools">
          <a href={'#venue-' + venue.id} onClick={() => filter('すべて')} aria-live="polite">
            <span>
              <small>
                {word.latin}　/　{venue.craft}
              </small>
              {venue.name}
            </span>
            <ArrowDownRight />
          </a>
          <div className="oy-swipe">
            <button
              aria-label="前の工房写真"
              onClick={() => select((index - 1 + ordered.length) % ordered.length)}
            >
              <ArrowLeft />
            </button>
            <button aria-label="次の工房写真" onClick={() => select((index + 1) % ordered.length)}>
              <ArrowRight />
            </button>
          </div>
        </div>
      </div>
      <div className="oy-ribbon">
        <span>
          <MapPin />
          {ops.place}
        </span>
        <span>
          <Clock3 />
          {ops.opens} – {ops.closes}
        </span>
        <span>{ops.entrance}</span>
        <a href="#program">
          見学する工房を選ぶ
          <ArrowDown />
        </a>
      </div>
    </section>
  )
}

function Advice({ visit }: { visit: Visit }) {
  const { ops, all, selected, choose, replace, setProblem } = useEvent()
  const message = useRef<HTMLDivElement>(null)
  useEffect(() => {
    message.current?.scrollIntoView({ block: 'nearest' })
  }, [visit.id])
  const issue = canAdd(selected, visit, ops)
  if (!issue || issue.type === 'duplicate') return null
  const other = issue.other
  const conflicts = issue.type === 'same-venue'
  const next = alternative(selected, visit, all, ops)
  const blocked = conflicts
    ? canAdd(
        selected.filter((item) => item.id !== other?.id),
        visit,
        ops,
      )
    : null
  const prior = other && other.start <= visit.start
  const time = other ? travel(other, visit, ops) : null
  return (
    <div ref={message} className="oy-advice" role="status">
      <button className="oy-advice-close" aria-label="案内を閉じる" onClick={() => setProblem(null)}>
        <X size={17} />
      </button>
      <strong>
        {clock(visit.start)}　{issue.label}
      </strong>
      {issue.type === 'walk' && other && (
        <p>
          {prior
            ? other.venue.craft +
              'の終了は' +
              clock(other.end) +
              '。ここまで徒歩' +
              time +
              '分で、到着は' +
              clock(other.end + Number(time)) +
              'です。'
            : other.venue.craft +
              'は' +
              clock(other.start) +
              '開始。ここから徒歩' +
              time +
              '分で、到着は' +
              clock(visit.end + Number(time)) +
              'です。'}
        </p>
      )}
      {issue.type === 'overlap' && other && (
        <p>
          {other.venue.name}（{clock(other.start)}〜{clock(other.end)}）と時間が重なります。
        </p>
      )}
      {conflicts && (
        <p>{blocked ? 'この回はほかの予定に重なります。' : '同じ工房は1日に1回選べます。'}</p>
      )}
      {conflicts && !blocked && (
        <button className="oy-text" onClick={() => replace(visit)}>
          {clock(visit.start)}の回に変更
          <RefreshCw size={15} />
        </button>
      )}
      {next && (
        <button className="oy-text" onClick={() => choose(next)}>
          {clock(next.start)}の回を追加
          <Plus size={16} />
        </button>
      )}
      {!next && !conflicts && <p>この日に追加できる別の回はありません。</p>}
    </div>
  )
}

export function VisitCard({ venue }: { venue: Venue }) {
  const { selected, all, day, ops, choose, openDetail, copy, image, problem } = useEvent()
  const visits = all.filter((v) => v.venue.id === venue.id && v.day === day)
  const words = copy(venue.id)
  const active = selected.find((v) => v.venue.id === venue.id && v.day === day)
  return (
    <article className="oy-card" data-picked={!!active} id={'venue-' + venue.id}>
      <button
        aria-label={venue.name + 'の見どころ'}
        className="oy-still"
        onClick={() => openDetail(venue)}
        aria-haspopup="dialog"
      >
        <img {...image(venue.id)} loading="lazy" />
        <span className="oy-bug">
          {venue.no} <i /> {words.latin}
        </span>
        <span className="oy-plus">
          <ArrowUpRight size={22} />
        </span>
      </button>
      <div className="oy-card-head">
        <p>{venue.name}</p>
        <span>{venue.kind}</span>
      </div>
      <h3>{words.title}</h3>
      <p className="oy-lead-copy">{words.lead}</p>
      <div className="oy-card-info">
        <span>
          {venue.minutes}分　/　{fee(venue.price)}
        </span>
        <span>{venue.address}</span>
      </div>
      <div className="oy-hours">
        {visits.map((v) => {
          const issue = canAdd(selected, v, ops)
          const chosen = issue?.type === 'duplicate'
          const blocked = !!issue && !chosen && issue.type !== 'same-venue'
          const label = chosen
            ? '選択中'
            : issue?.type === 'same-venue'
              ? '入替'
              : issue?.type === 'walk'
                ? issue.minutes + '分不足'
                : issue?.type === 'overlap'
                  ? '重複'
                  : (issue?.label ?? '追加')
          return (
            <button
              className="oy-slot"
              data-kind={chosen ? 'yes' : blocked ? 'busy' : 'add'}
              key={v.id}
              type="button"
              onClick={() => choose(v)}
              aria-label={venue.craft + ' ' + clock(v.start) + ' ' + label}
              aria-pressed={chosen}
            >
              <time>{clock(v.start)}</time>
              <span>
                {chosen ? <Check size={13} /> : !issue ? <Plus size={13} /> : null}
                {label}
              </span>
            </button>
          )
        })}
      </div>
      {problem?.venue.id === venue.id && <Advice visit={problem} />}
    </article>
  )
}

export function Schedule() {
  const { ordered, filter, kind, changeDay, day, days, selected, setSheet } = useEvent()
  const show = ordered.filter((v) => kind === 'すべて' || v.kind === kind)
  return (
    <section className="oy-section oy-program" id="program">
      <div className="oy-title">
        <h2>工房と時間</h2>
        <span>PROGRAM</span>
        <a className="oy-text oy-course-link" href="./guide/">
          午前の2軒コース
          <ArrowUpRight size={16} />
        </a>
      </div>
      <p className="oy-explain">
        日時を選んで、見学プランを作れます。移動に間に合わない回は、時刻を押すと理由と別の候補が分かります。
      </p>
      <div className="oy-tabs">
        <div role="group" aria-label="見学する日">
          {days.map((label, i) => (
            <button key={label} aria-pressed={day === i} onClick={() => changeDay(i as Day)}>
              {label}
            </button>
          ))}
        </div>
        <div role="group" aria-label="プログラムの種類">
          {['すべて', '見学', '体験'].map((tag) => (
            <button key={tag} aria-pressed={kind === tag} onClick={() => filter(tag)}>
              {tag}
              <small>
                {tag === 'すべて' ? ordered.length : ordered.filter((v) => v.kind === tag).length}
              </small>
            </button>
          ))}
        </div>
      </div>
      <div className="oy-grid">
        {show.map((venue) => (
          <VisitCard venue={venue} key={venue.id} />
        ))}
      </div>
      {selected.length > 0 && (
        <button className="oy-dark oy-plan-link" onClick={() => setSheet(true)}>
          見学プランを確認　{selected.length}件<ArrowRight />
        </button>
      )}
    </section>
  )
}

function Panel({ close, children, label }: { close: () => void; children: ReactNode; label: string }) {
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
          <button onClick={close} aria-label="閉じる">
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function VisitDetails() {
  const { detail, openDetail, copy, image } = useEvent()
  if (!detail) return null
  const word = copy(detail.id)
  return (
    <Panel label={detail.name} close={() => openDetail(null)}>
      <img className="oy-detail-image" {...image(detail.id + '-detail')} />
      <div className="oy-detail-copy">
        <span>
          {detail.craft}　/　{detail.address}
        </span>
        <h3>{word.focus}</h3>
        <p>{word.detail}</p>
        <div>
          {detail.kind}　{detail.minutes}分　{fee(detail.price)}
        </div>
        <button className="oy-dark" onClick={() => openDetail(null)}>
          見学時間に戻る
          <ArrowLeft size={19} />
        </button>
      </div>
    </Panel>
  )
}

function DownloadPlan() {
  const { selected, ops } = useEvent()
  function save() {
    const text = itinerary(selected, ops)
    const url = URL.createObjectURL(new Blob(['\ufeff', text], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'open-yard-plan.txt'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 10000)
  }
  return (
    <button onClick={save} className="oy-dark">
      予定表を保存（TXT）
      <Download size={18} />
    </button>
  )
}
export function PlanSheet() {
  const { ops, sheet, setSheet, selected, choose, days, guide, base, local, signal } = useEvent()
  if (!sheet) return null
  const sum = totals(selected, ops)
  return (
    <Panel label="見学プラン" close={() => setSheet(false)}>
      <div className="oy-itinerary">
        {selected.length === 0 ? (
          <div className="oy-empty">
            <CalendarDays size={45} />
            <h3>最初の工房を選びましょう。</h3>
            <p>工房一覧で時刻を押すと、ここに見学順と徒歩時間が表示されます。</p>
          </div>
        ) : (
          <>
            <div className="oy-subtotal">
              <span>{selected.length}件</span>
              <span>徒歩 {sum.walking}分</span>
              <span>1名分 {fee(sum.cost)}</span>
            </div>
            {days.map((d, i) => {
              const list = selected.filter((v) => v.day === i)
              if (!list.length) return null
              return (
                <section key={d}>
                  <h3>{d}</h3>
                  {list.map((v, k) => {
                    const prev = list[k - 1],
                      walk = prev ? travel(prev, v, ops) : null
                    return (
                      <div key={v.id}>
                        {prev && walk !== null && (
                          <p className="oy-transfer">
                            <Footprints size={16} />
                            徒歩 {walk}分　到着後の余裕 {v.start - prev.end - walk}分
                          </p>
                        )}
                        <div className="oy-stop">
                          <div>
                            <span>
                              {clock(v.start)} – {clock(v.end)}
                            </span>
                            <h4>{v.venue.name}</h4>
                            <p>
                              {v.venue.address}　/　{fee(v.venue.price)}
                            </p>
                          </div>
                          <button onClick={() => choose(v)} aria-label={d + v.venue.name + 'を外す'}>
                            <X size={18} />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </section>
              )
            })}
            <div aria-live="polite" className="oy-sr">
              {signal}
            </div>
            <DownloadPlan />
            <p className="oy-storage">
              {local
                ? 'このブラウザに選択した回を保存します。'
                : '端末の保存が使えないため、画面を閉じる前に予定表を保存してください。'}
              実際の予約は行われません。
            </p>
          </>
        )}
        <a className="oy-text" href={(guide ? base : '') + '#program'} onClick={() => setSheet(false)}>
          工房と時間を見る
          <ArrowRight size={17} />
        </a>
      </div>
    </Panel>
  )
}

export function FieldGuide() {
  const { ops, days } = useEvent()
  const items = [
    [
      '来場には予約が必要ですか？',
      'これは架空のイベントです。各回の状態や料金は見本で、予約や決済は行いません。',
    ],
    [
      '見学と体験はどう違いますか？',
      '見学では職人の作業をそばで見られます。体験は、作ったものを持ち帰る材料費を含むプログラムです。',
    ],
    [
      '徒歩時間はどのように決まりますか？',
      '各工房の入口から次の工房の入口まで、架空の運営表にある徒歩時間を使っています。混雑や休憩は含まれません。',
    ],
    [
      'プランを持ち歩くには？',
      '見学プランから予定表を保存してください。スマホのファイルアプリなどで通信せずに読めます。',
    ],
  ]
  return (
    <section id="info" className="oy-section oy-info">
      <div>
        <div className="oy-title">
          <h2>開催概要</h2>
          <span>INFO</span>
        </div>
        <dl>
          {[
            ['開催日', ops.dates[0].slice(0, 4) + '年' + days.join('・')],
            ['時間', ops.opens + ' 〜 ' + ops.closes],
            ['会場', ops.place],
            ['アクセス', ops.access],
            ['費用', ops.entrance],
          ].map(([key, value]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div>
        {items.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <ChevronDown size={18} />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
export function FirstVisit() {
  const { image } = useEvent()
  return (
    <section className="oy-first" id="courses">
      <img {...image('glass-detail')} loading="lazy" />
      <div>
        <span>FIELD GUIDE　/　初めての方へ</span>
        <h2>
          午前に巡る、
          <br />
          二つの工房。
        </h2>
        <p>土曜は金工からガラスへ。運河を渡る12分の道のりも含めて、午前中に二つの仕事場を見られます。</p>
        <a className="oy-dark" href="./guide/">
          巡り方を見る
          <ArrowUpRight size={19} />
        </a>
      </div>
    </section>
  )
}
export function YardFooter() {
  const { signal, sheet, site } = useEvent()
  return (
    <>
      <footer className="oy-footer">
        <div>
          <Mark />
          {site.brand} <span>架空のイベントです。開催・予約受付はありません。</span>
        </div>
        <a href="#start">
          ページの先頭へ
          <ArrowUp size={16} />
        </a>
      </footer>
      <div className={'oy-signal' + (signal && !sheet ? ' visible' : '')} role="status">
        {signal && (
          <>
            <Check size={17} />
            {signal}
          </>
        )}
      </div>
    </>
  )
}
export function Site(props: View) {
  return (
    <EventProvider {...props}>
      <div id="start" className="oy">
        <YardHeader />
        <main>
          <Poster />
          <Schedule />
          <FirstVisit />
          <FieldGuide />
        </main>
        <YardFooter />
        <PlanSheet />
        <VisitDetails />
      </div>
    </EventProvider>
  )
}
