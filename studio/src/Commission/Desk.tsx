'use client'
import { useState, useRef, type ReactNode } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  ChevronDown,
  ChevronRight,
  Code2,
  Expand,
  FileText,
  Layers3,
  Monitor,
  ScanLine,
  Smartphone,
  X,
} from 'lucide-react'
import { clients, commissions, type Commission } from '../../../works/commissions/clients'
import {
  moduleFile,
  modules,
  outputPath,
  previewFile,
  studioPath,
  stockLink,
  type Section,
} from '../../../registry/v6/catalog'
import type { Plan } from '../../../registry/v6/contract'
import { home, library } from '../../paths'
import { useReady } from '../../Ready'
import { Zoom } from '../Zoom'
import s from './desk.module.css'

const phases = ['依頼主', '訪問者', '設計と部品', '動作確認']
const views = [
  ['desktop', 'PC', Monitor],
  ['mobile', 'スマホ', Smartphone],
  ['action', '操作例', ScanLine],
] as const
type Screen = (typeof views)[number][0] | Section
const projectTitles: Record<Commission, string> = {
  tomachi: '金曜の空室を、仕事帰りの一泊に。',
  kasane: '一客割れたら、どうする？',
  misakino: '新人の仕事を、入社前に知ってほしい。',
}
function Field({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={s.field}>
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  )
}
function Brief({ id, plan }: { id: Commission; plan: Plan }) {
  const c = clients[id],
    a = c.audience
  const ref = useRef<HTMLDialogElement>(null)
  const ready = useReady()
  return (
    <>
      <button
        className={s.read}
        disabled={!ready}
        onClick={() => {
          ref.current?.showModal()
          ref.current?.scrollTo(0, 0)
        }}
      >
        <FileText size={16} />
        依頼書の全文
      </button>
      <dialog
        className={s.brief}
        ref={ref}
        aria-label={c.name + 'の依頼書'}
        onClick={(e) => {
          if (e.target === ref.current) ref.current.close()
        }}
      >
        <div className={s.document}>
          <div className={s.briefHeader}>
            <span>架空の制作依頼　/　{c.name}</span>
            <button aria-label="依頼書を閉じる" onClick={() => ref.current?.close()}>
              <X size={21} />
            </button>
          </div>
          <div className={s.docBody}>
            <h2>{c.scope}</h2>
            <p className={s.person}>
              {c.person}　{c.role}
            </p>
            <blockquote>{c.request}</blockquote>
            <h3>事業と依頼の背景</h3>
            <p>{c.work}</p>
            <p>{c.economics}</p>
            <p>{c.incident}</p>
            <Field title="事業の目的">{c.priority}</Field>
            <h3>サイトを訪れる人</h3>
            <p>{a.person}</p>
            <p>{a.moment}</p>
            <Field title="他に考えている選択肢">{a.alternative}</Field>
            <Field title="迷う理由">{a.obstacle}</Field>
            <Field title="訪問者が決めたいこと">{a.decision}</Field>
            <h3>伝えたいことと、その根拠</h3>
            <p>{c.line}</p>
            {c.questions.map(({ question, evidence }) => (
              <Field key={question} title={question}>
                {evidence}
              </Field>
            ))}
            <Field title="守る条件">{c.boundary}</Field>
            <Field title="実際の受注時に確認すること">{c.verify}</Field>
            <h3>提案と評価方法</h3>
            <Field title="デザインの方向">{plan.treatment}</Field>
            <Field title="スマホでの配慮">{plan.mobile}</Field>
            <Field title="今回は見送ること">{plan.omit}</Field>
            <Field title="試作で確認すること">{c.outcome}</Field>
            <Field title="事業で追う指標の案">{c.metric}</Field>
            <Field title="評価するときの注意">{c.caution}</Field>
            <p className={s.disclaimer}>
              会社、人物、発言、各種条件はすべて架空です。実際の取材や改善結果を示すものではありません。
            </p>
          </div>
        </div>
      </dialog>
    </>
  )
}

