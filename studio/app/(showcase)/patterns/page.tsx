import { ArrowUpRight, ArrowRight, ChevronDown, LibraryBig } from 'lucide-react'
import layouts from '../../../../registry/v5/layouts.json'
import { Specimen } from '../../../src/Series/Display'
import specimens from '../../../../works/series/specimens.json'
import { assets } from '../../../../registry/v5/routes'
import { Frame } from '../../../src/Shell'
import { getCase } from '../../../src/seriesData'
import { FocusPart } from '../../../src/Series/FocusPart'
import { home, repo, partUrl, library } from '../../../paths'
import { briefs, keys, pages, type Brand } from '../../../../works/series/briefs'
import { catalog, partsFor, type PartId } from '../../../../registry/v5/catalog'
import { recordOf, hrefFor } from '../../../../registry/v5/routes'
import { portable, traitsFor, inherited } from '../../../../registry/v5/relations'
import { Ornament } from '../../../../registry/v5/Binding'
export const metadata = { title: '部品の組み合わせと利用条件' }
const categories = [
  ['start', '表紙・導入', ['Panorama', 'StillLife', 'Launch', 'Chapter']],
  ['body', '一覧・作品', ['IndexGrid', 'ObjectView', 'Specifications', 'NextWork']],
  ['read', '読み物・補足', ['PhotoEssay', 'Manifesto', 'Questions']],
  ['proof', '体験・手順', ['Desk', 'Method']],
  ['rates', '料金・比較', ['Estimator', 'PlanTable']],
  ['exit', 'ページ間の移動', ['Door']],
] as const satisfies readonly (readonly [string, string, readonly PartId[]])[]
function useCases(id: string) {
  return keys.flatMap((key) => {
    const { design } = getCase(key)
    return pages.flatMap((p) => {
      const rows = design[p].blocks
      const uses = rows.filter((b) => b.part === id || partsFor(b.part).includes(id))
      return uses.length
        ? [
            {
              url: hrefFor(key, p, p === 'detail' ? design.items[0]?.id : undefined),
              name: briefs[key].name + '　' + briefs[key].routes[p].title,
              blocks: uses.map((u) => u.part).join('、'),
            },
          ]
        : []
    })
  })
}
function Uses({ id }: { id: string }) {
  const list = useCases(id)
  const sample = specimens.samples.find((s) => s.id === id)
  return (
    <div className="ss-uses">
      {sample && <Specimen id={id} name={id} width={sample.width} height={sample.height} />}
      <h3>採用先</h3>
      {list.length ? (
        list.map((u) => (
          <a key={u.url} href={u.url} target="_blank" rel="noreferrer">
            {u.name}
            <ArrowUpRight size={14} />
          </a>
        ))
      ) : (
        <p>今回の採用はありません。</p>
      )}
    </div>
  )
}
function Links({ parts }: { parts: string[] }) {
  return (
    <div className="ss-links">
      {parts.map((id) => (
        <a key={id} href={portable.includes(id) ? partUrl(id) : '#' + id}>
          {id}
        </a>
      ))}
    </div>
  )
}
function Examples() {
  const explanations = {
    sen: '建物の用途を選ぶ',
    tohaku: '器の使い道を選ぶ',
    cuepin: 'ポスターの版を選ぶ',
  }
  return (
    <section className="ss-plate" id="contexts">
      <h2>ひとつの部品、3つの使い方</h2>
      <p>
        同じ選択ボタンをスマホ幅で撮影しました。選択を伝える仕組みは共通です。色や角の丸みは親のスタイル、押した後の動きは各画面が決めます。
      </p>
      <div className="ss-contexts">
        {keys.map((k) => {
          const sample = specimens.samples.find((s) => s.id === 'ChoiceGroup-' + k)!
          return (
            <a
              key={k}
              href={home + sample.route + (k === 'cuepin' ? '' : '#collection')}
              target="_blank"
              rel="noreferrer"
            >
              <span>
                <b>{briefs[k].name}</b>
                <ArrowUpRight size={16} />
              </span>
              <span className={'ss-choice-sample sample-' + k}>
                <img
                  src={assets + 'specimens/' + sample.id + '.jpg'}
                  alt={explanations[k] + '選択ボタンの実画面'}
                  width={sample.width}
                  height={sample.height}
                />
              </span>
              <span>{explanations[k]}</span>
            </a>
          )
        })}
      </div>
      <a className="ss-file" href="#ChoiceGroup">
        ChoiceGroup の使い方・配置条件 <ArrowRight size={15} />
      </a>
    </section>
  )
}
function Layouts() {
  const example = layouts['ObjectView.Specifications.NextWork']
  return (
    <section className="ss-plate" id="layouts">
      <h2>2つの題材、同じ順序</h2>
      <p>
        建築も陶器も、詳しく見るときの順序は「全体を見る」「素材と寸法を知る」「次の作品へ」。構成を共通にして、被写体に合わせて写真と文字の位置を変えています。
      </p>
      <div className="ss-shared">
        {example.instances.map((instance) => {
          const k = instance.brand as Brand
          const sample = specimens.samples.find(
            (s) => s.id === (k === 'sen' ? 'ObjectView' : 'ObjectView-tohaku'),
          )!
          return (
            <div key={k}>
              <Specimen
                id={sample.id}
                name={briefs[k].name + ' 作品の肖像'}
                width={sample.width}
                height={sample.height}
              />
              <a href={home + sample.route} target="_blank" rel="noreferrer">
                <b>{briefs[k].name}</b>
                <ArrowUpRight size={16} />
              </a>
              <p>
                {k === 'sen'
                  ? '題の下に横長の写真。周囲の風景まで広く見せ、次の作品は名前で案内します。'
                  : '縦長の写真に価格としおりを並べ、次の作品も形で選べるようにしました。'}
              </p>
              <ol>
                {example.parts.map((part, i) => (
                  <li key={part}>
                    <a href={'#' + part}>
                      {catalog[part as PartId].name}
                      <code>{instance.variants[i]}</code>
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          )
        })}
      </div>
      <a className="ss-file" href={repo + '/blob/main/registry/v5/layouts.json'}>
        全{Object.keys(layouts).length}通りの構成を保存した台帳 <ArrowUpRight size={15} />
      </a>
    </section>
  )
}
function Pattern({ id }: { id: PartId }) {
  const r = catalog[id]
  const sample = specimens.samples.find((s) => s.id === id)
  return (
    <details className="ss-pattern" id={id}>
      <summary className="ss-illustrated">
        {sample ? (
          <img
            src={assets + 'specimens/' + sample.id + '.jpg'}
            alt=""
            width={sample.width}
            height={sample.height}
            loading="lazy"
          />
        ) : (
          <span className="ss-unused">未採用</span>
        )}
        <b>{r.name}</b>
        <code>{id}</code>
        <span>{r.expression}</span>
        <ChevronDown size={18} />
      </summary>
      <div className="ss-fields">
        <div>
          <h3>配置の条件</h3>
          <p>{r.condition}</p>
          <p>配置　{{ lead: '先頭に1つ', body: '本文', exit: '末尾' }[r.slot]}</p>
          <p>視覚的な強さ　{['', '控えめ', '中程度', '主役'][r.weight]}</p>
          <p>表現の種類　{r.variants.join(' / ')}</p>
          {r.prefer.length > 0 && (
            <>
              <h3>後に置きやすい部品</h3>
              <Links parts={r.prefer} />
            </>
          )}
          {r.avoid.length > 0 && (
            <>
              <h3>隣接を避ける部品</h3>
              <Links parts={r.avoid} />
            </>
          )}
          {r.children.length > 0 && (
            <>
              <h3>中で使う部品</h3>
              <Links parts={r.children} />
            </>
          )}
        </div>
        <Uses id={id} />
      </div>
    </details>
  )
}
export default function Page() {
  return (
    <Frame view="patterns">
      <div className="series ss-parts">
        <FocusPart />
        <div className="ss-page-heading">
          <div>
            <p className="ss-eyebrow">
              <LibraryBig size={16} />
              部品ライブラリ　/　v5
            </p>
            <h1>部品の組み合わせ</h1>
          </div>
          <a className="ss-outline" href={library}>
            元の43部品と動作見本 <ArrowRight size={16} />
          </a>
        </div>
        <p className="ss-lede">
          Astraが選ぶ16種類のセクションと、3案件から登録した組版部品です。名前を開くと、前後の相性、必要な親要素、実際の採用先を確認できます。
        </p>
        <nav className="ss-anchors" aria-label="部品の種類">
          {[
            ['contexts', '使用例'],
            ['layouts', 'ページ構成'],
            ...categories.map(([id, name]) => [id, name]),
            ['motifs', '組版'],
            ['base', '共通部品'],
          ].map(([id, name]) => (
            <a href={'#' + id} key={id}>
              {name}
            </a>
          ))}
        </nav>
        <Examples />
        <Layouts />
        <section className="ss-plate" id="motifs">
          <h2>3案件から登録した組版部品</h2>
          <div className="ss-motifs">
            {keys.map((k) => {
              const { design } = getCase(k)
              const { signature: r } = design.brand
              return (
                <article key={k} id={r.id}>
                  <div className={'ss-symbol symbol-' + k}>
                    <Ornament
                      recipe={r}
                      name={briefs[k].name}
                      label={design.home.blocks[0].english}
                      total={briefs[k].items.length || 3}
                      number={1}
                    />
                  </div>
                  <div>
                    <code>{r.id}</code>
                    <h3>{r.name}</h3>
                    <p>{r.reason}</p>
                    <p>{r.check}</p>
                    <a className="ss-file" href={recordOf(k)}>
                      {briefs[k].name} の制作記録 <ArrowRight size={15} />
                    </a>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
        {categories.map(([anchor, label, pos]) => (
          <section className="ss-plate" id={anchor} key={anchor}>
            <h2>{label}</h2>
            <div>
              {pos.map((id) => (
                <Pattern key={id} id={id} />
              ))}
            </div>
          </section>
        ))}
        <section className="ss-plate" id="base">
          <h2>共通部品と必要な条件</h2>
          <p>
            8点はOPEN
            YARDの実装をそのまま読み込み、必要な枠とスタイルを合わせて使えます。残る35点は工房のデータや画面構成に依存するため、案件をまたぐ候補から外しています。
          </p>
          <div>
            <details className="ss-pattern" id="PinBoard">
              <summary>
                <b>位置付きの指摘</b>
                <code>PinBoard</code>
                <span>製品画面と校正画面の共通部品</span>
                <ChevronDown size={18} />
              </summary>
              <div className="ss-fields">
                <div>
                  <h3>配置の条件</h3>
                  <p>
                    ポスターと同じ縦横比でピンを配置し、指摘番号を維持する。操作とポップアップを重ねない。
                  </p>
                  <Links parts={['IconButton']} />
                </div>
                <Uses id="PinBoard" />
              </div>
            </details>
            {portable.map((id) => {
              const p = traitsFor(id)
              const part = inherited.find((i) => i.id === id)!
              return (
                <details className="ss-pattern" key={id} id={id}>
                  <summary>
                    <b>{part.name}</b>
                    <code>{id}</code>
                    <span>
                      {p.role}　/　{p.expression}
                    </span>
                    <ChevronDown size={18} />
                  </summary>
                  <div className="ss-fields">
                    <div>
                      <h3>必要な親要素・スタイル</h3>
                      <p>{p.host}</p>
                      <h3>避けたいこと</h3>
                      <p>{p.avoid}</p>
                      <a className="ss-file" href={partUrl(id)}>
                        実画面とTypeScriptの型 <ArrowRight size={15} />
                      </a>
                    </div>
                    <Uses id={id} />
                  </div>
                </details>
              )
            })}
          </div>
        </section>
        <div className="ss-docs">
          <a className="ss-file" href={repo + '/tree/main/registry/v5'}>
            部品の実装 <ArrowUpRight size={15} />
          </a>
          <a className="ss-file" href={home + 'composition.html#data'}>
            データの流れ <ArrowRight size={15} />
          </a>
        </div>
      </div>
    </Frame>
  )
}
