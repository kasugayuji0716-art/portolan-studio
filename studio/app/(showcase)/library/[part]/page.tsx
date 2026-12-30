import { notFound } from 'next/navigation'
import { parts, byId } from '@/src/inventory'
import { PartDetail } from '@/src/PartDetail'
import { home } from '@/paths'
export const dynamicParams = false
type Props = { params: Promise<{ part: string }> }
export function generateStaticParams() {
  return parts.map((p) => ({ part: p.id }))
}
async function find({ params }: Props) {
  return byId((await params).part) ?? notFound()
}
export async function generateMetadata(props: Props) {
  const p = await find(props)
  return { title: p.name + '（' + p.id + '）', description: p.purpose }
}
export default async function Page(props: Props) {
  return (
    <>
      <link rel="stylesheet" href={home + 'open-yard/samples.css'} />
      <PartDetail part={await find(props)} />
    </>
  )
}
