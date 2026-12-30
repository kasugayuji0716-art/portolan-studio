import { site, proposal } from '../data'
import { Campaign } from './campaign'
export const metadata = { title: proposal.story.title }
export default function Page() {
  return <Campaign site={site} base="../" guide proposal={proposal} />
}
