import { ArrowRight, ArrowUpRight, Layers3, LayoutGrid, Network, FileCode2 } from 'lucide-react'
import { keys, briefs, pages, type Brand } from '../../../works/series/briefs'
import { catalog, partsFor } from '../../../registry/v5/catalog'
import { portable } from '../../../registry/v5/relations'
import { addresses, assets, baseOf, hrefFor, recordOf } from '../../../registry/v5/routes'
import { getCase } from '../seriesData'
import { Frame } from '../Shell'
import { Compare, Selection } from './Display'
import { home, repo, partUrl, library } from '../../paths'

const tasks: Record<Brand, string> = {
  sen: '建築写真を送り、住宅と文化施設を絞り込んで、窓や軒の設計意図を読む。',
  tohaku: '暮らしの写真から器を選び、容量や手ざわりを確かめて候補を保存する。',
  cuepin: '写真に届いた指摘を開き、修正版を承認して記録を保存。人数別の料金も試算できる。',
}
export const patterns = home + 'patterns/'
export function History() {
  const cards = keys.map((brand) => ({
    brand,
    adopt: getCase(brand).review.adopt,
    task: tasks[brand],
    count: addresses().filter((a) => a.brand === brand).length,
  }))
  return (
    <div className="series ss-home">
      <Selection cards={cards} />
      <p className="ss-smallnote">
        閲覧中にAIは呼び出しません。登録不要の完成例と、
        <a className="ss-file" href={home + '#preview/home'}>
          工房見学の初期デモ <ArrowRight size={15} />
        </a>
        を試せます。
      </p>
      <section className="ss-index">
        <h2>仕組みをたどる</h2>
        <div>
          {[
            [Layers3, '部品の組み合わせ', '役割と相性、組み合わせの条件と使用例。', patterns],
            [
              Network,
              '生成から公開まで',
              'Astraの判断とコードで守る条件を、設計図で確認。',
              home + 'composition.html',
            ],
            [FileCode2, '実装と再現手順', '実回答、検証結果、ローカルでの再構成。', repo + '#readme'],
            [
              LayoutGrid,
              '検査で止まった工程を追う',
              '工房見学の制作記録。依存関係と修正後の再検査。',
              home + 'record/layout/',
            ],
          ].map(([Icon, label, copy, url]) => (
            <a key={String(label)} href={String(url)}>
              <Icon size={21} />
              <span>
                <b>{String(label)}</b>
                <small>{String(copy)}</small>
              </span>
              <ArrowRight size={18} />
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}
export function Switcher({ brand }: { brand: Brand }) {
  return (
    <nav aria-label="案件を選ぶ" className="ss-nav">
      {keys.map((k) => (
        <a key={k} aria-current={k === brand ? 'page' : undefined} href={recordOf(k)}>
          {briefs[k].name}
        </a>
      ))}
      <a href={home + 'record/brief/'}>OPEN YARD</a>
    </nav>
  )
}
const yarn = (key: string, filename: string) => repo + '/blob/main/works/series/' + key + '/' + filename
export function Case({ brand }: { brand: Brand }) {
  const example = getCase(brand)
  const { design, review, log } = example
  const { signature, visitor, consistent, exception } = design.brand
  const request = briefs[brand]
  const ids = [...new Set(pages.flatMap((p) => design[p].blocks.map((b) => b.part)))]
  const reused = [...new Set(ids.flatMap(partsFor).filter((id) => portable.includes(id)))]
  const duration = Math.round((Date.parse(log.completedAt) - Date.parse(log.startedAt)) / 1000)
  return (
    <Frame view="design">
      <div className="series ss-case">
        <Switcher brand={brand} />
        <div className="ss-page-heading">
          <div>
            <p className="ss-eyebrow">{request.sector}　/　制作記録</p>
            <h1>
              {request.name}
              <small>{request.jp}</small>
            </h1>
          </div>
          <a className="ss-open" href={baseOf(brand)} target="_blank" rel="noreferrer">
            サイトを開く <ArrowUpRight size={17} />
          </a>
        </div>
        <Compare
          brand={brand}
          study={{
            original: example.original,
            alternate: example.alternate,
            review,
            comparisons: example.comparisons,
          }}
        />
        <div className="ss-detail-grid">
          <section className="ss-box">
            <div className="ss-sub">
              <b>01</b>依頼と方針
            </div>
            <h2>訪問者は何を決めたいか</h2>
            <blockquote>{request.request}</blockquote>
            <p>{visitor}</p>
            <h3>デザインの方針</h3>
            <p>{design.brand.art}</p>
            <h3>揃えるところ</h3>
            <p>{consistent}</p>
            <h3>変化をつけるところ</h3>
            <p>{exception}</p>
            <a className="ss-file" href={repo + '/blob/main/works/series/briefs.ts'}>
              架空の依頼と原票 <ArrowUpRight size={15} />
            </a>
          </section>
          <section className="ss-box">
            <div className="ss-sub">
              <b>02</b>参考サイトと実写
            </div>
            <h2>何を参考にしたか</h2>
            {request.references.map((ref) => (
              <div key={ref.id} className="ss-ref">
                <a href={ref.url} target="_blank" rel="noreferrer">
                  {ref.name}
                  <ArrowUpRight size={15} />
                </a>
                <p>{ref.note}</p>
                <p>{design.references.find((v) => v.id === ref.id)?.change}</p>
              </div>
            ))}
            <a className="ss-file" href={repo + '/blob/main/works/series/photography.json'}>
              実写の出典 <ArrowUpRight size={15} />
            </a>
          </section>
          <section className="ss-box ss-span">
            <div className="ss-sub">
              <b>03</b>構成と依存関係
            </div>
            <h2>ページ別の部品と順序</h2>
            <div className="ss-routes">
              {pages.map((p) => (
                <div key={p}>
                  <a
                    className="ss-route"
                    href={hrefFor(brand, p, p === 'detail' ? design.items[0]?.id : undefined)}
                  >
                    {request.routes[p].title}
                    <ArrowUpRight size={16} />
                  </a>
                  <p>{design[p].intent}</p>
                  <ol>
                    {design[p].blocks.map((block, i) => (
                      <li key={block.part}>
                        <a href={patterns + '#' + block.part}>
                          <small>0{i + 1}</small>
                          {catalog[block.part].name}
                          <ArrowRight size={15} />
                        </a>
                        <p>{block.reason}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
            {design.items.length > 0 && (
              <div className="ss-reuse">
                <h3>個別のページ</h3>
                {design.items.map((item) => (
                  <a key={item.id} href={hrefFor(brand, 'detail', item.id)}>
                    {request.items.find((i) => i.id === item.id)?.name} <ArrowUpRight size={13} />
                  </a>
                ))}
              </div>
            )}
            <div className="ss-reuse">
              <h3>OPEN YARDの共通部品</h3>
              {reused.map((id) => (
                <a key={id} href={partUrl(id)}>
                  {id}
                </a>
              ))}
            </div>
          </section>
          <section className="ss-box">
            <div className="ss-sub">
              <b>04</b>生成した部品
            </div>
            <h2>{signature.name}</h2>
            <code>{signature.id}</code>
            <p>{signature.reason}</p>
            <h3>使うための条件</h3>
            <p>{signature.check}</p>
            <a className="ss-file" href={patterns + '#' + signature.id}>
              組版部品の登録内容 <ArrowRight size={15} />
            </a>
          </section>
          <section className="ss-box">
            <div className="ss-sub">
              <b>05</b>画面比較と修正
            </div>
            <h2>最初の案から変えたこと</h2>
            <p>{design.alternative.hypothesis}</p>
            {example.conflicts.length > 0 && (
              <div className="ss-retry">
                <h3>写真の重複を解消</h3>
                <p>
                  表紙を{review.adopt}
                  案に替えると、後半の読み物でも同じ写真が使われます。重複した写真と文章を変更して、選んだ構成を再検査しました。
                </p>
                <div>
                  {review.adjustments
                    .filter((a) => a.field === 'image')
                    .map((a) => (
                      <div key={a.part}>
                        {[a.was, a.set].map((v, i) => (
                          <figure key={v}>
                            <img
                              src={assets + 'media/' + v + '.webp'}
                              alt={i ? '作業棚に重ねた器' : '棚の中に並ぶ大小の器'}
                              loading="lazy"
                            />
                            <figcaption>{i ? '変更後' : '変更前'}</figcaption>
                          </figure>
                        ))}
                      </div>
                    ))}
                </div>
              </div>
            )}
            <ul className="ss-changes">
              {review.fixes.map((s) => (
                <li key={s}>{s}</li>
              ))}
              {review.adjustments
                .filter((a) => a.field === 'image')
                .map((a) => (
                  <li key={a.part}>{a.why}</li>
                ))}
            </ul>
            <a className="ss-file" href={yarn(brand, 'review.json')}>
              判断と変更差分 <ArrowUpRight size={15} />
            </a>
          </section>
          <section className="ss-box ss-span">
            <div className="ss-sub">
              <b>06</b>再現と検証
            </div>
            <h2>AIをどこで使ったか</h2>
            <p>
              個人用Codex CLIでAstra 6.3を1回実行。{duration}
              秒で、2案の表紙、下層ページの構成、原稿、写真の指定、組版の定義を受け取りました。制作中のAstraセッションで実装し、Chromeの画像を見比べて調整しています。所要時間はCLIの応答だけを計測しています。
            </p>
            <div className="ss-receipt">
              <code>gpt-6.3-astra</code>
              <span>実写・見本 {log.images instanceof Array ? log.images.length : 0}点</span>
              <span>比較した幅 320 / 390 / 768 / 1024 / 1440px</span>
            </div>
            <ol className="ss-states" aria-label="制作の処理状況">
              <li>
                <b>生成済み</b>
                <span>実行記録と画像を照合</span>
              </li>
              <li>
                <b>検査済み</b>
                <span>目的・順序・依存関係</span>
              </li>
              <li>
                <b>{example.conflicts.length ? '修正後に再検査' : '比較済み'}</b>
                <span>2案を5画面幅で計測</span>
              </li>
              <li>
                <b>登録済み</b>
                <span>{signature.id}</span>
              </li>
              <li>
                <b>再構成済み</b>
                <span>保存した構成と採用案が一致</span>
              </li>
            </ol>
            <div className="ss-docs">
              <a className="ss-file" href={yarn(brand, 'answer.json')}>
                元の回答 <ArrowUpRight size={15} />
              </a>
              <a className="ss-file" href={yarn(brand, 'receipt.json')}>
                実行記録 <ArrowUpRight size={15} />
              </a>
              <a className="ss-file" href={yarn(brand, 'comparison.json')}>
                画面の測定値 <ArrowUpRight size={15} />
              </a>
              <a className="ss-file" href={repo + '/blob/main/works/series/verification.json'}>
                公開前の表示検査 <ArrowUpRight size={15} />
              </a>
              <a className="ss-file" href={home + 'composition.html'}>
                全体の設計図 <ArrowRight size={15} />
              </a>
              <a className="ss-file" href={library}>
                カテゴリ別の部品集 <ArrowRight size={15} />
              </a>
            </div>
          </section>
        </div>
      </div>
    </Frame>
  )
}
