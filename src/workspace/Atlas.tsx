import { useEffect, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CodeXml,
  Download,
  Eye,
  FileJson,
  FolderPlus,
  Plus,
  Search,
  ShieldCheck,
} from 'lucide-react'
import type { Actions } from '../App'
import { referenceFromHTML, exampleHTML, sampleURL, sampleBrief } from '../director/reference'
import {
  inspectRecipe,
  type Evidence,
  type Recipe,
  type Section,
  type Result,
} from '../director/contracts'
import { cases, applicable, briefOf, matchRecording, replay } from '../director/replay'
import { bundle } from '../director/render'
import { RegistryLine } from './Trace'
import { Canvas, Dialog, save } from './common'
import type { Director } from './useDirector'

type Props = { d: Director; a: Actions }

function preview(part: Recipe, d: Director): Result {
  const { lib, job } = d
  const reference = d.stock.find((s) => s.recipe.id === part.id)?.source
  const { loop, has } = inspectRecipe(part, lib, reference)
  const possible = cases.find((c) => c.directive.sections.some((s) => s.use === part.id))
  const directive = possible ? replay(matchRecording(briefOf(possible))!, []) : cases[0].directive
  const current = job?.result.directive.sections.find((s) => s.use === part.id)
  const block: Section = current ??
    directive.sections.find((s) => s.use === part.id) ?? {
      use: part.id,
      eyebrow: 'Experience',
      title: part.name,
      body: part.summary,
      reason: '単体表示',
      photo: has('photo') ? 'cape' : undefined,
      items: loop
        ? ['灯台からの眺め', '岬の散策路', '海辺の時間'].map((label, i) => ({
            label,
            text: '構造の確認用に用意した架空の体験です。',
            note: has('note') ? '選択肢 ' + (i + 1) : undefined,
            photo: has('media') ? ['tower', 'shore', 'cliff'][i] : undefined,
          }))
        : [],
    }
  const hero = part.role === 'hero'
  const parts = hero ? [part, lib.stock.find((p) => p.id === 'invitation')!] : [part]
  const sections = hero ? [block, cases[0].directive.sections.at(-1)!] : [block]
  return {
    parts,
    directive: { ...(current && job ? job.result.directive : directive), sections },
    created: [],
    references: [],
    usedStock: [],
  }
}

