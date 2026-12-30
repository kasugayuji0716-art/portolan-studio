import {
  ArrowUpRight,
  Check,
  ChevronRight,
  FileText,
  GitBranch,
  RefreshCw,
  Workflow,
} from 'lucide-react'
import { record, rows, original, direction, extension, source, repo, imageUrl } from './data'
import { Proof } from './Shell'

const information: Record<string, { title: string; file: string; part?: string }> = {
  brief: { title: '「歩いて間に合う」を成功条件に', file: 'works/open-yard/inputs/request.json' },
  design: {
    title: '写真から入り、行ける時間を選ぶ',
    file: 'works/open-yard/inputs/direction.json',
    part: 'Poster',
  },
  facts: { title: '移動時間を推測せずに止める', file: 'works/open-yard/inputs/confirmation.json' },
  draft: { title: '時間が重ならなくても、7分足りない', file: 'registry/v3/plan.ts', part: 'VisitCard' },
  layout: {
    title: 'タブレット幅でリンクが小さくなる',
    file: 'works/open-yard/evidence/before.json',
    part: 'Poster',
  },
  registry: {
    title: '完成してから、10個の部品に分ける',
    file: 'works/open-yard/inputs/division.json',
    part: 'PlanSheet',
  },
  campaign: {
    title: '次の依頼で足りない部品を追加',
    file: 'works/afternoon/answer.json',
    part: 'CourseCompare',
  },
  compare: { title: '組み直した後の表示と操作を比較', file: 'works/open-yard/evidence/roundtrip.json' },
  package: { title: '検査した内容だけを書き出す', file: 'works/approved.json' },
}
function Evidence({ id }: { id: string }) {
  switch (id) {
    case 'brief':
      return (
        <>
          <blockquote>{original.brief}</blockquote>
          <p>
            運営チームと工房、催事はすべて架空です。来場者が二軒目を選び、現地で時刻を確認できるところまでを対象にしました。
          </p>
          <h3>参考にした3ページ</h3>
          {original.references.map((r) => (
            <div key={r.id} className="reference">
              <a href={r.url} target="_blank" rel="noreferrer">
                {r.name}
                <ArrowUpRight size={15} />
              </a>
              <p>{r.observation}</p>
              <p>{r.decision}</p>
            </div>
          ))}
          <p className="footnote">
            参照したのは見せ方や導線です。実装と文章は独自に作成し、写真は別に選びました。
          </p>
        </>
      )
    case 'design':
      return (
        <>
          <p>{direction.art}</p>
          <img
            className="wide-evidence"
            src={imageUrl('Poster')}
            alt="固定した日付と工房の写真を左右に分けたポスター"
          />
          <h3>どこでAIを使ったか</h3>
          <p>
            OPEN YARD の構成、コピー、部品の新設、コードは、制作時の Astra 6.3
            セッションで作成しました。この記録は保存済みの出力から再現しています。
          </p>
          <div className="cli-proof">
            <h3>Codex CLI からの自動生成も検証</h3>
            <p>
              別の架空例で同じモデルを実際に3回呼び出しました。入力、回答、実行時のモデル名照合とハッシュを公開しています。
            </p>
            {['宿のサイトを新規生成', '完成ページの分け方を決定', '別の依頼に部品を再利用'].map(
              (s, i) => (
                <a
                  key={s}
                  href={source(
                    [
                      'editions/kasane/run/receipt.json',
                      'editions/kasane/division/receipt.json',
                      'editions/yoinagi/run/receipt.json',
                    ][i],
                  )}
                >
                  <span>0{i + 1}</span>
                  {s}
                  <ArrowUpRight size={14} />
                </a>
              ),
            )}
            <a href={repo + '/tree/main/editions/yoinagi'}>
              プロンプトと生成物の対応を見る
              <ArrowUpRight size={14} />
            </a>
          </div>
        </>
      )
    case 'facts':
      return (
        <>
          <p>
            初回の運営表では金工からガラス工房までの徒歩時間が空欄でした。空欄を0分と扱うと、来場者に間に合わない回を勧めてしまいます。
          </p>
          <div className="exchange">
            <h3>Astra が残した質問</h3>
            <p>{direction.question.ask}</p>
            <h3>架空の運営チームからの回答</h3>
            <p>運河を渡って徒歩12分。逆方向も同じです。</p>
          </div>
          <p>
            確認済みの区間は変更せず、この1区間だけを補いました。依頼と構成案は再利用し、待機中の組み立て工程を再開しました。
          </p>
          <a className="blue-link" href={source('works/open-yard/inputs/operations.json')}>
            未回答の運営表を見る
            <ArrowUpRight size={16} />
          </a>
        </>
      )
    case 'draft':
      return (
        <>
          <blockquote>{original.revision}</blockquote>
          <p>
            金工の終了からガラスの開始までは5分。歩いて12分なので、到着は10時52分です。先の予定を変えずに参加できる11時30分を提案します。
          </p>
          <div className="evidence-pair">
            <figure>
              <img src={imageUrl('VisitCard')} alt="10時45分は7分不足と表示し、11時30分を提案" />
              <figcaption>① 不足時間と別の候補を表示</figcaption>
            </figure>
            <figure>
              <img src={imageUrl('PlanSheet')} alt="徒歩12分と到着後の余裕38分を表示" />
              <figcaption>② 2軒を保存した見学プラン</figcaption>
            </figure>
          </div>
          <p>
            どんな順で選んでも、予定を時刻順に並べて、前と後の両方を調べます。来場者の端末でTypeScriptが計算し、AIへの送信はありません。
          </p>
          <a className="blue-link" href="./open-yard/#program" target="_blank" rel="noreferrer">
            工房と時間を試す
            <ArrowUpRight size={16} />
          </a>
        </>
      )
    case 'layout':
      return (
        <>
          <p>
            横幅768pxのとき、写真から工房の詳細に進むリンクの高さが、今回の基準44pxに届きませんでした。見出しの大きさはそのままに、押せる領域の最小高を指定しました。
          </p>
          <div className="metrics">
            {[
              ['修正前', record.evidence.cssBefore.toFixed(2)],
              ['検査基準', '44'],
              ['修正後', String(record.evidence.cssAfter)],
            ].map(([s, m]) => (
              <div key={s}>
                {s}
                <strong>
                  {m}
                  <small> px</small>
                </strong>
              </div>
            ))}
          </div>
          <pre>
            <code>{'.oy-lead-tools > a {\n  min-height: 48px;\n}'}</code>
          </pre>
          <p>
            幅320、390、768、1024、1440pxで、横にはみ出す要素、操作領域と重なり、画像とリンクの欠けをChromeで検査しました。
          </p>
          <a className="blue-link" href={source('works/open-yard/evidence/approved-layout.json')}>
            修正後の実測値
            <ArrowUpRight size={15} />
          </a>
        </>
      )
    case 'registry':
      return (
        <>
          <p>
            金工とガラスを選べる状態まで仕上げてから、Astra
            が「単独で何ができるか」で境界を決めました。TypeScriptの構文木から関数を抽出し、依存先、利用ページ、CSSと検証条件を台帳に保存します。
          </p>
          <img
            className="wide-evidence"
            src={imageUrl('MorningWalk')}
            alt="午前のコースでも見学プランを共用"
          />
          <h3>保存したものを本当に使えるか</h3>
          <p>
            基本版の台帳と17ファイルをGitHubから取得し、検査した実装と照合します。午前コースはトップと5部品を共用。予定表の保存方法を揃えたまま、二軒を一括で選ぶ動作を加えました。
          </p>
          <a className="blue-link" href={source('works/open-yard/evidence/github.json')}>
            外部取得の記録
            <ArrowUpRight size={15} />
          </a>
        </>
      )
    case 'campaign':
      return (
        <>
          <blockquote>{extension.brief}</blockquote>
          <p>
            午前コースは固定された一組の紹介です。今回の条件に合わせて、時間と費用を照合し、候補を比較する部品を追加しました。駅との往復時間は含みません。
          </p>
          <img
            className="wide-evidence"
            src={imageUrl('CourseCompare')}
            alt="時刻表から計算した3つの候補"
          />
          <p>
            徒歩が一番短いのはガラスと木工の75分コースです。600円に予算を下げると、活版と陶芸の組が外れます。
          </p>
          <a className="blue-link" href="./open-yard/afternoon/" target="_blank" rel="noreferrer">
            午後の特集を開く
            <ArrowUpRight size={15} />
          </a>
        </>
      )
    case 'compare':
      return (
        <>
          <p>
            分解前の実装と、保存した部品で組み直した実装を、同じChromeで撮影しました。全画面のPNGファイルが一致した組み合わせを示しています。
          </p>
          <table className="matrix">
            <thead>
              <tr>
                <th>画面幅</th>
                <th>本体</th>
                <th>午前</th>
                <th>午後</th>
              </tr>
            </thead>
            <tbody>
              {[320, 390, 768, 1024, 1440].map((w) => (
                <tr key={w}>
                  <th>{w}px</th>
                  {['index', 'guide', 'afternoon'].map((p) => {
                    const row = rows.find((r) => r.width === w && r.page === p)
                    return (
                      <td key={p}>
                        {row && row.png === row.compared[0] && !row.issues.length ? (
                          <Proof>一致</Proof>
                        ) : (
                          '差あり'
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            大きな文字の輪郭が同一ページでもわずかに変わるため、画像の比較ではGPU描画を無効にしました。OSやブラウザが異なる環境間の一致は保証していません。
          </p>
          <a className="blue-link" href={source('works/afternoon/roundtrip.json')}>
            追加分の画像ハッシュ
            <ArrowUpRight size={15} />
          </a>
        </>
      )
    default:
      return (
        <>
          <p>
            実写13点と書体を同梱。制作時に検査した23ファイルを、入力の版とともに承認記録に固定しました。差し替えや不足があれば書き出しを止めます。
          </p>
          <img
            className="wide-evidence"
            src={imageUrl('home-desktop')}
            alt="完成したイベントのトップページ"
          />
          <p>
            公開先はGitHub
            Pagesです。来場者の保存先はブラウザ内で、予約や決済、アカウント登録はありません。書き出した予定表はオフラインで読めます。
          </p>
          <a className="blue-link" href="./architecture.html#tech">
            技術者向けのデータフローを見る
            <ArrowUpRight size={15} />
          </a>
        </>
      )
  }
}
export function Studio({ id }: { id: string }) {
  const jobs = record.jobs
  const job = jobs.find((j) => j.id === id) ?? jobs.find((j) => j.id === 'brief')!
  const index = jobs.indexOf(job)
  const meta = information[job.id]
  const results = record.events.filter(
    (ev) => ev.id === job.id && ['passed', 'failed'].includes(ev.state),
  )
  const blocked = [
    ...new Set(
      record.events
        .filter((ev) => ev.state === 'blocked' && ev.note.split(', ').includes(job.id))
        .map((ev) => ev.id),
    ),
  ]
  const next = jobs[index + 1]
  return (
    <>
      <div className="titlebar inner-title">
        <div>
          <p className="eyebrow">
            <Workflow size={16} />
            OPEN YARD
          </p>
          <h1>制作記録</h1>
        </div>
        <a className="secondary" href="./architecture.html">
          全体の設計図
          <ArrowUpRight size={16} />
        </a>
      </div>
      <div className="record-view panel">
        <aside className="browse">
          <div className="browse-head">
            <h2>工程</h2>
            <span>{jobs.length}件</span>
          </div>
          <label className="select-mobile">
            工程を選択
            <select
              value={job.id}
              onChange={(e) => {
                location.hash = 'studio/' + e.target.value
              }}
            >
              {jobs.map((j, i) => (
                <option key={j.id} value={j.id}>
                  {i + 1}. {j.label}
                  {j.attempts > 1 ? '（再試行）' : ''}
                </option>
              ))}
            </select>
          </label>
          <nav aria-label="工程の履歴">
            {jobs.map((j, i) => (
              <a key={j.id} href={'#studio/' + j.id} aria-current={j.id === job.id ? 'step' : undefined}>
                <em>{String(i + 1).padStart(2, '0')}</em>
                <span>
                  {j.label}
                  {j.attempts > 1 && (
                    <small>
                      <RefreshCw size={12} />
                      再試行後に完了
                    </small>
                  )}
                </span>
                <Check size={15} />
              </a>
            ))}
          </nav>
          <p className="footnote">
            保存済みのAI出力から検証を再実行した記録です。公開画面は閲覧専用です。
          </p>
        </aside>
        <article className="detail">
          <div className="order">
            <span>
              工程 {String(index + 1).padStart(2, '0')} / {String(jobs.length).padStart(2, '0')}
            </span>
            <Proof>完了</Proof>
          </div>
          <h2>{meta.title}</h2>
          <Evidence id={job.id} />
          <div className="next-step">
            <a href={source(meta.file)}>
              <FileText size={16} />
              根拠を見る
              <ArrowUpRight size={14} />
            </a>
            {next ? (
              <a href={'#studio/' + next.id}>
                {next.label}
                <ChevronRight size={16} />
              </a>
            ) : (
              <a href="#preview">
                完成サイトへ
                <ChevronRight size={16} />
              </a>
            )}
          </div>
        </article>
        <aside className="runtime">
          <h2>実行結果</h2>
          {results.map((item) => (
            <div className={'result ' + item.state} key={item.attempt}>
              <h3>
                {item.attempt}回目　{item.state === 'failed' ? '停止' : '完了'}
              </h3>
              <p>{item.note}</p>
            </div>
          ))}
          <h3>
            <GitBranch size={16} />
            前提になる工程
          </h3>
          {job.requires.map((dep) => (
            <a key={dep} href={'#studio/' + dep}>
              {jobs.find((j) => j.id === dep)?.label}
              <ChevronRight size={15} />
            </a>
          ))}
          {!job.requires.length && <p>最初の工程です。</p>}
          {blocked.length > 0 && (
            <>
              <h3>この工程を待った処理</h3>
              {blocked.map((dep) => (
                <a key={dep} href={'#studio/' + dep}>
                  {jobs.find((j) => j.id === dep)?.label}
                  <ChevronRight size={15} />
                </a>
              ))}
            </>
          )}
          {meta.part && (
            <>
              <h3>関連する部品</h3>
              <a href={'#library/' + meta.part}>
                {meta.part}
                <ChevronRight size={15} />
              </a>
            </>
          )}
          <a href={source('works/trace.json')} className="log-link">
            検証ログを開く
            <ArrowUpRight size={16} />
          </a>
        </aside>
      </div>
      <p className="captionline">
        工程の再試行はローカルの検査処理です。AIを再度呼び出す操作はありません。
        <a href="#studio/design">実AIを使った範囲</a>
      </p>
    </>
  )
}
