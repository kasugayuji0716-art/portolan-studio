import { Frame } from '../../../src/Shell'
import { History } from '../../../src/Series/Collection'
export const metadata = { title: '生成と検証の記録' }
export default function Page() {
  return (
    <Frame view="design">
      <History />
    </Frame>
  )
}