function Sample({ part, d, full = false }: { part: Recipe; d: Director; full?: boolean }) {
  const [narrow, mode] = useState(() => matchMedia('(max-width:620px)').matches)
  useEffect(() => {
    if (!full) return
    const media = matchMedia('(max-width:620px)')
    const sync = () => mode(media.matches)
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [full])
  const [html, set] = useState('')
  const [error, fail] = useState(false)
  useEffect(() => {
    let keep = true
    void bundle(preview(part, d), d.lib, false, true)
      .then((value) => {
        if (keep) set(value)
      })
      .catch(() => {
        if (keep) fail(true)
      })
    return () => {
      keep = false
    }
  }, [part, d.job?.revision])
  if (error) return <p className="error">見本を読み込めません。再度お試しください。</p>
  return (
    <>
      <div className={full ? 'demo-part' : 'mini'} inert={!full}>
        {html && (
          <Canvas
            html={html}
            width={full ? (narrow ? 390 : 900) : 850}
            height={full ? undefined : 465}
          />
        )}
      </div>
      {full && (
        <div className="actions">
          <button
            className="secondary"
            onClick={() => save(JSON.stringify(part, null, 2), part.id + '.json')}
          >
            <FileJson />
            定義 JSON
          </button>
          <button
            className="secondary"
            disabled={!html}
            onClick={() => save(html, part.id + '.html', 'text/html')}
          >
            <Download />
            部品 HTML を保存
          </button>
        </div>
      )}
    </>
  )
}

function Intake({ d, a, close }: { close: () => void } & Props) {
  const [url, link] = useState('')
  const [html, change] = useState('')
  const [allowed, agree] = useState(false)
  const [candidate, set] = useState<Evidence>()
  const [err, error] = useState('')
  async function inspect() {
    error('')
    set(undefined)
    try {
      set(await referenceFromHTML(url, html))
    } catch (e) {
      error(
        e instanceof Error && e.name === 'Error' ? e.message : '公開URLと部品の範囲を確認してください。',
      )
    }
  }
  return (
    <Dialog title="参考サイトの構造を追加" close={close}>
      <div className="prose">
        <p>
          自作または利用許可のある部品の HTML を貼り付けます。URL
          は出典記録に使います。ブラウザから参照先にアクセスしません。
        </p>
        <div className="actions start">
          <button
            className="secondary"
            onClick={async () => {
              try {
                const snippet = await exampleHTML()
                link(sampleURL)
                change(snippet)
                set(undefined)
                agree(true)
                error('')
              } catch {
                error('見本を開けません。')
              }
            }}
          >
            自作の見本を読み込む
          </button>
          <a className="link" href="./reference.html" target="_blank" rel="noreferrer">
            見本を見る
            <ArrowUpRight />
          </a>
        </div>
        <label>
          出典 URL
          <input
            type="url"
            placeholder="https://example.org/components/..."
            value={url}
            onChange={(e) => {
              link(e.target.value)
              set(undefined)
              agree(false)
            }}
          />
        </label>
        <label>
          部品の HTML
          <textarea
            rows={5}
            maxLength={130000}
            placeholder="対象の section や div など、外側の要素を一つ含めます"
            value={html}
            onChange={(e) => {
              change(e.target.value)
              set(undefined)
              agree(false)
            }}
          />
        </label>
        <label className="check">
          <input type="checkbox" checked={allowed} onChange={(e) => agree(e.target.checked)} />
          この構造を利用する権利があり、機密情報や個人情報を含みません。
        </label>
        <button className="secondary" disabled={!allowed || !url || !html} onClick={inspect}>
          <CodeXml />
          構造を抽出
        </button>
        {err && (
          <p role="alert" className="error">
            {err}
          </p>
        )}
        {candidate && (
          <div className="summary">
            <b>AI に渡す構造</b>
            <pre>{candidate.outline}</pre>
            <p>文章・属性・画像・スクリプトを除外。一般的な列数のヒントのみ残します。</p>
          </div>
        )}
        {!d.pending && candidate?.url === sampleURL && applicable(sampleBrief, d.stock, candidate) && (
          <p>
            <b>この見本を使う依頼</b>
            <br />
            {sampleBrief}
          </p>
        )}
        {candidate && (
          <button
            className="primary"
            disabled={!allowed || d.busy}
            onClick={() => {
              const demo =
                !d.pending && candidate.url === sampleURL && applicable(sampleBrief, d.stock, candidate)
              if (demo) {
                a.go('builder')
                void d.generate(demo.example, true, candidate)
              } else {
                d.attachReference(candidate)
                a.edit()
              }
            }}
          >
            {!d.pending && candidate.url === sampleURL && applicable(sampleBrief, d.stock, candidate)
              ? '写真教室の設計を再生'
              : 'この構造で新しい依頼を書く'}
            <ArrowRight />
          </button>
        )}
      </div>
    </Dialog>
  )
}
export function Atlas({ d, a }: Props) {
  const [mode, tab] = useState<'parts' | 'sources' | 'photos'>(d.pending ? 'sources' : 'parts')
  const [query, search] = useState('')
  const [part, select] = useState<Recipe>()
  const [intake, open] = useState(false)
  const custom = d.stock.map((entry) => entry.recipe)
  const stock = [...custom, ...d.lib.stock]
  const refs = [...d.lib.sources]
  for (const s of d.stock) if (s.source && !refs.some((r) => r.id === s.source?.id)) refs.push(s.source)
  const source = refs.find((r) => r.id === part?.basis)
  const filter = (v: string) => v.toLowerCase().includes(query.toLowerCase().trim())
  const parts = stock.filter((p) =>
    filter([p.name, p.id, p.summary, p.basis, refs.find((r) => r.id === p.basis)?.site].join(' ')),
  )
  const used = (r: Recipe) => d.job?.result.parts.some((p) => r.id === p.id)
  return (
    <div className="page atlas">
      <div className="pagehead">
        <div>
          <h1>コンポーネントライブラリ</h1>
          <p>デザインと配置の正本、Astra が増やした部品、参考元の構造を確認できます。</p>
        </div>
        <button className="primary" disabled={d.busy} onClick={() => open(true)}>
          <Plus />
          参考サイトを追加
        </button>
      </div>
      <div className="library-info">
        <RegistryLine d={d} />
        <span>
          <FolderPlus />
          この端末のストック {custom.length} 件
        </span>
      </div>
      <div className="collection-tools">
        <div className="switch">
          {(
            [
              ['parts', '部品', stock.length],
              ['sources', '参考元', refs.length],
              ['photos', '実写', d.lib.photos.length],
            ] as const
          ).map(([key, title, count]) => (
            <button
              key={key}
              aria-pressed={mode === key}
              onClick={() => {
                tab(key)
                search('')
              }}
            >
              {title} {count}
            </button>
          ))}
        </div>
        <label className="search">
          <Search />
          <input
            type="search"
            aria-label="ライブラリを検索"
            placeholder="部品名や参考元を検索"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
      </div>
      {d.warning && <div className="warning">{d.warning}</div>}
      {mode === 'parts' ? (
        <div className="gallery">
          {parts.map((p) => {
            const added = custom.some((s) => s.id === p.id)
            const ref = refs.find((r) => r.id === p.basis)
            return (
              <section className="panel component" key={p.id}>
                <Sample part={p} d={d} />
                <div className="component-info">
                  <div className="heading">
                    <h2>{p.name}</h2>
                    {used(p) && (
                      <span className="tag">
                        <Check />
                        採用
                      </span>
                    )}
                  </div>
                  <p>{p.summary}</p>
                  <div className="heading">
                    <span className="source-label">
                      {added ? 'ストック ・ ' : ''}
                      {ref?.site ?? (added ? 'Astra 新規' : 'Portolan')}
                    </span>
                    <button
                      className="secondary"
                      aria-label={p.name + 'を試す'}
                      onClick={() => select(p)}
                    >
                      <Eye />
                      試す
                    </button>
                  </div>
                </div>
              </section>
            )
          })}
        </div>
      ) : mode === 'sources' ? (
        <>
          <p className="atlas-note">
            <ShieldCheck />
            公開例から構造を抽出し、独自の部品として設計。参考例だけのものは必要になった時に再構成します。
          </p>
          <div className="gallery">
            {refs
              .filter((r) => filter(r.site + r.name + r.pattern))
              .map((ref) => {
                const sample = cases.find(
                  (c) =>
                    c.sampleReference === ref.id ||
                    c.directive.create.some((add) => add.recipe.basis === ref.id),
                )
                const count = stock.filter((s) => s.basis === ref.id).length
                return (
                  <section className="panel ref-card" key={ref.id}>
                    <div className="heading">
                      <b>{ref.site}</b>
                      <span className="tag quiet">{ref.license}</span>
                    </div>
                    <h2>{ref.name}</h2>
                    <p>{ref.pattern}</p>
                    <button
                      className="link use-source"
                      disabled={d.busy}
                      onClick={() => {
                        d.attachReference(ref)
                        a.edit()
                      }}
                    >
                      この構造を参考に依頼
                      <ArrowRight />
                    </button>
                    <details>
                      <summary>抽出した構造</summary>
                      <pre>{ref.outline}</pre>
                      <small>{ref.signature}</small>
                    </details>
                    <div className="heading">
                      <a href={ref.url} target="_blank" rel="noreferrer" className="link">
                        出典
                        <ArrowUpRight />
                      </a>
                      {sample ? (
                        <button
                          className="secondary"
                          disabled={d.busy || d.pending}
                          onClick={() => {
                            a.go('builder')
                            void d.generate(sample)
                          }}
                        >
                          {count ? '再利用例' : '再構成例'}を開く
                          <ArrowRight />
                        </button>
                      ) : (
                        <small>登録 {count} 件</small>
                      )}
                    </div>
                  </section>
                )
              })}
          </div>
        </>
      ) : (
        <div className="gallery">
          {d.lib.photos
            .filter((p) => filter(p.alt + p.id))
            .map((p) => (
              <div className="panel photo-card" key={p.id}>
                <img src={'./photographs/' + p.id + '.jpg'} alt={p.alt} loading="lazy" />
                <p>{p.alt}</p>
                <a href={p.url} target="_blank" rel="noreferrer" className="link">
                  Pexels ・ {p.id}
                  <ArrowUpRight />
                </a>
              </div>
            ))}
        </div>
      )}
      {mode === 'sources' && !refs.some((r) => filter(r.site + r.name + r.pattern)) && (
        <p>該当する参考元がありません。</p>
      )}
      {mode === 'photos' && !d.lib.photos.some((p) => filter(p.alt + p.id)) && (
        <p>該当する実写がありません。</p>
      )}
      {mode === 'parts' && !parts.length && (
        <p>該当する部品がありません。自由な依頼では、Astra が不足部品の構造を新しく提案できます。</p>
      )}
      {part && (
        <Dialog title={part.name} wide close={() => select(undefined)}>
          <p>
            {part.summary}
            {part.role === 'hero' ? ' ボタンの移動先として申込案内を同梱します。' : ''}
          </p>
          <Sample d={d} part={part} full />
          <details>
            <summary>部品の定義と出典</summary>
            {source && (
              <a className="link" href={source.url} rel="noreferrer" target="_blank">
                {source.site} / {source.name}
                <ArrowUpRight />
              </a>
            )}
            <pre>{JSON.stringify(part, null, 2)}</pre>
          </details>
        </Dialog>
      )}
      {intake && <Intake d={d} a={a} close={() => open(false)} />}
    </div>
  )
}
