import { type View, EventProvider } from '../../v3/context'
import { YardHeader } from '../navigation/YardHeader'
import { MorningWalk } from '../sections/MorningWalk'
import { FieldGuide } from '../sections/FieldGuide'
import { YardFooter } from '../navigation/YardFooter'
import { PlanSheet } from '../dialogs/PlanSheet'
import { VisitDetails } from '../dialogs/VisitDetails'

export function Guide(props: View) {
  return (
    <EventProvider {...props}>
      <div className="oy" id="start">
        <YardHeader />
        <MorningWalk />
        <FieldGuide />
        <YardFooter />
        <PlanSheet />
        <VisitDetails />
      </div>
    </EventProvider>
  )
}
