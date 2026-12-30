import { notFound } from 'next/navigation'
import { Frame } from '../../../../src/Shell'
import { Studio } from '../../../../src/Studio'
import trace from '../../../../../works/trace.json'

type Props = { params: Promise<{ job: string }> }
export const dynamicParams = false
export function generateStaticParams() {
  return trace.jobs.map(({ id }) => ({ job: id }))
}
async function load({ params }: Props) {
  const { job } = await params
  return trace.jobs.find((j) => j.id === job) ?? notFound()
}
export async function generateMetadata(props: Props) {
  return { title: '制作記録　' + (await load(props)).label }
}
export default async function Page(props: Props) {
  return (
    <Frame view="studio">
      <Studio id={(await load(props)).id} />
    </Frame>
  )
}
