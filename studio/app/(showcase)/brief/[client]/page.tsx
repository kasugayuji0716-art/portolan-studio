import { notFound } from 'next/navigation'
import { clients, commissions } from '../../../../../works/commissions/clients'
import { review } from '../../../../../registry/v6/contract'
import { Frame } from '../../../../src/Shell'
import { Desk } from '../../../../src/Commission/Desk'
type Props = { params: Promise<{ client: string }> }
export const dynamicParams = false
export function generateStaticParams() {
  return commissions.filter((id) => id !== 'tomachi').map((client) => ({ client }))
}
async function lookup({ params }: Props) {
  const { client } = await params
  return commissions.find((id) => client === id) ?? notFound()
}
export async function generateMetadata(props: Props) {
  const c = clients[await lookup(props)]
  return { title: c.name + 'の制作依頼', description: c.scope + '　' + c.priority }
}
export default async function Page(props: Props) {
  const id = await lookup(props)
  return (
    <Frame view="preview">
      <Desk id={id} plan={review(id)} />
    </Frame>
  )
}
