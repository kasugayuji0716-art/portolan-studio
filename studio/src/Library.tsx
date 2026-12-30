import { useState } from 'react'
import { ArrowUpRight, ChevronRight, Expand, LibraryBig, GitBranch, Box } from 'lucide-react'
import { parts, original, code, entryNames, record, repo, imageUrl } from './data'
import { Zoom } from './Shell'
const reason: Record<string, string> = {
  new: '新しい機能',
  observe: '参考サイトから設計',
  adapt: '既存の設計を応用',
}
const v2: Record<string, string> = {
  'scene-carousel': '時間で巡る表紙',
  'section-navigation': '章別ナビゲーション',
  'visitor-information': '利用条件と補足案内',
  'landscape-introduction': '全景と近景の導入',
  'site-footer': '末尾の案内',
  'paired-comparison': '二項目の比較',
}
const dependencies: Record<string, string> = {
  context: '見学プランの状態',
  plan: '時刻と移動の判定',
  choices: '組み合わせの計算',
  Panel: '詳細パネル',
  Mark: 'イベントのマーク',
}
function Citation({ id }: { id: string }) {
  const ref = original.references.find((item) => item.id === id)
  if (ref)
    return (
      <a href={ref.url} target="_blank" rel="noreferrer">
        {ref.name}
        <ArrowUpRight size={15} />
      </a>
    )
  if (v2[id])
    return (
      <a href={repo + '/blob/main/registry/v2/parts/' + id + '.html'}>
        v2 · {v2[id]}
        <ArrowUpRight size={15} />
      </a>
    )
  return (
    <a href={'#library/' + id}>
      {parts.find((p) => p.id === id)?.name}
      <ChevronRight size={15} />
    </a>
  )
}
export function Library({ id }: { id: string }) {
  const part = parts.find((p) => p.id === id) ?? parts.find((p) => p.id === 'CourseCompare')!
  const [zoom, open] = useState(false)
  const current = part.id === 'CourseCompare'
  const revision = current ? record.registry.supplement.revision : record.registry.base.revision
  const version = current ? 'v3.1' : 'v3'
  return (
    <>
      <div className="titlebar inner-title">
        <div>
          <p className="eyebrow">
            <LibraryBig size={16} />
            OPEN YARD
          </p>
          <h1>
            部品ライブラリ <small>{parts.length}</small>
          </h1>
        </div>
        <a className="secondary" href={repo + '/tree/main/registry'}>
          GitHubの正本
          <ArrowUpRight size={16} />
        </a>
      </div>
      <div className="library-view panel">
        <aside className="browse">
          <div className="browse-head">
            <h2>React 部品</h2>
            <span>全{parts.length}件</span>
          </div>
          <label className="select-mobile">
            表示する部品
            <select
              value={part.id}
              onChange={(e) => {
                location.hash = 'library/' + e.target.value
              }}
            >
              {parts.map((p) => (
                <option value={p.id} key={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <nav aria-label="部品一覧">
            {[parts.at(-1)!, ...parts.slice(0, -1)].map((p) => (
              <a
                key={p.id}
                aria-current={part.id === p.id ? 'page' : undefined}
                href={'#library/' + p.id}
              >
                <Box size={16} />
                <span>
                  {p.name}
                  <small>{p.id}</small>
                </span>
                {p.id === part.id && <ChevronRight size={15} />}
              </a>
            ))}
          </nav>
        </aside>
        <section className="piece">
          <div className="piece-top">
            <div>
              <h2>{part.name}</h2>
              <p>
                {part.id} <span>{version}</span>
              </p>
            </div>
            <button className="hit" onClick={() => open(true)} aria-label="部品を拡大">
              <Expand size={18} />
            </button>
          </div>
          <div className="artboard">
            <button onClick={() => open(true)} aria-label="実画面を拡大">
              <img
                className={
                  ['PlanSheet', 'VisitCard', 'VisitDetails'].includes(part.id) ? 'vertical' : ''
                }
                src={imageUrl(part.id)}
                alt={part.name + 'を使った実画面'}
              />
            </button>
          </div>
          <div className="piece-usage">
            <h3>使用ページ</h3>
            {part.usedBy.map((key) => (
              <a
                key={key}
                href={
                  './open-yard/' +
                  ({ Guide: 'guide/', Campaign: 'afternoon/', Site: '' } as Record<string, string>)[key]
                }
                target="_blank"
                rel="noreferrer"
              >
                {entryNames[key]}
                <ArrowUpRight size={14} />
              </a>
            ))}
          </div>
          {current && (
            <p className="footnote">
              比較部品は午後の特集で新設しました。以前の部品を変更せず、拡張版に保存しています。
            </p>
          )}
        </section>
        <aside className="part-detail">
          <div>
            <p className="kicker">{reason[part.from]}</p>
            <h3>Astra の判断</h3>
            <p>{part.reason}</p>
          </div>
          <div>
            <h3>再利用しても守る動作</h3>
            <p>{part.contract}</p>
          </div>
          <div>
            <h3>設計の参考</h3>
            {part.source.map((s) => (
              <Citation id={s} key={s} />
            ))}
          </div>
          <div>
            <h3>依存する処理と部品</h3>
            {part.needs.map((n) => (
              <a key={n} href={dependencies[n] ? code(n) : '#library/' + n}>
                {dependencies[n] || parts.find((p) => p.id === n)?.name}
                {dependencies[n] ? <ArrowUpRight size={14} /> : <ChevronRight size={14} />}
              </a>
            ))}
          </div>
          <div className="part-source">
            <a href={code(part.id)}>
              <GitBranch size={16} />
              実装を見る
              <ArrowUpRight size={16} />
            </a>
            <small>
              {version} / {revision.slice(0, 8)}
            </small>
          </div>
        </aside>
      </div>
      <p className="captionline">
        制作したサイトから切り出した部品を、実際の画面と合わせて掲載しています。共通の書体・余白・配色は
        <a href={code('Poster').replace('Poster.tsx', 'yard.css')}>同じ版のCSS</a>に保存しています。
      </p>
      {zoom && <Zoom src={imageUrl(part.id)} alt={part.name} onClose={() => open(false)} />}
    </>
  )
}
