import { useState } from 'react'
import { ArrowDownRight, ArrowDown, Check, Plus } from 'lucide-react'
import { ChoiceGroup } from '../v4/select/ChoiceGroup'
import { FactList } from '../v4/info/FactList'
import { recruiting as job } from '../../works/commissions/terms'
import { Attribution, Photo, Save, type SectionProps } from './Elements'
import { calendar, visit } from './rules'
import type { Plan } from './contract'
function ShiftCover({ plan, section }: SectionProps) {
  return (
    <section id="top" data-module={section.part}>
      <header className="bound">
        <a className="forge-mark" href="#top" aria-label="岬野鍛造所 先頭へ">
          <svg viewBox="0 0 60 46" width="45" fill="currentColor" aria-hidden>
            <path d="M0 0h20l10 18 10-18h20L36 44H24ZM0 19l13 25H0Zm60 0L47 44h13Z" />
          </svg>
          <span>
            岬野鍛造所<small>MISAKINO FORGE</small>
          </span>
        </a>
        <nav aria-label="採用案内">
          <a href="#days">育成と募集条件</a>
          <a href="#visit">
            {plan.cta} <ArrowDownRight size={18} />
          </a>
        </nav>
      </header>
      <div className="furnace">
        <div className="spark">
          <Photo first id={section.photos[0]} />
        </div>
        <div className="bound furnace-inner">
          <div className="forge-code">
            <i />
            採用案内 <span /> 未経験者歓迎
          </div>
          <h1>
            {plan.headline.map((line) => (
              <span key={line}>
                {line.split(/(90)/).map((s, i) => (i % 2 ? <em key={i}>{s}</em> : s))}
              </span>
            ))}
          </h1>
          <p>
            {plan.lead}
            <br />
            最初に任せるのは、検品と記録です。
          </p>
          <a className="cta" href="#days">
            入社後の仕事を知る
            <ArrowDown size={20} />
          </a>
        </div>
        <small>熟練者による鍛造作業</small>
      </div>
      <div className="shift-strip">
        <div className="bound">
          <b>OPEN FACTORY</b>
          <span>水曜の朝、45分の工場見学。応募は不要です。</span>
          <a href="#visit">
            応募不要の工場見学 <ArrowDownRight size={19} />
          </a>
        </div>
      </div>
    </section>
  )
}
type Questions = { selected: string[]; toggle: (question: string) => void }
function FirstNinety({ section, selected, toggle }: SectionProps & Questions) {
  const [index, select] = useState(0)
  const period = job.periods[index]
  const chosen = selected.includes(period.ask)
  return (
    <section id="days" data-module={section.part}>
      <div className="bound">
        <div className="forge-code">
          <i />
          01 <span /> First 90 days
        </div>
        <h2>
          ひとりで打つ前に、
          <br />
          先輩と覚えること。
        </h2>
        <div className="training">
          <div className="training-info">
            <ChoiceGroup<number>
              label="入社からの期間"
              value={index}
              onSelect={select}
              options={job.periods.map((p, i) => ({ label: p.days + '日', value: i }))}
            />
            <div className="job-task" aria-live="polite">
              <h3>{period.task}</h3>
              <p>{period.description}</p>
              <button aria-pressed={chosen} onClick={() => toggle(period.ask)}>
                <span>
                  {chosen ? <Check size={17} /> : <Plus size={17} />}
                  {chosen ? '見学メモに追加済み' : '見学メモに追加'}
                </span>
                {period.ask}
              </button>
            </div>
          </div>
          <figure className="training-photo">
            <Photo id={section.photos[index === 1 ? 1 : 0]} />
            <figcaption>先輩の持ち場　/　鍛造工程</figcaption>
          </figure>
        </div>
        <div className="conditions">
          <div>
            <h3>募集条件</h3>
            <p>
              一人ずつ先輩がつきます。
              <br />
              独り立ちの期限は決めていません。
            </p>
          </div>
          <FactList items={job.terms.map(([k, v]) => [k, v])} />
        </div>
      </div>
    </section>
  )
}
function TourPrep({ section, selected, toggle }: SectionProps & Questions) {
  const [date, choose] = useState<string>(job.visits[0])
  const memo = visit(date, selected)
  return (
    <section id="visit" data-module={section.part}>
      <div className="bound visit-columns">
        <div>
          <div className="forge-code">
            <i />
            02 <span /> Open factory
          </div>
          <h2>
            工場の朝を、
            <br />
            見に来ませんか。
          </h2>
          <p>
            2027年4月、隔週水曜の朝。工場長が検品と仕上げの持ち場をご案内します。音や暑さも、ここで確かめてください。
          </p>
          <p>見学だけで構いません。履歴書や応募は不要です。選考や作業体験はありません。</p>
          <div className="visit-time">
            {job.start} — {job.end}
            <small>各回{job.capacity}人まで</small>
          </div>
        </div>
        <div className="visit-notes">
          <h3>見学メモ</h3>
          <p>候補日を選ぶ</p>
          <ChoiceGroup<string>
            label="見学候補日"
            value={date}
            onSelect={choose}
            options={job.visits.map((d) => ({ value: d, label: calendar(d) }))}
          />
          <p>
            現地で聞きたいこと <small>複数選択可</small>
          </p>
          <div className="ask">
            {job.periods.map(({ ask }) => (
              <button key={ask} aria-pressed={selected.includes(ask)} onClick={() => toggle(ask)}>
                <span>{selected.includes(ask) && <Check size={15} />}</span>
                {ask}
              </button>
            ))}
          </div>
          <span role="status">
            {memo
              ? calendar(date) + ' ・ 質問 ' + selected.length + '件'
              : '質問を一つ以上選ぶと保存できます。'}
          </span>
          <Save
            name="misakino-visit"
            label="見学メモを保存"
            content={
              memo &&
              [
                '岬野鍛造所　工場見学メモ（架空の制作例）',
                memo,
                '候補日のメモです。見学の予約・応募は行われていません。',
              ].join('\n\n')
            }
          />
          <small>保存しても見学の予約や応募は行われません。</small>
        </div>
      </div>
    </section>
  )
}
const blocks = { ShiftCover, FirstNinety, TourPrep }
export function Misakino({ plan }: { plan: Plan }) {
  const [selected, set] = useState<string[]>([])
  const toggle = (q: string) =>
    set((list) => (list.includes(q) ? list.filter((v) => v !== q) : [...list, q]))
  return (
    <>
      <main id="content">
        {plan.blocks.map((section) => {
          const View = blocks[section.part as keyof typeof blocks]
          return (
            <View key={section.part} plan={plan} section={section} selected={selected} toggle={toggle} />
          )
        })}
      </main>
      <Attribution id="misakino" note="実際の採用や見学の募集は行っていません。" />
    </>
  )
}
