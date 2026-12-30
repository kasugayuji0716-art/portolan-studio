import { Fragment } from 'react'
import { type View, EventProvider } from '../../v3/context'
import type { Proposal } from '../../v3.1/choices'
import { CourseCompare } from '../sections/CourseCompare'
import { YardHeader } from '../navigation/YardHeader'
import { YardFooter } from '../navigation/YardFooter'
import { FieldGuide } from '../sections/FieldGuide'
import { PlanSheet } from '../dialogs/PlanSheet'
import { VisitDetails } from '../dialogs/VisitDetails'

export type CampaignView = View & { proposal: Proposal }
export function Campaign({ proposal, ...view }: CampaignView) {
  const sections = {
    YardHeader: <YardHeader />,
    CourseCompare: <CourseCompare proposal={proposal} />,
    FieldGuide: <FieldGuide />,
    YardFooter: <YardFooter />,
    PlanSheet: <PlanSheet />,
    VisitDetails: <VisitDetails />,
  }
  return (
    <EventProvider {...view}>
      <div className="oy" id="start">
        {proposal.blocks.map((key) => (
          <Fragment key={key}>{sections[key as keyof typeof sections]}</Fragment>
        ))}
      </div>
    </EventProvider>
  )
}
