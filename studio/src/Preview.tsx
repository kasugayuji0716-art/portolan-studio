import { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Expand,
  Layers3,
  Monitor,
  Smartphone,
  Sparkles,
  MousePointer2,
} from 'lucide-react'
import { pages, assetUrl, parts } from './data'
import { Zoom } from './Shell'
export function Preview({ id }: { id: string }) {
  const page = pages.find((p) => p.id === id) ?? pages[0]
  const [mobile, resize] = useState(false)
  const [zoom, enlarge] = useState(false)
  const src = assetUrl(page.id, mobile)
  return (
    <>
      <div className="titlebar">
        <div>
          <p className="eyebrow">
            <i />
            AIサイト制作事例　/　架空のイベント
          </p>
          <h1>
            OPEN YARD<span>灯町工房開放日</span>
          </h1>
        </div>
        <a className="primary" href={page.url} target="_blank" rel="noreferrer">
          完成サイトを開く
          <ArrowUpRight size={19} />
        </a>
        <p className="hook">
          Astra 6.3 がサイトを設計し、完成後に10個の部品をGitHubに保存。
          <a href="#studio/campaign">追加の依頼</a>で5個を再利用し、コース比較を新設しました。
        </p>
      </div>
      <div className="workspace">
        <div className="preview">
          <div className="toolstrip">
            <nav aria-label="完成ページ">
              {pages.map((p) => (
                <a
                  aria-current={page.id === p.id ? 'page' : undefined}
                  key={p.id}
                  href={'#preview/' + p.id}
                >
                  {p.name}
                </a>
              ))}
            </nav>
            <div className="devices">
              <button
                className="hit"
                aria-label="PCの表示"
                title="PCの表示"
                aria-pressed={!mobile}
                onClick={() => resize(false)}
              >
                <Monitor size={18} />
              </button>
              <button
                className="hit"
                aria-label="スマホの表示"
                title="スマホの表示"
                aria-pressed={mobile}
                onClick={() => resize(true)}
              >
                <Smartphone size={18} />
              </button>
              <i />
              <button
                className="hit"
                aria-label="実画面を拡大"
                title="拡大"
                onClick={() => enlarge(true)}
              >
                <Expand size={17} />
              </button>
            </div>
          </div>
          <div className={'screen ' + (mobile ? 'device-mobile' : 'device-desktop')}>
            <a
              href={page.url}
              target="_blank"
              rel="noreferrer"
              aria-label={page.name + 'を別タブで開く'}
            >
              <img src={src} alt={page.alt} fetchPriority="high" />
            </a>
          </div>
          <div className="captions">
            <span>{mobile ? 'スマホ　390 × 844' : 'PC　1440 × 900'}</span>
            <span>Chrome で撮影した画面</span>
          </div>
        </div>
        <aside className="inspector" aria-label="企画と実装">
          <div className="ins-head">
            <Sparkles size={19} />
            <h2>Astra 6.3 の設計</h2>
          </div>
          <div className="ask">
            <h3>依頼</h3>
            <p>{page.brief}</p>
          </div>
          <div className="choice">
            <h3>{page.title}</h3>
            <p>{page.action}</p>
          </div>
          <div className="ins-links">
            <a href={'#library/' + page.part} className="stock-link">
              <Layers3 size={19} />
              <span>
                {parts.find((p) => p.id === page.part)?.name}
                <small>{page.part}</small>
              </span>
              <ChevronRight size={16} />
            </a>
            <a href={'#studio/' + page.job}>
              設計と検証の記録
              <ArrowRight size={16} />
            </a>
          </div>
          <div className="test">
            <h3>
              <MousePointer2 size={17} />
              試し方
            </h3>
            <p>{page.tip}</p>
            <a className="blue-link" href={page.href} target="_blank" rel="noreferrer">
              {page.try}
              <ArrowUpRight size={16} />
            </a>
          </div>
        </aside>
      </div>
      <section className="about">
        <div>
          <p className="eyebrow">このシステムの役割</p>
          <h2>
            依頼からサイトを作り、
            <br />
            次に使える部品を残す。
          </h2>
        </div>
        <div>
          <p>
            Astra 6.3
            が参考サイトを読み、構成・文章・写真と必要な機能を決めました。完成後、実装をReact部品に分けてGitHubに保存。追加の依頼では、5つの部品を再利用し、予算と時間で比較する機能を増やしました。
          </p>
          <p>
            ここで見られるのは制作ツールの記録と、その出力です。完成サイトは匿名で試せます。画面を開いてもAIは呼び出されません。
          </p>
          <div>
            <a className="blue-link" href="./architecture.html">
              全体の仕組み
              <ArrowRight size={16} />
            </a>
            <a className="blue-link" href="#studio/design">
              AIの実行記録
              <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>
      {zoom && <Zoom src={src} alt={page.alt} onClose={() => enlarge(false)} />}
    </>
  )
}
