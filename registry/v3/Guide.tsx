import { type View, EventProvider } from './context'
import { YardHeader } from './YardHeader'
import { MorningWalk } from './MorningWalk'
import { FieldGuide } from './FieldGuide'
import { YardFooter } from './YardFooter'
import { PlanSheet } from './PlanSheet'
import { VisitDetails } from './VisitDetails'

export function Guide(props:View){
 return <EventProvider {...props}><div className="oy" id="start"><YardHeader/><MorningWalk/><FieldGuide/><YardFooter/><PlanSheet/><VisitDetails/></div></EventProvider>
}
