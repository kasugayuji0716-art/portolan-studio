import {
  ArrowUpRight,
  ChevronRight,
  Code2,
  CornerDownRight,
  GitBranch,
  Layers3,
  Box,
  ExternalLink,
  FileCode2,
  Network,
} from 'lucide-react'
import { entries, modules, stockLink } from '../../registry/v6/catalog'
import { traitsFor, portable } from '../../registry/v5/relations'
import { Frame } from './Shell'
import { Specimen } from './Specimen'
import {
  categories,
  levels,
  parts,
  samplesFor,
  revision,
  rawSource,
  version,
  byId,
  type Level,
  type Part,
  type Group,
} from './inventory'
import { entryNames, original, record } from './data'
import { home, partUrl, groupUrl, library, repo } from '../paths'
import s from './library.module.css'

const pages: Record<string, string> = { Site: '', Campaign: 'afternoon/', Guide: 'guide/' }
const services: Record<string, string> = {
  context: '見学プランの状態',
  plan: '時刻と移動の判定',
  choices: '二軒の組み合わせ',
}
const v2: Record<string, string> = {
  'scene-carousel': '写真の切り替え',
  'section-navigation': '章別ナビゲーション',
  'visitor-information': '利用条件と補足案内',
  'landscape-introduction': '全景と近景の導入',
  'site-footer': '末尾の案内',
  'paired-comparison': '二項目の比較',
}
function ancestor(id: string) {
  const plus = id === 'CourseCompare' || id === 'choices'
  const rev = plus ? record.registry.supplement.revision : record.registry.base.revision
  return (
    repo +
    '/blob/' +
    rev +
    '/registry/' +
    (plus ? 'v3.1/' : 'v3/') +
    id +
    (['plan', 'choices'].includes(id) ? '.ts' : '.tsx')
  )
}
function Citation({ id }: { id: string }) {
  const ref = original.references.find((r) => r.id === id)
  const link = ref?.url ?? (v2[id] ? repo + '/blob/main/registry/v2/parts/' + id + '.html' : partUrl(id))
  const label = ref?.name ?? v2[id] ?? byId(id)?.name ?? id
  return (
    <a href={link} target="_blank" rel="noreferrer">
      {label}
      <ArrowUpRight size={15} />
    </a>
  )
}
function Relation({ ids, title }: { ids: string[]; title: string }) {
  if (!ids.length) return null
  return (
    <section className={s.relation}>
      <h3>
        {title}
        <span>{ids.length}</span>
      </h3>
      {ids.map((id) => (
        <a key={id} className={s.dependency} href={partUrl(id)}>
          <Box size={15} />
          <span>
            {byId(id)!.name}
            <code>{id}</code>
          </span>
          <ChevronRight size={15} />
        </a>
      ))}
    </section>
  )
}
function landing(key: string, p: Part) {
  let anchor = ''
  if (
    key === 'Site' &&
    [
      'Schedule',
      'ScheduleFilters',
      'TimeSlot',
      'ChoiceGroup',
      'VisitCard',
      'Advice',
      'PhotoTrigger',
      'PhotoLabel',
    ].includes(p.id)
  )
    anchor = '#program'
  if (p.id === 'FirstVisit') anchor = '#courses'
  if (['FieldGuide', 'Disclosure', 'FactList'].includes(p.id)) anchor = '#info'
  return home + 'open-yard/' + pages[key] + anchor
}
export function PartDetail({ part: p }: { part: Part }) {
  const bind = traitsFor(p.id)
  const consumers = entries.filter((k) => modules[k].parts.some((part) => part === p.id))
  const group = p.category as Group
  const neighbours = parts.filter((item) => item.category === group && p.id !== item.id)
  return (
    <Frame view="part">
      <nav className={s.breadcrumbs} aria-label="現在地">
        <a href={library}>部品ライブラリ</a>
        <ChevronRight size={15} />
        <a href={groupUrl(group)}>{categories[group]}</a>
        <ChevronRight size={15} />
        <span aria-current="page">{p.id}</span>
      </nav>
      <div className={s.detailActions}>
        <div>
          <div className={s.detailTag}>
            <Layers3 size={16} />
            {levels[p.level as Level]}
            <code>{p.id}</code>
          </div>
          <h1>{p.name}</h1>
          <p>{p.purpose}</p>
        </div>
        <a className="secondary" href={rawSource + p.file} target="_blank" rel="noreferrer">
          <Code2 size={17} />
          実装を見る
          <ArrowUpRight size={15} />
        </a>
      </div>
      <div className={s.detailLayout}>
        <div className={s.detailMain}>
          <Specimen id={p.id} name={p.name} samples={samplesFor(p.id)} />
          <section className={s.paper}>
            <h2>再利用するときの条件</h2>
            <p>{p.rule}</p>
            <div className="ss-bind">
              <p>
                <b>
                  {bind.role}　/　{bind.expression}　/　{bind.scope}
                </b>
              </p>
              <p>配置の条件　{bind.host}</p>
              <p>避けたいこと　{bind.avoid}</p>
              <a href={partUrl(bind.companion)}>
                組み合わせ例　{bind.companion} <ChevronRight size={15} />
              </a>
              {portable.includes(p.id) && (
                <a href={home + 'patterns/#' + p.id}>
                  別の案件での採用先 <ChevronRight size={15} />
                </a>
              )}
            </div>
            <div className={s.usage}>
              <h3>使用ページ</h3>
              {p.usedBy.map((entry) => (
                <a key={entry} href={landing(entry, p)} target="_blank" rel="noreferrer">
                  {entryNames[entry]}
                  <ExternalLink size={13} />
                </a>
              ))}
            </div>
          </section>
          <section className={s.paper}>
            <div className={s.propsHeader}>
              <FileCode2 size={19} />
              <h2>受け取る値</h2>
              <span>TypeScript</span>
            </div>
            {p.props.length ? (
              <dl className={s.props}>
                {p.props.map((prop) => (
                  <div key={prop.name}>
                    <dt>
                      {prop.name}
                      {prop.optional ? '?' : ''}
                    </dt>
                    <dd>
                      <code>{prop.type}</code>
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p>この部品に直接渡す値はありません。</p>
            )}
            <p className={s.styleNote}>
              {p.usesContext
                ? '見学プランを共有する EventProvider の内側で使います。'
                : '見学プランを共有する EventProvider は不要です。'}
              {p.props.some((prop) => prop.optional) && '「?」付きの値は省略できます。'}
            </p>
            <a className={s.source} href={rawSource + p.file} target="_blank" rel="noreferrer">
              <GitBranch size={15} />
              {p.file}
              <ArrowUpRight size={14} />
            </a>
          </section>
        </div>
        <aside className={s.detailAside}>
          <div className={s.paper}>
            <div className={s.propsHeader}>
              <Network size={18} />
              <h2>部品のつながり</h2>
            </div>
            <a className={s.source} href={home + 'architecture.html#parts/' + p.id}>
              部品の設計図でたどる
              <ArrowUpRight size={14} />
            </a>
            <Relation title="この部品を使う親" ids={p.parents} />
            <Relation title="組み込んだ子部品" ids={p.components} />
            {!!consumers.length && (
              <section className={s.relation}>
                <h3>制作デモでの採用先</h3>
                {consumers.map((k) => (
                  <a key={k} className={s.dependency} href={stockLink(k)}>
                    <Box size={15} />
                    <span>
                      {modules[k].name}
                      <code>{k}</code>
                    </span>
                    <ChevronRight size={15} />
                  </a>
                ))}
              </section>
            )}
            {!p.components.length && (
              <p className={s.leaf}>
                <CornerDownRight size={14} />
                子部品のない最小単位です。
              </p>
            )}
            {p.services.length > 0 && (
              <section className={s.relation}>
                <h3>利用する処理</h3>
                {p.services.map((id) => (
                  <a key={id} className={s.source} href={ancestor(id)} target="_blank" rel="noreferrer">
                    {services[id]}
                    <ArrowUpRight size={14} />
                  </a>
                ))}
              </section>
            )}
          </div>
          <section className={s.paper + ' ' + s.origin}>
            <h2>設計の出どころ</h2>
            <p>
              OPEN YARD の{p.origin === 'CourseCompare' ? '午後の特集' : '初期版'}にある「
              {byId(p.origin)!.name}」から切り出しました。
            </p>
            <a href={ancestor(p.origin)} target="_blank" rel="noreferrer">
              分解前の実装
              <ArrowUpRight size={15} />
            </a>
            <h3>参考にした構成・導線</h3>
            {p.source.map((id) => (
              <Citation key={id} id={id} />
            ))}
            <div className={s.pin}>
              v{version} <span>/</span> {revision.slice(0, 7)}
            </div>
          </section>
          <section className={s.paper}>
            <h2>同じカテゴリの部品</h2>
            <Relation title={categories[group]} ids={neighbours.map((n) => n.id)} />
          </section>
        </aside>
      </div>
    </Frame>
  )
}
