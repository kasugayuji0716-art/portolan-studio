import { ArrowRight, Check, Plus } from 'lucide-react'
import { useEvent } from '../../v3/context'
import { clock, fee } from '../../v3/plan'
import { checkPair, type Choice } from '../../v3.1/choices'
import { CourseStop } from './CourseStop'
import { Transfer } from '../info/Transfer'
import { ActionButton } from '../actions/ActionButton'

export function CoursePair({ pair }: { pair: Choice }) {
  const { ops, selected, setSheet, addCourse } = useEvent()
  const { first, last, cost, duration, walk, wait } = pair
  const test = checkPair(selected, pair, ops)
  return (
    <article className="af-row" data-choice={pair.id}>
      <div className="af-overview">
        <h2>
          {clock(first.start)}
          <span>–</span>
          {clock(last.end)}
        </h2>
        <strong>
          {duration}分　/　1名 {fee(cost)}
        </strong>
      </div>
      <CourseStop visit={first} />
      <Transfer variant="compact" minutes={walk} margin={wait} />
      <CourseStop visit={last} />
      <div className="af-pick">
        {test.state === 'blocked' && <p>{test.reason}</p>}
        {test.state === 'ready' ? (
          <ActionButton onPress={() => addCourse([first, last])}>
            2軒をプランに追加
            <Plus size={17} />
          </ActionButton>
        ) : (
          <ActionButton onPress={() => setSheet(true)}>
            {test.state === 'saved' ? (
              <>
                追加済み
                <Check size={17} />
              </>
            ) : (
              <>
                プランを確認
                <ArrowRight size={17} />
              </>
            )}
          </ActionButton>
        )}
      </div>
    </article>
  )
}
