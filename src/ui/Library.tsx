import { useState } from 'react'
import { Check, CodeXml, Eye, Pencil, Plus, Search } from 'lucide-react'
import { library } from '../core/catalog'
import { defaultBlock } from '../core/planner'
import { documentFor } from '../core/render'
import { kinds, type Kind } from '../core/model'
import { Canvas, Dialog, PartIcon } from './parts'
import { saveFile, type Studio } from './useStudio'
export function Library({ s, builder }: { s: Studio; builder: () => void }) {
  const [query, search] = useState('')
  const [selected, select] = useState<Kind>()
  const { plan, brief } = s.job
  const list = kinds.filter((k) =>
    Object.values(library[k]).concat(k).join(' ').toLowerCase().includes(query.toLowerCase().trim()),
  )
  function sample(kind: Kind) {
    const block = plan.blocks.find((b) => b.kind === kind) ?? defaultBlock(kind, brief)
    return documentFor(
      { ...plan, blocks: kind === 'cta' ? [block] : [block, plan.blocks.at(-1)!] },
      false,
      kind,
    )
  }
  function usePart(kind: Kind, used: boolean) {
    if (used) s.setEdit(kind)
    else s.add(kind)
    builder()
  }
  return (
    <div className="page">
      <div className="pagehead">
        <div>
          <h1>コンポーネントライブラリ</h1>
          <p>現在のテーマで動きを試し、ページに追加できます。単体の HTML としても再利用できます。</p>
        </div>
        <label className="search">
          <Search />
          <input
            type="search"
            aria-label="部品を検索"
            placeholder="用途や部品名を検索"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
      </div>
      {s.pending && <p className="warning">編集中の依頼を反映すると、追加と編集ができます。</p>}
      <div className="gallery">
        {list.map((k) => {
          const { name, description } = library[k]
          const used = plan.blocks.some((b) => b.kind === k)
          return (
            <section className="panel component" key={k}>
              <div className="mini" inert>
                <Canvas html={sample(k)} width={1000} height={430} />
              </div>
              <div className="componentinfo">
                <div className="heading">
                  <h2>
                    <PartIcon kind={k} />
                    {name}
                  </h2>
                  {used && (
                    <span className="badge done">
                      <Check />
                      使用中
                    </span>
                  )}
                </div>
                <p>{description}</p>
                <div className="actions">
                  <button className="secondary" onClick={() => select(k)}>
                    <Eye />
                    試す
                  </button>
                  <button
                    className={used ? 'secondary' : 'primary'}
                    disabled={s.locked}
                    onClick={() => usePart(k, used)}
                  >
                    {used ? (
                      <>
                        <Pencil />
                        編集
                      </>
                    ) : (
                      <>
                        <Plus />
                        追加
                      </>
                    )}
                  </button>
                </div>
              </div>
            </section>
          )
        })}
      </div>
      {!list.length && <p>該当する部品がありません。別の言葉で検索してください。</p>}
      {selected && (
        <Dialog wide title={library[selected].name + 'のプレビュー'} close={() => select(undefined)}>
          <div className="demo-part">
            <Canvas width={780} html={sample(selected)} />
          </div>
          <p>
            {selected === 'hero'
              ? 'ボタンの移動先として申込・予約部品を同梱します。'
              : '現在の文面・配色を含む単体の見本です。'}{' '}
            ページ全体の承認・書き出しはビルダーで行います。
          </p>
          <div className="actions">
            <button
              className="secondary"
              onClick={() => saveFile(sample(selected), 'part-' + selected + '.html')}
            >
              <CodeXml />
              部品 HTML を保存
            </button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
