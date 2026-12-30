'use client'
import { useState } from 'react'
import { hasExample, type DemoId } from './demoIds'
import { ArrowUpRight, Check, Plus } from 'lucide-react'
import { TimeSlot } from '@registry/v4/select/TimeSlot'
import { ChoiceGroup } from '@registry/v4/select/ChoiceGroup'
import { PlanButton } from '@registry/v4/actions/PlanButton'
import { ActionButton } from '@registry/v4/actions/ActionButton'
import { PhotoCarousel } from '@registry/v4/media/PhotoCarousel'
import { PhotoTrigger } from '@registry/v4/media/PhotoTrigger'
import { Panel } from '@registry/v4/dialogs/Panel'
import { Disclosure } from '@registry/v4/feedback/Disclosure'
import { PlanItem } from '@registry/v4/cards/PlanItem'
import { PlanTotals } from '@registry/v4/info/PlanTotals'
import { home } from '../paths'
import ops from '../../works/open-yard/inputs/operations.json'
import photos from '../../works/open-yard/inputs/photographs.json'
import direction from '../../works/open-yard/inputs/direction.json'
import s from './library.module.css'

const image = (slug: string) => ({
  src: home + 'open-yard/media/' + slug + '.webp',
  alt: photos.find((p) => p.slug === slug)!.alt,
})
const slides = ops.venues.map((v) => ({
  title: v.name,
  no: v.no,
  href: home + 'open-yard/#venue-' + v.id,
  photo: image(v.id),
  subtitle: [direction.copy.find((c) => c.id === v.id)!.latin, v.craft] as const,
}))
const hours = ops.venues[0].starts[0]
function Slots() {
  const [active, select] = useState(hours[0])
  return (
    <div className={s.demoHours}>
      <div className="oy-hours">
        {hours.map((time) => (
          <TimeSlot
            key={time}
            name="金工"
            time={time}
            state={time === active ? 'selected' : active ? 'replace' : 'available'}
            label={time === active ? '選択中' : active ? '入替' : '追加'}
            onSelect={() => select(time === active ? '' : time)}
          />
        ))}
      </div>
      <p role="status">
        {active ? '金工の見学は ' + active + ' 開始です。' : '見学する時刻を選んでください。'}
      </p>
    </div>
  )
}
function Filter() {
  const [kind, setKind] = useState('すべて')
  const options = ['すべて', '見学', '体験'].map((value) => ({
    value,
    label: value,
    count: ops.venues.filter((v) => value === 'すべて' || v.kind === value).length,
  }))
  return (
    <div className={s.demoFilter}>
      <div className="af-tools">
        <ChoiceGroup label="見学の種類" options={options} value={kind} onSelect={setKind} />
      </div>
      <p role="status">
        {ops.venues
          .filter((v) => kind === 'すべて' || v.kind === kind)
          .map((v) => v.craft)
          .join('・')}
      </p>
    </div>
  )
}
function Detail() {
  const [visible, show] = useState(false)
  return (
    <div className={s.demoPhoto}>
      <PhotoTrigger
        label="ガラスの手元の写真を開く"
        photo={image('glass')}
        open={() => show(true)}
        variant={{ kind: 'numbered', number: '02', label: 'GLASS' }}
      />
      {visible && (
        <Panel label="硝子室 六号炉" close={() => show(false)}>
          <img {...image('glass-detail')} />
          <div className="oy-detail-copy">
            <h3>{direction.copy.find((v) => v.id === 'glass')!.focus}</h3>
            <p>{direction.copy.find((v) => v.id === 'glass')!.detail}</p>
          </div>
        </Panel>
      )}
    </div>
  )
}
function Actions() {
  const [added, set] = useState(false)
  return (
    <ActionButton onPress={() => set(!added)}>
      {added ? (
        <>
          追加済み・取り消す
          <Check size={18} />
        </>
      ) : (
        <>
          コースに追加する
          <Plus size={19} />
        </>
      )}
    </ActionButton>
  )
}
function SlideShow() {
  return (
    <div className={s.demoCarousel}>
      <PhotoCarousel label="工房写真" slides={slides} />
    </div>
  )
}
function FAQ() {
  return (
    <div className={'oy-info ' + s.demoFaq}>
      <Disclosure
        question="工房の見学に予約は必要ですか？"
        answer="このページは架空の工房開放日を題材にした見本です。予約や決済は行いません。"
      />
    </div>
  )
}
function Plan() {
  const [visible, show] = useState(false)
  const [stops, change] = useState([0, 1])
  return (
    <>
      <PlanButton count={stops.length} label="見学プラン" open={() => show(true)} />
      {visible && (
        <Panel label="見学プランの見本" close={() => show(false)}>
          <div className="oy-itinerary">
            <PlanTotals count={stops.length} walking={stops.length === 2 ? 12 : 0} cost="無料" />
            {stops.map((i) => (
              <PlanItem
                key={i}
                title={ops.venues[i].name}
                time={i === 0 ? ['10:00', '10:40'] : ['11:30', '12:05']}
                detail={[ops.venues[i].address, '無料']}
                removeLabel={ops.venues[i].name + 'を外す'}
                onRemove={() => change(stops.filter((j) => j !== i))}
              />
            ))}
            <ActionButton
              onPress={() => {
                if (stops.length < 2) change([0, 1])
                else show(false)
              }}
            >
              {stops.length < 2 ? '2件に戻す' : '見本に戻る'}
              <ArrowUpRight size={17} />
            </ActionButton>
          </div>
        </Panel>
      )}
    </>
  )
}
const examples: Record<DemoId, () => React.JSX.Element> = {
  TimeSlot: Slots,
  ChoiceGroup: Filter,
  PhotoTrigger: Detail,
  Panel: Detail,
  ActionButton: Actions,
  CarouselControls: SlideShow,
  PhotoCarousel: SlideShow,
  Disclosure: FAQ,
  PlanButton: Plan,
  IconButton: SlideShow,
}
export function Example({ id }: { id: string }) {
  if (!hasExample(id)) return null
  const Demo = examples[id]
  return (
    <div data-live={id} className={'oy-example ' + s.demo}>
      <Demo />
    </div>
  )
}
