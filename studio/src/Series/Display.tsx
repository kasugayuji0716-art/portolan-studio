'use client'
import { useEffect, useState, type ReactNode } from 'react'
import { Monitor, Smartphone, Expand, ArrowUpRight, ArrowRight, Check } from 'lucide-react'
import { useReady } from '../../Ready'
import { Preview } from '../Preview'
import { Zoom } from '../Zoom'
import { briefs, type Brand } from '../../../works/series/briefs'
import { baseOf, assets, recordOf } from '../../../registry/v5/routes'
import type { Portfolio } from '../../../registry/v5/contract'
import { catalog } from '../../../registry/v5/catalog'
import { home } from '../../paths'

export function Legacy({
  parts,
  jobIds,
  children,
}: {
  parts: { id: string; name: string }[]
  jobIds: string[]
  children: ReactNode
}) {
  const [archive, change] = useState(false)
  useEffect(() => {
    const go = () => change(/^#(preview|studio|library)($|\/)/.test(location.hash))
    go()
    window.addEventListener('hashchange', go)
    return () => window.removeEventListener('hashchange', go)
  }, [])
  return archive ? (
    <>
      <div className="return-gallery">
        <a href={home}>
          全作品に戻る <ArrowRight size={16} />
        </a>
      </div>
      <Preview parts={parts} jobIds={jobIds} />
    </>
  ) : (
    children
  )
}
type Mode = 'A' | 'B'
function Screens({ mobile, change }: { mobile: boolean; change: (m: boolean) => void }) {
  const ready = useReady()
  return (
    <div className="ss-switch" role="group" aria-label="画面サイズ">
      <button disabled={!ready} aria-pressed={!mobile} onClick={() => change(false)}>
        <Monitor size={16} />
        PC
      </button>
      <button disabled={!ready} aria-pressed={mobile} onClick={() => change(true)}>
        <Smartphone size={16} />
        スマホ
      </button>
    </div>
  )
}
function Shot({
  brand,
  mode,
  mobile,
  zoom = false,
}: {
  brand: Brand
  mode: Mode
  mobile: boolean
  zoom?: boolean
}) {
  const img = assets + 'screens/' + brand + '-' + mode + '-' + (mobile ? 390 : 1440) + '.jpg'
  const alt = briefs[brand].name + 'の' + (mobile ? 'スマホ' : 'PC') + '画面、' + mode + '案'
  const ready = useReady()
  const [expand, open] = useState(false)
  const image = <img width={mobile ? 390 : 1440} height={mobile ? 844 : 900} src={img} alt={alt} />
  return (
    <div className={'ss-shot ' + (mobile ? 'ss-phone' : 'ss-desktop')}>
      {zoom ? (
        <button
          className="ss-shot-open"
          disabled={!ready}
          aria-label="案を拡大する"
          onClick={() => open(true)}
        >
          {image}
          <i>
            <Expand size={17} />
          </i>
        </button>
      ) : (
        <a href={baseOf(brand)} target="_blank" rel="noreferrer">
          {image}
        </a>
      )}
      {expand && <Zoom src={img} alt={alt} onClose={() => open(false)} />}
    </div>
  )
}
export type Card = { brand: Brand; adopt: Mode; task: string; count: number }
export function Selection({ cards }: { cards: Card[] }) {
  const [mobile, change] = useState(false)
  return (
    <>
      <div className="ss-intro">
        <div>
          <p className="ss-eyebrow">
            <i />
            Astra 6.3　/　Next.js・TypeScript
          </p>
          <h1>
            <span>ひとつのライブラリから、</span>
            <span>3つのサイトへ。</span>
          </h1>
          <p>
            Astraが構成・写真・文章を決めた架空の3案件です。完成サイトを試して、別案と採用理由も確認できます。
          </p>
        </div>
        <Screens mobile={mobile} change={change} />
      </div>
      <div className="ss-cards">
        {cards.map(({ brand, adopt, task, count }, i) => {
          const brief = briefs[brand]
          return (
            <article className="ss-card" key={brand}>
              <Shot brand={brand} mode={adopt} mobile={mobile} />
              <div className="ss-card-body">
                <div className="ss-card-label">
                  <span>0{i + 1}</span>
                  {brief.sector}
                  <small>{count}ページ</small>
                </div>
                <h2>
                  {brand === 'tohaku' ? (
                    <>
                      土白 <small>TOHAKU</small>
                    </>
                  ) : (
                    brief.name
                  )}
                </h2>
                <p>{task}</p>
                <div className="ss-card-links">
                  <a
                    className="ss-open"
                    href={baseOf(brand)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={brief.name + 'の完成サイトを開く'}
                  >
                    サイトを開く <ArrowUpRight size={17} />
                  </a>
                  <a href={recordOf(brand)} aria-label={brief.name + 'の制作記録'}>
                    制作記録 <ArrowRight size={16} />
                  </a>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </>
  )
}
export function Specimen({
  id,
  width,
  height,
  name,
}: {
  id: string
  width: number
  height: number
  name: string
}) {
  const url = assets + 'specimens/' + id + '.jpg'
  const ready = useReady()
  const [open, set] = useState(false)
  const alt = name + 'の採用例'
  return (
    <div className="ss-example">
      <button
        className="ss-shot-open"
        type="button"
        disabled={!ready}
        aria-label={alt + 'を拡大'}
        onClick={() => set(true)}
      >
        <img width={width} height={height} src={url} alt={alt} loading="lazy" />
        <i>
          <Expand size={16} />
        </i>
      </button>
      {open && <Zoom src={url} alt={alt} onClose={() => set(false)} />}
    </div>
  )
}

type Study = Pick<Portfolio, 'original' | 'alternate' | 'review' | 'comparisons'>
export function Compare({ brand, study }: { brand: Brand; study: Study }) {
  const { original, alternate, review, comparisons } = study
  const [mobile, change] = useState(false)
  const [mode, select] = useState<Mode>(review.adopt)
  const ready = useReady()
  const block = mode === 'A' ? original : alternate
  const m = comparisons.find((t) => t.width === (mobile ? 390 : 1440) && t.label === mode)!
  return (
    <div className="ss-comparison">
      <div className="ss-board">
        <div className="ss-controls">
          <div className="ss-choices" role="group" aria-label="比較する案">
            {(['A', 'B'] as const).map((k) => (
              <button key={k} disabled={!ready} aria-pressed={mode === k} onClick={() => select(k)}>
                {k}案
                {review.adopt === k && (
                  <small>
                    <Check size={13} />
                    採用
                  </small>
                )}
              </button>
            ))}
          </div>
          <Screens mobile={mobile} change={change} />
        </div>
        <Shot brand={brand} mode={mode} mobile={mobile} zoom />
        <div className="ss-caption">
          <span>
            Chrome　{m.width} × {m.height}
          </span>
          <span>
            {brand === 'cuepin'
              ? '初期画面のピン ' + m.visiblePins + ' / 2'
              : '主見出し下端 ' + m.headingBottom + 'px'}
          </span>
        </div>
      </div>
      <aside className="ss-judgment" aria-live="polite">
        <div>
          <p className="ss-eyebrow">
            {mode}案　/　{catalog[block.part].name}
          </p>
          <h2>
            {block.line1}
            {block.line2}
          </h2>
          <p>{block.reason}</p>
        </div>
        <div className="ss-ruling">
          <h3>{review.adopt}案を採用した理由</h3>
          <p>{review.reason}</p>
        </div>
        <div>
          <h3>{mobile ? 'スマホ' : 'PC'}での確認</h3>
          <p>{mobile ? review.mobile : review.desktop}</p>
        </div>
      </aside>
    </div>
  )
}
