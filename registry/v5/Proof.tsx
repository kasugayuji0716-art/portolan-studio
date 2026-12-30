'use client'
import { useRef, useState } from 'react'
import {
  ArrowUpRight,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronRight,
  MessageCircle,
  Plus,
  Minus,
  RotateCcw,
  MousePointerClick,
  LockKeyhole,
  ScanEye,
  FileCheck2,
} from 'lucide-react'
import { ActionButton } from '../v4/actions/ActionButton'
import { DownloadButton } from '../v4/actions/DownloadButton'
import { IconButton } from '../v4/actions/IconButton'
import { ChoiceGroup } from '../v4/select/ChoiceGroup'
import { FactList } from '../v4/info/FactList'
import { useScene, useStored, type Block } from './scene'
import { Mark, Copy, Headline, Photo, Follow } from './Binding'
import { counter } from './routes'
import { empty, issues, estimate, report, review, validState, type Action } from './reviewState'

function PinBoard({
  photo,
  active,
  version,
  set,
  checked = [],
}: {
  photo: string
  active: number
  version: number
  set: (n: number) => void
  checked?: number[]
}) {
  const { ready } = useScene()
  return (
    <div className="pin-board" data-part="PinBoard" data-version={version}>
      <Photo first id={photo} />
      <div className="poster-letter" lang="en">
        <span>Sea</span>
        <span>side.</span>
      </div>
      <span className="poster-agency">
        SHORE TRAVEL<span> / </span>SUMMER
      </span>
      <div className="poster-date">
        <span>{version === 2 ? '07.12 — 07.15' : 'JULY'}</span>
        <span>夏の海辺、4日間の旅。</span>
      </div>
      <fieldset disabled={!ready} aria-label="ポスターの指摘位置">
        {issues.map((i) => (
          <div
            key={i.id}
            className={'pin point-' + i.id + (i.id === active ? ' pin-focus' : '')}
            data-done={checked.includes(i.id)}
          >
            <IconButton
              label={'指摘' + counter(i.id) + ' ' + i.name + (checked.includes(i.id) ? ' 確認済み' : '')}
              onPress={() => set(i.id)}
            >
              {checked.includes(i.id) ? <Check size={19} /> : counter(i.id)}
            </IconButton>
          </div>
        ))}
      </fieldset>
    </div>
  )
}

