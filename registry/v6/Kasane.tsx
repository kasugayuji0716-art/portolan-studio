import { useState, useRef, type RefObject } from 'react'
import { ArrowDownRight, ArrowRight, Minus, Plus, Check } from 'lucide-react'
import { Disclosure } from '../v4/feedback/Disclosure'
import { IconButton } from '../v4/actions/IconButton'
import { ActionButton } from '../v4/actions/ActionButton'
import { ChoiceGroup } from '../v4/select/ChoiceGroup'
import { supply } from '../../works/commissions/terms'
import { Attribution, Pager, Photo, Save, type SectionProps } from './Elements'
import { estimate, yen, type Order } from './rules'
import type { Plan } from './contract'

type Selection = { index: number; pick: (value: number) => void }
type QuoteRef = { target: RefObject<HTMLElement | null> }
function Mark() {
  return (
    <a href="#top" aria-label="かさね製陶 先頭へ" className="kasane-mark">
      <svg aria-hidden width="45" viewBox="0 0 48 42" fill="currentColor">
        <path d="M1 1h46c-2 9-10 14-23 14S3 10 1 1Zm0 12q23 16 46 0c-1 9-10 14-23 14S2 22 1 13Zm0 12q23 16 46 0c-2 10-10 15-23 15S3 35 1 25Z" />
      </svg>
      <span>KASANE</span>
      <small>かさね製陶</small>
    </a>
  )
}
function TradeCover({ plan, section, index, pick }: SectionProps & Selection) {
  const item = supply.products[index]
  return (
    <section data-module={section.part} id="top">
      <header className="bound">
        <Mark />
        <nav aria-label="業務用カップ">
          <a href="#range">定番の3型</a>
          <a href="#quote">
            {plan.cta}
            <ArrowDownRight size={17} />
          </a>
        </nav>
      </header>
      <div className="merch">
        <div className="merch-text">
          <div className="trade-code">
            <i />
            喫茶店向け 業務用カップ
          </div>
          <h1>
            {plan.headline.map((line) => (
              <span key={line}>
                {line.split(/(\d+)/).map((s, i) => (i % 2 ? <b key={i}>{s}</b> : s))}
              </span>
            ))}
          </h1>
          <p>
            {plan.lead}
            <br />
            同じ型を、割れた分だけ買い足せます。
          </p>
          <a href="#range" className="cta">
            提供量でカップを選ぶ
            <ArrowDownRight size={19} />
          </a>
        </div>
        <div className="merch-cup">
          <div className="merch-photo">
            <Photo first id={section.photos[index]} />
            <span>{item.id}</span>
          </div>
          <div className="merch-info">
            <p aria-live="polite">
              <b>{item.name}</b> <span>{item.ml} ml</span>
              <i />
              {yen(item.price)} <small>税込</small>
            </p>
            <Pager index={index} count={supply.products.length} onChange={pick} noun="カップ" />
          </div>
        </div>
      </div>
    </section>
  )
}
function CupRange({ section, index, pick, target }: SectionProps & Selection & QuoteRef) {
  const choose = (i: number) => {
    pick(i)
    target.current?.focus({ preventScroll: true })
    target.current?.scrollIntoView({ block: 'start' })
  }
  return (
    <section className="range bound" id="range" data-module={section.part}>
      <div className="trade-code">
        01 <i /> The range
      </div>
      <div className="range-intro">
        <h2>
          いつもの一杯に、
          <br />
          ちょうどいい型を。
        </h2>
        <p>
          いつもの提供量を目安にお選びください。
          <br />
          価格はカップ一客分です。受け皿は含みません。
        </p>
      </div>
      <div className="cup-grid">
        {supply.products.map((item, i) => (
          <article key={item.id} data-selected={index === i}>
            <div className="range-photo">
              <Photo id={section.photos[i]} />
              <span>{item.id}</span>
            </div>
            <div className="cup-desc">
              <p>
                {item.usage} <span>約{item.serving} ml</span>
              </p>
              <h3>
                {item.name}
                <span>
                  {yen(item.price)}
                  <small> 税込</small>
                </span>
              </h3>
              <p>{item.note}</p>
              <p>
                満水 {item.ml} ml　/　{item.size}
              </p>
              <ActionButton onPress={() => choose(i)}>
                <span>
                  {index === i && <Check size={16} />}
                  {item.id} で試算
                </span>
                <ArrowRight size={18} />
              </ActionButton>
            </div>
          </article>
        ))}
      </div>
      <p className="clay-note">一つずつ焼き上げるため、色や寸法にはわずかな個体差があります。</p>
      <div className="supply-notes">
        {supply.questions.map(([question, answer]) => (
          <Disclosure key={question} question={question} answer={answer} />
        ))}
      </div>
    </section>
  )
}
const title = { initial: '初回', repeat: '補充' }
function SupplyQuote({ section, index, pick, target }: SectionProps & Selection & QuoteRef) {
  const [mode, setMode] = useState<Order>('initial')
  const [quantity, setQuantity] = useState({
    initial: supply.initial as number,
    repeat: supply.repeat as number,
  })
  const item = supply.products[index]
  const count = quantity[mode]
  const valid = Number.isInteger(count) && count >= supply[mode] && count <= supply.max
  const update = (amount: number) => setQuantity((old) => ({ ...old, [mode]: amount }))
  const both = (['initial', 'repeat'] as const).map((k) => {
    const n = quantity[k]
    return Number.isInteger(n) && n >= supply[k] && n <= supply.max ? estimate(item.id, k, n) : null
  })
  const active = both[mode === 'initial' ? 0 : 1]
  const other = mode === 'initial' ? 'repeat' : 'initial'
  const memo = both.every(Boolean)
    ? [
        'かさね製陶　仕入れ検討メモ（架空・税込）',
        item.id + ' ' + item.name + '　満水 ' + item.ml + ' ml　単価 ' + yen(item.price),
        ...both.map((q, i) =>
          q
            ? [
                i ? '補充（納入済みの同一型）' : '初回（同一型12客から）',
                q.count +
                  '客　商品計 ' +
                  yen(q.subtotal) +
                  '　送料 ' +
                  yen(q.shipping) +
                  '　合計 ' +
                  yen(q.total) +
                  '　出荷目安 約' +
                  q.weeks +
                  '週間',
              ].join('\n')
            : '',
        ),
        '各取引ごとの概算です。受け皿は含みません。正式な在庫と納期は発注前に確認。発注や送信は行っていません。',
      ].join('\n\n')
    : null
  return (
    <section
      id="quote"
      className="quote"
      data-module={section.part}
      ref={target}
      tabIndex={-1}
      aria-label="仕入れ額の試算"
    >
      <div className="bound">
        <div className="quote-input">
          <div className="trade-code">
            02 <i /> Estimate
          </div>
          <h2>仕入れ額の試算</h2>
          <p>
            初回と補充、それぞれの金額を比べられます。
            <br />
            いずれも一型ずつ、1回60客までの概算です。
          </p>
          <p className="control-label">カップの型</p>
          <ChoiceGroup<number>
            value={index}
            label="カップの型"
            options={supply.products.map((p, i) => ({ label: p.id, value: i }))}
            onSelect={pick}
          />
          <p className="control-label">取引と数量</p>
          <ChoiceGroup<Order>
            value={mode}
            label="取引"
            options={[
              { value: 'initial', label: '初回（12客〜）' },
              { value: 'repeat', label: '補充（1客〜）' },
            ]}
            onSelect={setMode}
          />
          <div className="counter">
            <fieldset disabled={count === supply[mode]}>
              <IconButton
                label="1客減らす"
                onPress={() =>
                  update(Math.min(supply.max, Math.max(supply[mode], Math.floor(count || 0) - 1)))
                }
              >
                <Minus size={20} />
              </IconButton>
            </fieldset>
            <label>
              <input
                aria-label={title[mode] + 'の数量'}
                type="number"
                min={supply[mode]}
                max={supply.max}
                step="1"
                inputMode="numeric"
                aria-invalid={!valid}
                value={Number.isNaN(count) ? '' : count}
                onChange={(event) => update(event.target.valueAsNumber)}
              />
              客
            </label>
            <fieldset disabled={count === supply.max}>
              <IconButton
                label="1客増やす"
                onPress={() =>
                  update(Math.min(supply.max, Math.max(supply[mode], Math.floor(count || 0) + 1)))
                }
              >
                <Plus size={20} />
              </IconButton>
            </fieldset>
          </div>
          {!valid && (
            <p className="invalid" role="alert">
              {title[mode]}は{supply[mode]}〜{supply.max}客の整数で入力してください。
            </p>
          )}
          <p className="hint">
            補充は納入済みの同じ型のみ。送料は1回{yen(supply.freight)}、商品計{yen(supply.freeFrom)}
            以上で無料です。
          </p>
        </div>
        <div className="invoice">
          <div className="invoice-head">
            <Photo id={item.image} />
            <p>
              <b>
                {item.id}　{item.name}
              </b>
              <br />
              満水 {item.ml} ml　/　{yen(item.price)}・税込
            </p>
          </div>
          <div aria-live="polite" aria-atomic="true" className="totals">
            {both.map((q, i) => (
              <div key={i}>
                <small>
                  {i ? '補充' : '初回'}　{q && q.count + '客'}
                </small>
                <strong>{q ? yen(q.total) : '要確認'}</strong>
              </div>
            ))}
          </div>
          <div className="breakdown">
            <h3>
              {title[mode]}の内訳 <small>税込</small>
            </h3>
            {active ? (
              <dl>
                <div>
                  <dt>
                    {yen(item.price)} × {count}客
                  </dt>
                  <dd>{yen(active.subtotal)}</dd>
                </div>
                <div>
                  <dt>送料</dt>
                  <dd>{active.shipping ? yen(active.shipping) : '無料'}</dd>
                </div>
                <div>
                  <dt>出荷の目安</dt>
                  <dd>約{active.weeks}週間</dd>
                </div>
              </dl>
            ) : (
              <p>数量を確認してください。</p>
            )}
          </div>
          {valid && !memo && (
            <button className="amount-error" onClick={() => setMode(other)}>
              {title[other]}の数量を修正する <ArrowRight size={17} />
            </button>
          )}
          <Save name="kasane-estimate" label="両方の試算を保存" content={memo} />
          <p>発注は行いません。正式な在庫と納期は要確認です。</p>
        </div>
      </div>
    </section>
  )
}
const blocks = { TradeCover, CupRange, SupplyQuote }
export function Kasane({ plan }: { plan: Plan }) {
  const [index, pick] = useState(0)
  const target = useRef<HTMLElement>(null)
  return (
    <>
      <main id="content">
        {plan.blocks.map((section) => {
          const View = blocks[section.part as keyof typeof blocks]
          return (
            <View
              key={section.part}
              plan={plan}
              section={section}
              index={index}
              pick={pick}
              target={target}
            />
          )
        })}
      </main>
      <Attribution id="kasane" note="実在の商品や取引条件ではありません。" />
    </>
  )
}
