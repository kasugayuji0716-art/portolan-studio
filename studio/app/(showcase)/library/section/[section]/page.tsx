import { notFound } from 'next/navigation'
import { ArrowUpRight, Box, ChevronRight, Layers3, Network } from 'lucide-react'
import { Frame } from '@/src/Shell'
import { Specimen } from '@/src/Specimen'
import { categories, items } from '@/src/inventory'
import fixed from '../../../../../../registry/v6.lock.json'
import { library, groupUrl, repo } from '@/paths'
import s from '@/src/library.module.css'
import {
  entries,
  modules,
  moduleFile,
  compatible,
  stockLink,
  previewFile,
  outputPath,
  studioPath,
} from '../../../../../../registry/v6/catalog'
import { review } from '../../../../../../registry/v6/contract'
import { clients, commissions } from '../../../../../../works/commissions/clients'
export const dynamicParams = false
export const generateStaticParams = () => entries.map((section) => ({ section }))
type Props = { params: Promise<{ section: string }> }
async function lookup({ params }: Props) {
  const { section } = await params
  return entries.find((p) => p === section) ?? notFound()
}
export async function generateMetadata(props: Props) {
  const e = modules[await lookup(props)]
  return { title: e.name, description: e.need }
}
function Related({ ids, label }: { ids: readonly string[]; label: string }) {
  return ids.length ? (
    <section className={s.relation}>
      <h3>{label}</h3>
      {ids.map((id) => (
        <a className={s.dependency} key={id} href={stockLink(id)}>
          <Box size={15} />
          <span>
            {items.find((i) => i.id === id)!.name}
            <code>{id}</code>
          </span>
          <ChevronRight size={15} />
        </a>
      ))}
    </section>
  ) : null
}
export default async function Page(props: Props) {
  const key = await lookup(props)
  const p = modules[key],
    id = commissions.find((c) => compatible[c].includes(key))!
  const source =
    repo + '/blob/' + fixed.revision + '/registry/v6/' + id[0].toUpperCase() + id.slice(1) + '.tsx'
  const c = clients[id],
    plan = review(id),
    block = plan.blocks.find((b) => b.part === key)!
  const samples = [{ file: moduleFile(key), label: '最初の表示' }]
  if (p.role === 'action') samples.push({ file: previewFile(id, 'action'), label: '操作後' })
  return (
    <Frame view="library">
      <nav className={s.breadcrumbs} aria-label="現在地">
        <a href={library}>部品ライブラリ</a>
        <ChevronRight size={15} />
        <a href={groupUrl(p.category)}>{categories[p.category]}</a>
        <ChevronRight size={15} />
        <span aria-current="page">{key}</span>
      </nav>
      <div className={s.detailActions}>
        <div>
          <div className={s.detailTag}>
            <Layers3 size={16} />
            セクション <code>{key}</code>
          </div>
          <h1>{p.name}</h1>
          <p>{p.need}</p>
        </div>
        <a className="secondary" href={outputPath(id) + '#' + p.anchor} target="_blank" rel="noreferrer">
          使用箇所を開く <ArrowUpRight size={16} />
        </a>
      </div>
      <div className={s.detailLayout}>
        <div className={s.detailMain}>
          <Specimen id={key} name={p.name} samples={samples} />
          <section className={s.paper}>
            <h2>{c.name}で使った理由</h2>
            <p>{block.reason}</p>
            {block.evidence.map((i) => (
              <div key={i} className={s.relation}>
                <h3>{c.questions[i].question}</h3>
                <p>{c.questions[i].evidence}</p>
              </div>
            ))}
            <a className={s.source} href={studioPath(id)}>
              依頼主とサイトの設計を見る <ChevronRight size={15} />
            </a>
          </section>
        </div>
        <aside className={s.detailAside}>
          <section className={s.paper}>
            <div className={s.propsHeader}>
              <Network size={18} />
              <h2>部品のつながり</h2>
            </div>
            <p>{p.condition}</p>
            <a className={s.source} href={source} target="_blank" rel="noreferrer">
              実装を見る <ArrowUpRight size={15} />
            </a>
            <Related label="使っている共用部品" ids={p.parts} />
            {'requires' in p && <Related label="先に必要な部品" ids={[p.requires]} />}
            <Related
              label="同じサイトの他の部品"
              ids={plan.blocks
                .map((b) => b.part)
                .filter((k) => k !== key && (!('requires' in p) || k !== p.requires))}
            />
          </section>
          <section className={s.paper}>
            <h2>他の案件で使うとき</h2>
            <p>
              業種固有のセクションです。{c.name}
              の写真・原稿や次の条件をそのまま別の依頼に持ち込むことはできません。
            </p>
            <p>{c.boundary}</p>
          </section>
        </aside>
      </div>
    </Frame>
  )
}
