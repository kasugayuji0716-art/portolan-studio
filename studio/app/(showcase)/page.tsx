import { Frame } from '../../src/Shell'
import { Legacy } from '../../src/Series/Display'
import { Home } from '../../src/Series/Collection'
import stock from '../../../registry/v4/index.json'
import trace from '../../../works/trace.json'

export default function Page() {
  const parts = stock.parts.map(({ id, name }) => ({ id, name }))
  return (
    <Frame view="preview">
      <Legacy parts={parts} jobIds={trace.jobs.map((j) => j.id)}>
        <Home />
      </Legacy>
    </Frame>
  )
}
