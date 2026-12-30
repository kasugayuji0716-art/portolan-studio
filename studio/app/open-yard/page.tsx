import { site } from './data'
import { Site } from './site'
export default function Page() {
  return <Site site={site} base="./" guide={false} />
}