export function Launch({ block }: { block: Block }) {
  const { link, ready } = useScene()
  const [active, select] = useState(1)
  const pin = issues[active - 1]
  return (
    <div className="launch width">
      <div className="pitch">
        <Mark label={block.english} />
        <Headline primary block={block} />
        <p className="prose">
          {block.copy
            .split(/(青いピン|修正指示|旅行ポスター|見出しと日付|修正版|コメント)/g)
            .map((piece, i) => (i % 2 ? <span key={i}>{piece}</span> : piece))}
        </p>
        <Follow href={link('detail')} kind="solid" label={block.action} />
        <p className="trial-note">
          <Check size={15} />
          登録不要 <Check size={15} />
          架空の素材で体験
        </p>
      </div>
      <div className="product-sample">
        <div className="sample-design">
          <div className="sample-bar">
            <span className="mini-symbol" aria-hidden="true" /> 旅行ポスター{' '}
            <span className="file-version">初稿</span>
            <span className="sample-count">
              <MessageCircle size={15} />2
            </span>
          </div>
          <div className="sample-work">
            <PinBoard photo={block.image} active={active} version={1} set={select} />
            <aside className={'pin-note active-' + active} aria-live="polite">
              <div>
                <span className="pin-id">{counter(pin.id)}</span>
                <b>{pin.name}</b>
                <span className="label-open">未確認</span>
              </div>
              <p>{pin.body}</p>
              <button type="button" disabled={!ready} onClick={() => select(active === 1 ? 2 : 1)}>
                {active === 1 ? '次の指摘' : '最初の指摘'}
                <ChevronRight size={15} />
              </button>
            </aside>
          </div>
          <p className="sample-foot">
            <MousePointerClick size={16} />
            青いピンで指摘を切り替え
          </p>
        </div>
      </div>
    </div>
  )
}
export function Desk({ block }: { block: Block }) {
  const [data, update, persist, ready] = useStored('portolan:cuepin:poster-1:v2', empty, validState)
  const [draft, setDraft] = useState(0)
  const version = draft || (data.checked.length ? 2 : 1)
  const [chosen, select] = useState<number | null>(null)
  const active = chosen ?? issues.find((i) => !data.checked.includes(i.id))?.id ?? 1
  const controls = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLDivElement>(null)
  const reveal = (target: HTMLDivElement | null) => {
    if (!target || !matchMedia('(max-width:740px)').matches) return
    requestAnimationFrame(() => target.scrollIntoView({ block: 'nearest' }))
  }
  const [reset, setReset] = useState(false)
  const [notice, say] = useState('')
  const dispatch = (action: Action) => {
    const next = review(data, action)
    update(next)
    if (action.type === 'mark') {
      const marked = next.checked.includes(action.id)
      if (marked && next.checked.length === 1) select(action.id === 1 ? 2 : 1)
      say(
        counter(action.id) +
          (marked ? ' を確認しました。' : ' の確認を取り消しました。') +
          (next.checked.length === 2 ? '修正版を承認できます。' : ''),
      )
    } else if (action.type === 'approve') say('修正版を承認しました。記録を保存できます。')
    else {
      select(1)
      setDraft(1)
      setReset(false)
      say('最初の状態に戻しました。')
    }
  }
  return (
    <div className="desk width">
      <Copy primary block={block} mark />
      <div className="desk-layout">
        <div className="desk-canvas" ref={canvas}>
          <fieldset className="options" disabled={!ready}>
            <ChoiceGroup
              label="版を切り替える"
              value={version}
              options={[
                { value: 1, label: '初稿' },
                { value: 2, label: '修正版' },
              ]}
              onSelect={(v) => {
                setDraft(v)
                say('')
              }}
            />
          </fieldset>
          <PinBoard
            photo={block.image}
            active={active}
            version={version}
            set={(id) => {
              select(id)
              reveal(controls.current)
            }}
            checked={data.checked}
          />
        </div>
        <div className="desk-sidebar" ref={controls}>
          <h2>
            指摘の確認 <span>{data.checked.length} / 2</span>
          </h2>
          <fieldset disabled={!ready}>
            {issues.map((i) => {
              const done = data.checked.includes(i.id)
              return (
                <div key={i.id} className={'issue' + (i.id === active ? ' open' : '')}>
                  <button
                    type="button"
                    className="issue-label"
                    aria-expanded={i.id === active}
                    onClick={() => select(i.id)}
                  >
                    <span className="pin-id">{counter(i.id)}</span>
                    {i.name}
                    <span className={done ? 'label-done' : 'label-open'}>
                      {done ? '確認済み' : '未確認'}
                    </span>
                  </button>
                  {i.id === active && (
                    <div className="issue-detail">
                      <p>{i.body}</p>
                      {version === 2 && (
                        <p className="fix">
                          <Check size={17} />
                          {i.after}
                        </p>
                      )}
                      {!data.approved &&
                        (version === 1 ? (
                          <button
                            type="button"
                            onClick={() => {
                              setDraft(2)
                              say('修正版を表示中です。')
                              reveal(canvas.current)
                            }}
                          >
                            修正版を見る
                            <ArrowUpRight size={17} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            aria-pressed={done}
                            onClick={() => dispatch({ type: 'mark', id: i.id, version })}
                          >
                            {done ? <RotateCcw size={16} /> : <CheckCircle2 size={17} />}
                            {i.name + (done ? 'の確認を取り消す' : 'の修正を確認')}
                          </button>
                        ))}
                    </div>
                  )}
                </div>
              )
            })}
            <div className="approval">
              {data.approved ? (
                <>
                  <p className="approved">
                    <CheckCheck size={20} />
                    修正版 承認済み
                  </p>
                  <DownloadButton
                    name="cuepin-review-v2"
                    label="承認記録を保存"
                    getText={() => report(data)}
                  />
                </>
              ) : version === 2 && data.checked.length === 2 ? (
                <ActionButton onPress={() => dispatch({ type: 'approve', version })}>
                  修正版を承認する <Check size={18} />
                </ActionButton>
              ) : (
                <button type="button" disabled className="locked">
                  <LockKeyhole size={16} />
                  修正版で2件の確認後に承認
                </button>
              )}
            </div>
            <p role="status" className="review-note">
              {notice}
            </p>
            {!persist && (
              <p className="review-note">保存が制限されています。確認状態はこの画面のみ有効です。</p>
            )}
            {data.checked.length > 0 &&
              (!reset ? (
                <button type="button" className="restart" onClick={() => setReset(true)}>
                  <RotateCcw size={14} />
                  体験をやり直す
                </button>
              ) : (
                <div className="ask-reset">
                  <p>このデモの確認状態をリセットしますか？</p>
                  <button type="button" onClick={() => setReset(false)}>
                    戻る
                  </button>
                  <button type="button" onClick={() => dispatch({ type: 'restart' })}>
                    リセットする
                  </button>
                </div>
              ))}
          </fieldset>
        </div>
      </div>
    </div>
  )
}
export function Method({ block }: { block: Block }) {
  const { design } = useScene()
  return (
    <div className="method width">
      <Copy block={block} />
      <ol>
        {design.steps.map((s, i) => {
          const Icon = [MessageCircle, ScanEye, FileCheck2][i]
          return (
            <li key={s.name}>
              <div>
                <Icon size={24} />
                <span>{counter(i + 1)}</span>
              </div>
              <h3>{s.name}</h3>
              <p>{s.body}</p>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
const yen = (v: number) => v.toLocaleString('ja-JP') + '円'
export function Estimator({ block }: { block: Block }) {
  const [count, set] = useState(5)
  const [period, choose] = useState('month')
  const annual = period === 'year'
  const price = estimate(count, annual)
  const { ready, brief } = useScene()
  const rates = brief.rates!
  return (
    <div className="estimator width">
      <div>
        <Copy block={block} />
        <fieldset disabled={!ready}>
          <div className="member-control">
            <label htmlFor="members">編集者数</label>
            <fieldset disabled={count === 1}>
              <IconButton label="1人減らす" onPress={() => set(count - 1)}>
                <Minus />
              </IconButton>
            </fieldset>
            <span>{count}名</span>
            <fieldset disabled={count === 30}>
              <IconButton label="1人増やす" onPress={() => set(count + 1)}>
                <Plus />
              </IconButton>
            </fieldset>
          </div>
          <input
            type="range"
            min="1"
            max="30"
            id="members"
            value={count}
            onChange={(e) => set(Number(e.target.value))}
          />
          <div className="options">
            <ChoiceGroup
              label="支払い周期"
              options={[
                { label: '月払い', value: 'month' },
                { label: '年払い', value: 'year' },
              ]}
              value={period}
              onSelect={choose}
            />
          </div>
        </fieldset>
      </div>
      <div className="quote" aria-live="polite">
        <span>
          {price.plan}　/　{count}名
        </span>
        <strong>
          {yen(price.amount)}
          <small> / {annual ? '年' : '月'}</small>
        </strong>
        <p>
          {price.extra
            ? '基本料 ' + yen(rates.studio) + ' ＋ ' + price.extra + '名 × ' + yen(rates.seat)
            : '基本料 ' + yen(price.monthly) + ' ／ 月'}
        </p>
        {annual ? (
          <p>
            月額の10か月分。月払いの12か月分より <b>{yen(price.saving)}</b> お得です。
          </p>
        ) : (
          <p>
            年払いなら <b>年間{yen(price.saving)}</b> お得です。
          </p>
        )}
        <small>税込の参考価格です。実際の契約は発生しません。</small>
      </div>
    </div>
  )
}
export function PlanTable({ block }: { block: Block }) {
  const { brief } = useScene()
  const r = brief.rates!
  return (
    <div className="plan-table width">
      <Copy block={block} />
      <div className="plans">
        <div>
          <h3>ソロ</h3>
          <div className="facts">
            <FactList
              items={[
                ['月額', yen(r.solo)],
                ['編集者', '1名'],
                ['ゲスト', '無料'],
              ]}
            />
          </div>
        </div>
        <div>
          <h3>スタジオ</h3>
          <div className="facts">
            <FactList
              items={[
                ['月額', yen(r.studio)],
                ['編集者', '5名まで。追加は1名につき' + yen(r.seat)],
                ['ゲスト', '無料'],
              ]}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