export function Desk({ id, plan }: { id: Commission; plan: Plan }) {
  const c = clients[id]
  const ready = useReady()
  const [phase, change] = useState(0)
  const [view, select] = useState<Screen>('desktop')
  const [expanded, open] = useState(false)
  const current = plan.blocks.find((b) => b.part === view)
  const photo = current
    ? moduleFile(current.part)
    : previewFile(id, view as 'desktop' | 'mobile' | 'action')
  const description = current ? modules[current.part].name : views.find(([key]) => key === view)![1]
  const preview = c.name + '　' + description + 'の画面'
  const location =
    outputPath(id) +
    (current
      ? '#' + modules[current.part].anchor
      : view === 'action'
        ? '#' + modules[plan.blocks.at(-1)!.part].anchor
        : '')
  const changePhase = (step: number) => {
    change(step)
    select(step === 1 ? 'mobile' : step === 2 ? plan.blocks[0].part : step === 3 ? 'action' : 'desktop')
  }
  const choose = (value: string) => {
    const item = commissions.find((k) => k === value)
    if (item && item !== id) window.location.assign(studioPath(item))
  }
  return (
    <div className={s.shell} data-project-ready={ready} data-project={id}>
      <div className={s.intro}>
        <div>
          <h1>
            依頼の背景から、
            <wbr />
            サイトを設計する。
          </h1>
          <p>Astra 6.3 が依頼主の事業と訪問者の迷いを読み、訴求・構成・使う部品を決めます。</p>
        </div>
        <label className={s.choose}>
          <BriefcaseBusiness size={19} />
          <span>
            <small>架空の依頼を切り替え</small>
            <b>
              {c.name} <i /> {c.sector}
            </b>
          </span>
          <ChevronDown size={17} />
          <select
            disabled={!ready}
            aria-label="依頼を切り替え"
            value={id}
            onChange={(e) => choose(e.target.value)}
          >
            {commissions.map((k) => (
              <option key={k} value={k}>
                {clients[k].name}　{clients[k].sector}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className={s.surface} data-phase={phase}>
        <section className={s.notes} aria-label="依頼から設計まで">
          <div className={s.tabs} role="group" aria-label="制作の段階">
            {phases.map((name, i) => (
              <button
                key={name}
                disabled={!ready}
                onClick={() => changePhase(i)}
                aria-pressed={phase === i}
              >
                {name}
              </button>
            ))}
          </div>
          <div className={s.inner} aria-live="polite">
            {phase === 0 && (
              <>
                <div className={s.kicker}>春日裕次への制作依頼</div>
                <h2>{projectTitles[id]}</h2>
                <p className={s.byline}>
                  {c.name}　{c.person} <span>{c.role}</span>
                </p>
                <Field title="相談のきっかけ">{c.incident}</Field>
                <Field title="サイトで実現したいこと">{c.priority}</Field>
                <Field title="訪問者に伝えたいこと">{c.line}</Field>
              </>
            )}
            {phase === 1 && (
              <>
                <div className={s.kicker}>この人のために</div>
                <h2>{c.audience.decision}</h2>
                <p className={s.situation}>{c.audience.person}</p>
                <Field title="サイトを開く場面">{c.audience.moment}</Field>
                <Field title="決めきれない理由">{c.audience.obstacle}</Field>
              </>
            )}
            {phase === 2 && (
              <>
                <div className={s.kicker}>Astra 6.3 の提案</div>
                <h2>{plan.angle}</h2>
                <p className={s.situation}>{plan.choice}</p>
                <div className={s.blocks}>
                  {plan.blocks.map((b, i) => (
                    <button
                      key={b.part}
                      disabled={!ready}
                      onClick={() => select(b.part)}
                      aria-pressed={view === b.part}
                    >
                      <small>0{i + 1}</small>
                      {modules[b.part].name}
                      <ChevronRight size={16} />
                    </button>
                  ))}
                </div>
                {current && (
                  <div className={s.purpose}>
                    <p>{current.reason}</p>
                    <a href={stockLink(current.part)}>
                      部品の仕様を見る <ArrowRight size={15} />
                    </a>
                  </div>
                )}
                {!current && <p className={s.situation}>{plan.treatment}</p>}
              </>
            )}
            {phase === 3 && (
              <>
                <div className={s.kicker}>完成サイトで確かめる</div>
                <h2>{c.outcome}</h2>
                <Field title="試す操作">{plan.trial}</Field>
                <Field title="守った条件">{c.boundary}</Field>
                <p className={s.disclaimer}>
                  予約や発注、応募は行われません。メモはお使いの端末に保存されます。
                </p>
              </>
            )}
          </div>
          <div className={s.controls}>
            <Brief id={id} plan={plan} />
            {phase < 3 ? (
              <button disabled={!ready} onClick={() => changePhase(phase + 1)}>
                {['訪問者を知る', '設計を見る', '動作を確かめる'][phase]}
                <ArrowRight size={16} />
              </button>
            ) : (
              <a
                href={outputPath(id) + '#' + modules[plan.blocks.at(-1)!.part].anchor}
                target="_blank"
                rel="noreferrer"
              >
                ここから試す <ArrowUpRight size={17} />
              </a>
            )}
          </div>
        </section>
        <section className={s.output} aria-label="サイトの出力">
          <div className={s.previewBar}>
            <div className={s.switcher} role="group" aria-label="完成画面の表示">
              {views.map(([key, label, Icon]) => (
                <button
                  key={key}
                  disabled={!ready}
                  onClick={() => select(key)}
                  aria-pressed={view === key}
                >
                  <Icon size={16} />
                  {label}
                </button>
              ))}
            </div>
            <a href={location} target="_blank" rel="noreferrer" className={s.open}>
              サイトを開く
              <ArrowUpRight size={16} />
            </a>
          </div>
          <div className={s.viewer} data-view={view}>
            <button
              type="button"
              className={s.shot}
              disabled={!ready}
              aria-label="画面を拡大"
              onClick={() => open(true)}
            >
              <img
                src={photo}
                alt={preview}
                fetchPriority="high"
                width={view === 'mobile' ? 390 : 1440}
                height={view === 'mobile' ? 844 : 900}
              />
              <span>
                <Expand size={18} />
              </span>
            </button>
          </div>
          <div className={s.legend}>
            <span>{c.scope}</span>
            <small>
              {view === 'desktop' ? '1440 × 900' : view === 'mobile' ? '390 × 844' : description}
            </small>
          </div>
          {expanded && <Zoom src={photo} alt={preview} onClose={() => open(false)} />}
        </section>
      </div>
      <div className={s.after}>
        <div>
          <h2>この制作デモについて</h2>
          <p>
            架空の依頼を使った閲覧用のデモです。設計・実装は Astra 6.3
            との制作セッションで行いました。閲覧中にAIは呼び出しません。
          </p>
        </div>
        <nav aria-label="制作の仕組み">
          <a href={library}>
            <Layers3 size={17} />
            カテゴリ別の部品集
            <ChevronRight size={15} />
          </a>
          <a href={home + 'examples/'}>
            <Code2 size={17} />
            CLIで生成した記録
            <ChevronRight size={15} />
          </a>
          <a href={home + 'approach.html?client=' + id}>
            <BookOpen size={17} />
            設計図とデータの流れ
            <ChevronRight size={15} />
          </a>
        </nav>
      </div>
    </div>
  )
}
