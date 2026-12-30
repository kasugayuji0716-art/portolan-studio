import { notFound } from 'next/navigation'
import { keys, briefs } from '../../../../../works/series/briefs'
import { Case } from '../../../../src/Series/Collection'
export const dynamicParams = false
export const generateStaticParams = () => keys.map((brand) => ({ brand }))
type Detail = { params: Promise<{ brand: string }> }
async function read({ params }: Detail) {
  const { brand } = await params
  return keys.find((k) => k === brand) ?? notFound()
}
export async function generateMetadata(p: Detail) {
  return { title: briefs[await read(p)].name + ' の制作記録' }
}
export default async function Page(p: Detail) {
  return <Case brand={await read(p)} />
}
