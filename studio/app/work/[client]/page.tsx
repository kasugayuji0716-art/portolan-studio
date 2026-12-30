import { notFound } from 'next/navigation'
import { clients, commissions } from '../../../../works/commissions/clients'
import { review } from '../../../../registry/v6/contract'
import { CommissionPage } from '../../../../registry/v6/Page'
type Props = { params: Promise<{ client: string }> }
export const dynamicParams = false
export const generateStaticParams = () => commissions.map((client) => ({ client }))
async function lookup({ params }: Props) {
  const { client } = await params
  return commissions.find((key) => key === client) ?? notFound()
}
export async function generateMetadata(props: Props) {
  const id = await lookup(props)
  const c = clients[id]
  return { title: c.name + ' ｜ ' + c.scope + '（架空の制作例）', description: c.line }
}
export default async function Page(props: Props) {
  const id = await lookup(props)
  return <CommissionPage id={id} plan={review(id)} />
}
