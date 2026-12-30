import { notFound } from 'next/navigation'
import { Library } from '../../../../../src/Library'
import { libraryGroups } from '../../../../../src/inventory'

export const dynamicParams = false
type Props = { params: Promise<{ category: string }> }
export function generateStaticParams() {
  return libraryGroups.map((g) => ({ category: g.id }))
}
async function find({ params }: Props) {
  const { category } = await params
  return libraryGroups.find((g) => g.id === category) ?? notFound()
}
export async function generateMetadata(props: Props) {
  return { title: (await find(props)).name + ' | 部品ライブラリ' }
}
export default async function Page(props: Props) {
  return <Library group={(await find(props)).id} />
}
