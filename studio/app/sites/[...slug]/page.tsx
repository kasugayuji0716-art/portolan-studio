import { notFound } from 'next/navigation'
import { getCase } from '../../../src/seriesData'
import { SitePage } from '../../../../registry/v5/Page'
import { addresses } from '../../../../registry/v5/routes'
import { briefs } from '../../../../works/series/briefs'
type Params = { params: Promise<{ slug: string[] }> }
export const dynamicParams = false
export function generateStaticParams() {
  return addresses().map((a) => ({ slug: [a.brand, ...a.path] }))
}
async function match({ params }: Params) {
  const { slug } = await params
  return (
    addresses().find((a) => a.brand === slug[0] && a.path.join('/') === slug.slice(1).join('/')) ??
    notFound()
  )
}
export async function generateMetadata(props: Params) {
  const { brand, leaf, id } = await match(props)
  const b = briefs[brand]
  const item = b.items.find((i) => i.id === id)
  return {
    title: (item?.name ?? b.routes[leaf].title) + ' | ' + b.name + ' ' + b.jp,
    description: '架空の' + b.sector + 'の制作例。' + b.routes[leaf].intent,
  }
}
export default async function Site(props: Params) {
  const { brand, leaf, id } = await match(props)
  const { design } = getCase(brand)
  return <SitePage project={{ key: brand, leaf, id, design }} />
}
