import { ActionButton } from '../actions/ActionButton'
import { useEvent } from '../../v3/context'
import { Panel } from './Panel'
import { fee } from '../../v3/plan'
import { ArrowLeft } from 'lucide-react'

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
        <ActionButton onPress={() => openDetail(null)}>
          見学時間に戻る
          <ArrowLeft size={19} />
        </ActionButton>
      </div>
    </Panel>
  )
}
