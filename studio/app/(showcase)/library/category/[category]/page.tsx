import { notFound } from 'next/navigation'
import { Library } from '../../../../../src/Library'
import { groups } from '../../../../../src/inventory'

export const dynamicParams = false
type Props = { params: Promise<{ category: string }> }
export function generateStaticParams() {
  return groups.map((g) => ({ category: g.id }))
}
async function find({ params }: Props) {
  const { category } = await params
  return groups.find((g) => g.id === category) ?? notFound()
}
export async function generateMetadata(props: Props) {
  return { title: (await find(props)).name + ' | 部品ライブラリ' }
}
export default async function Page(props: Props) {
  return <Library group={(await find(props)).id} />
}
