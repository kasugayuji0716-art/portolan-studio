import { type View, EventProvider } from '../../v3/context'
import { YardHeader } from '../navigation/YardHeader'
import { Poster } from '../media/Poster'
import { Schedule } from '../sections/Schedule'
import { FirstVisit } from '../sections/FirstVisit'
import { FieldGuide } from '../sections/FieldGuide'
import { YardFooter } from '../navigation/YardFooter'
import { PlanSheet } from '../dialogs/PlanSheet'
import { VisitDetails } from '../dialogs/VisitDetails'

export function Site(props: View) {
  return (
    <EventProvider {...props}>
      <div id="start" className="oy">
        <YardHeader />
        <main>
          <Poster />
          <Schedule />
          <FirstVisit />
          <FieldGuide />
        </main>
        <YardFooter />
        <PlanSheet />
        <VisitDetails />
      </div>
    </EventProvider>
  )
}
