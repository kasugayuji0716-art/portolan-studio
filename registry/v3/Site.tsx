import { type View, EventProvider } from './context'
import { YardHeader } from './YardHeader'
import { Poster } from './Poster'
import { Schedule } from './Schedule'
import { FirstVisit } from './FirstVisit'
import { FieldGuide } from './FieldGuide'
import { YardFooter } from './YardFooter'
import { PlanSheet } from './PlanSheet'
import { VisitDetails } from './VisitDetails'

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
