import { useState } from 'react'
import { ArrowDown, ArrowDownRight, ChevronDown, Clock3, TrainFront } from 'lucide-react'
import { ChoiceGroup } from '../v4/select/ChoiceGroup'
import { Disclosure } from '../v4/feedback/Disclosure'
import { FactList } from '../v4/info/FactList'
import { lodging as stay } from '../../works/commissions/terms'
import { Attribution, Pager, Photo, Save, type SectionProps } from './Elements'
import { calendar, itinerary, yen } from './rules'
import type { Plan } from './contract'

function InnMark() {
  return (
    <a className="inn-name" href="#top" aria-label="灯待 先頭へ">
      <svg viewBox="0 0 72 60" width="52" fill="none" stroke="currentColor" aria-hidden>
        <path d="M2 38 36 5l34 33M10 44l26-25 26 25M17 50h38M26 56h20" />
        <circle cx="36" cy="37" r="5" fill="currentColor" stroke="none" />
      </svg>
      <span>
        灯待<small>TOMACHI</small>
      </span>
    </a>
  )
}
function DuskCover({ plan, section }: SectionProps) {
  const [photo, set] = useState(0)
  return (
    <section id="top" className="dusk" data-module={section.part}>
      <div className="dusk-photo">
        <Photo first id={section.photos[photo]} />
      </div>
      <header className="bound">
        <InnMark />
        <nav aria-label="宿のご案内">
          <a href="#stay">一泊の過ごし方</a>
          <a href="#plan">
            旅程と料金 <ArrowDownRight size={17} />
          </a>
        </nav>
      </header>
      <div className="bound dusk-main">
        <p className="kicker">奥梢高原　/　一日一組の宿</p>
        <h1>
          {plan.headline[0]}
          <br />
          {plan.headline[1]}
        </h1>
        <p className="promise">
          {plan.lead}
          <br />
          車がなくても泊まれる、ふたりのための一棟宿。
        </p>
        <a className="cta" href="#plan">
          {plan.cta}
          <ArrowDown size={18} />
        </a>
      </div>
      <div className="bound dusk-foot">
        <p>
          <span>Friday Stay</span>
          <i />
          2名1泊　{yen(stay.nightly)}
          <small>〜（税込）</small>
        </p>
        <Pager noun="宿の写真" index={photo} count={section.photos.length} onChange={set} />
      </div>
    </section>
  )
}
function ArrivalStory({ section }: SectionProps) {
  const late = stay.services[1]
  return (
    <section id="stay" data-module={section.part} className="bound stay">
      <div className="stay-photo">
        <Photo id={section.photos[0]} />
        <span>Tomachi, Okukozue</span>
      </div>
      <div className="stay-description">
        <span className="roman">One night</span>
        <h2>
          電車を降りたら、
          <br />
          あとは、おまかせ。
        </h2>
        <p>
          金曜の夜は、駅の改札前から。
          <br />
          遅い方の便でお越しになる場合の一泊です。
        </p>
        <FactList
          items={[
            [late.depart, '梢野駅でお迎え。車で15分、木立の奥へ。'],
            [late.checkIn, '宿に到着。夕食は持ち込みか、予約したスープとパンをお部屋で。'],
            [stay.breakfast, '翌朝は戸口に朝食籠をお届けします。'],
            [stay.checkOut, '宿を出発。' + stay.dropOff + 'に梢野駅へお送りします。'],
          ]}
        />
        <div className="trip-notes">
          {stay.questions.map(([question, answer]) => (
            <Disclosure key={question} question={question} answer={answer} />
          ))}
        </div>
        <a className="underlink" href="#plan">
          ふたりの旅程を決める <ArrowDown size={16} />
        </a>
      </div>
    </section>
  )
}
function StayPlanner({ section }: SectionProps) {
  const [date, setDate] = useState<string>(stay.dates[0])
  const [arrival, setArrival] = useState<string>(stay.services[1].arrive)
  const [meal, setMeal] = useState<'bring' | 'soup'>('bring')
  const trip = itinerary(date, arrival, meal)
  return (
    <section className="itinerary" id="plan" data-module={section.part}>
      <div className="bound">
        <div className="stay-input">
          <span className="roman">Your Friday</span>
          <h2>ふたりの旅程と料金</h2>
          <p>
            2027年4月の金曜限定。往復の送迎と朝食籠を含みます。
            <br />
            お迎えは一組につき一便。3日前までの手配です。
          </p>
          <label className="arrive-label" htmlFor="stay-date">
            宿泊する金曜日
          </label>
          <div className="dates">
            <select id="stay-date" value={date} onChange={(e) => setDate(e.target.value)}>
              {stay.dates.map((d) => (
                <option key={d} value={d}>
                  {calendar(d)}
                </option>
              ))}
            </select>
            <ChevronDown size={18} />
          </div>
          <p className="arrive-label">梢野駅に着く時刻</p>
          <ChoiceGroup<string>
            label="梢野駅に着く時刻"
            value={arrival}
            onSelect={setArrival}
            options={stay.services.map((s) => ({ label: s.arrive + '着', value: s.arrive }))}
          />
          <p className="arrive-label">夕食（2名分）</p>
          <ChoiceGroup<'bring' | 'soup'>
            label="夕食"
            value={meal}
            onSelect={setMeal}
            options={[
              { value: 'bring', label: '持ち込み' },
              { value: 'soup', label: 'スープとパン' },
            ]}
          />
          <small>スープとパンは2名分で＋{yen(stay.supper)}（税込）</small>
        </div>
        <div className="ticket">
          <div>
            <span>灯待　/　旅程メモ</span>
            <TrainFront size={20} />
          </div>
          <div aria-live="polite" aria-atomic="true">
            {trip ? (
              <FactList items={trip.items} />
            ) : (
              <div className="no-service">
                <Clock3 size={28} />
                <h3>この便は送迎の時間外です。</h3>
                <p>
                  最終のお迎えは20:50です。
                  <br />
                  19:12着か20:42着をお選びください。
                </p>
              </div>
            )}
          </div>
          <Save
            name="tomachi-friday"
            label="旅程メモを保存"
            content={
              trip &&
              [
                '灯待　金曜の一泊（架空の制作例）',
                ...trip.items.map((row) => row.join('　')),
                '3日前までに手配。空室確認や宿泊予約は行われていません。',
              ].join('\n')
            }
          />
          <small>計画用のメモです。空室の確認や予約は行いません。</small>
        </div>
      </div>
    </section>
  )
}
const components = { DuskCover, ArrivalStory, StayPlanner }
export function Tomachi({ plan }: { plan: Plan }) {
  return (
    <>
      <main id="content">
        {plan.blocks.map((section) => {
          const View = components[section.part as keyof typeof components]
          return <View key={section.part} plan={plan} section={section} />
        })}
      </main>
      <Attribution id="tomachi" note="実在の宿や列車の案内ではありません。" />
    </>
  )
}
