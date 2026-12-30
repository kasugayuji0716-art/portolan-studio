import { site } from '../data'
import { Guide } from './guide'
export const metadata = { title: '午前の工房めぐり' }
export default function Page() {
  return <Guide site={site} base="../" guide />
}
