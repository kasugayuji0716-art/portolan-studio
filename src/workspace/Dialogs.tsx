import { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleCheck,
  Copy,
  Download,
  FileJson,
  LoaderCircle,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import type { Actions } from '../App'
import { canExport, devices, differences, passed, labels } from '../core/workflow'
import { model } from '../director/contracts'
import { repo } from '../director/registry'
import { cases, available } from '../director/replay'
import type { Director } from './useDirector'
import { Dialog, save } from './common'
type Props = { d: Director; a: Actions }

export function Help({ close }: { close: () => void }) {
  return (
    <Dialog title="Portolan Studio の使い方" close={close}>
      <div className="prose">
        <p>
          サイトの目的を伝えると、Astra 6.3
          が文章、写真、配色、部品の順番を決めます。人は依頼に合うか確認し、公開する内容を承認します。
        </p>
        <h3>まず試す</h3>
        <ol>
          <li>灯台見学から「親子の合計料金を比べたい」を選択。スマホでは「依頼・生成」を開きます。</li>
          <li>
            新しい料金部品で人数を切り替えます。次に「別の企画でこの部品を使う」を選び、帆船サイトで同じ部品を再利用します。
          </li>
          <li>
            「判断の根拠」で採用理由を、「実行状況」で検証結果を確認。「承認・書き出し」から HTML
            と記録を保存します。
          </li>
        </ol>
        <h3>参考サイトから部品を増やす</h3>
        <p>
          「ライブラリ」の「参考サイトを追加」で自作の見本を読み込むと、構造を抽出して写真教室の設計を試せます。その後、野鳥観察会では同じ部品が再利用されます。
        </p>
        <h3>記録デモと新規依頼</h3>
        <p>
          公開デモは GPT-6.3-Astra
          で事前に作成した設計を再生します。ブラウザは金額の反映、計測と登録を実行します。公開サイトでの新しい推論や依頼の送信は行いません。
        </p>
        <p>
          自由な依頼は、Astra 向けの依頼ファイルを書き出して回答を読み込めます。ローカル版は Codex
          接続にも対応します。利用環境と契約をご確認ください。
        </p>
        <p>
          ストックには検証済みの部品構造をこのブラウザに保存します。依頼と版履歴は再読み込みで消えます。架空の題材だけをお使いください。予約・決済は行いません。
        </p>
        <div className="links">
          <a href="./architecture.html" target="_blank" rel="noreferrer">
            全体図・データフロー
            <ArrowUpRight />
          </a>
          <a href={repo + '#readme'} target="_blank" rel="noreferrer">
            README・手順・画面例
            <ArrowUpRight />
          </a>
        </div>
      </div>
    </Dialog>
  )
}
export function Briefs({ d, a }: Props) {
  return (
    <Dialog wide title="制作依頼を選ぶ" close={() => a.show(null)}>
      <p>選択すると、Astra 6.3 がこの依頼に用意した設計を再生します。現在の版は履歴に残ります。</p>
      <div className="sample-list">
        {cases
          .filter((c) => available(c, d.stock, d.lib.stock))
          .map((example) => (
            <button
              key={example.id}
              disabled={d.busy}
              onClick={() => {
                a.go('builder')
                void d.generate(example)
              }}
            >
              <img src={'./photographs/' + example.photo + '.jpg'} alt="" />
              <span>
                <b>{example.label}</b>
                <small>{example.directive.objective}</small>
              </span>
              <ArrowRight />
            </button>
          ))}
      </div>
    </Dialog>
  )
}
export function Packet({ d, a }: Props) {
  const [answer, input] = useState('')
  const [copied, mark] = useState(false)
  const [consent, agree] = useState(false)
  const [warning, warn] = useState('')
  if (!d.packet) return null
  const close = () => {
    if (d.busy) d.cancel()
    a.show(null)
  }
  const submit = async (text?: string) => {
    if (await d.submit(text)) a.go('builder')
  }
  return (
    <Dialog title="Astra 6.3 に新しい設計を依頼" close={close}>
      <div className="prose">
        <p>
          この依頼には新しい判断が必要です。架空の依頼、利用できる部品、写真の説明、参考構造を1つにまとめました。回答はこの依頼番号と照合します。
        </p>
        <div className="summary">
          <b>依頼 {d.packet.ticket.slice(0, 8)}</b>
          <p>{d.packet.brief}</p>
          {d.packet.source && <p>参照 ・ {d.packet.source.name}</p>}
          <details>
            <summary>渡す内容をすべて確認</summary>
            <pre>{d.prompt}</pre>
          </details>
        </div>
        {d.connection && (
          <div className="bridge">
            <b>{d.connection === 'file' ? 'ローカルのファイル連携' : 'Codex 接続'}</b>
            {d.connection === 'file' ? (
              <p>
                連携を開始すると、作業ディレクトリの .artifacts/astra/{d.packet.ticket}/brief.txt
                に依頼を置き、同じ場所の answer.json を待ちます。
              </p>
            ) : (
              <label>
                <input type="checkbox" checked={consent} onChange={(e) => agree(e.target.checked)} />
                内容を確認し、Codex の {model} に送信する。契約上の利用枠を消費する場合があります。
              </label>
            )}
            <button
              className="primary"
              disabled={d.busy || (d.connection === 'codex' && !consent)}
              onClick={() => submit()}
            >
              <Sparkles />
              {d.connection === 'file' ? '連携を開始' : 'Codex に送信'}
            </button>
          </div>
        )}
        {d.phase === 'waiting' ? (
          <div className="heading">
            <span className="group">
              <LoaderCircle className="spin" />
              Astra の応答を待っています
            </span>
            <button className="link" onClick={d.cancel}>
              キャンセル
            </button>
          </div>
        ) : (
          <>
            <h3>1. 依頼を Astra 6.3 に渡す</h3>
            <p>
              お持ちの GPT-6.3-Astra
              のセッションに、以下の内容を渡してください。ここから自動送信はしません。
            </p>
            <div className="actions start">
              <button
                className="secondary"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(d.prompt)
                    mark(true)
                  } catch {
                    warn('コピーできません。ファイルでお試しください。')
                  }
                }}
              >
                <Copy />
                {copied ? 'コピーしました' : '依頼をコピー'}
              </button>
              <button
                className="secondary"
                onClick={() => save(d.prompt, 'portolan-brief.txt', 'text/plain')}
              >
                <Download />
                依頼を保存
              </button>
            </div>
            <h3>2. 回答を読み込む</h3>
            <input
              aria-label="回答ファイル"
              type="file"
              accept=".json,.txt"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (!file) return
                if (file.size > 90000) {
                  warn('90 KB までの回答を選択してください。')
                  return
                }
                input(await file.text())
                warn('')
              }}
            />
            <textarea
              aria-label="回答JSON"
              placeholder="回答の JSON を貼り付けることもできます"
              rows={3}
              value={answer}
              maxLength={90000}
              onChange={(e) => input(e.target.value)}
            />
          </>
        )}
        {(d.error || warning) && (
          <p role="alert" className="error">
            {d.error || warning}
          </p>
        )}
        {d.phase !== 'waiting' && (
          <button disabled={!answer.trim() || d.busy} className="primary" onClick={() => submit(answer)}>
            回答を検査して生成
            <ArrowRight />
          </button>
        )}
        <a href={repo + '#astra'} rel="noreferrer" target="_blank" className="link">
          接続方法と利用条件
          <ArrowUpRight />
        </a>
      </div>
    </Dialog>
  )
}
export function Review({ d, a }: Props) {
  const job = d.job
  if (!job) return null
  const { directive: plan } = job.result
  return (
    <Dialog title="承認・書き出し" close={() => a.show(null)}>
      <div className="prose">
        <p>
          {plan.project}　v{job.revision} ・ {labels[job.origin]}
        </p>
        <div className="proof-row">
          {devices.map((device) => (
            <div key={device}>
              <CircleCheck /> {device === 'desktop' ? 'PC' : 'スマホ'}　{job.reports[device]?.width} px
            </div>
          ))}
        </div>
        {canExport(job) ? (
          <>
            <h3 className="success">
              <Check />v{job.revision} 承認済み
            </h3>
            <p>
              実写とスタイルを含む単体の HTML です。検証記録には依頼文、AI
              の回答、部品定義、参照元、検証結果が含まれます。
            </p>
            <div className="actions">
              <button className="secondary" onClick={() => d.download('json')}>
                <FileJson />
                記録を保存
              </button>
              <button className="primary" onClick={() => d.download('html')}>
                <Download />
                HTML を保存
              </button>
            </div>
            {job.result.created.length > 0 && (
              <p>
                端末のストックと共有ライブラリは別管理です。共有用には「記録を保存」のファイルを
                <a className="link" href={repo + '#stock'} rel="noreferrer" target="_blank">
                  再検証して候補を作成
                  <ArrowUpRight />
                </a>
                できます。
              </p>
            )}
            {job.exported && <p role="status">HTML のダウンロードを開始しました。</p>}
          </>
        ) : (
          <>
            <div className="summary">
              <b>依頼内容</b>
              <p>{job.request}</p>
            </div>
            <h3>掲載内容の確認</h3>
            <div className="review-list">
              {plan.sections.map((block, i) => (
                <details key={i}>
                  <summary>{block.title}</summary>
                  <p>{block.body}</p>
                  {block.items.map((row, j) => (
                    <p key={j}>
                      <b>{row.label}　</b>
                      {row.text} {row.note}
                    </p>
                  ))}
                </details>
              ))}
            </div>
            <p>
              ボタン「{plan.action}」 ・ {job.result.parts.length} 部品
            </p>
            {plan.checks.length > 0 && (
              <div className="warning">
                {plan.checks.map((q, i) => (
                  <p key={i}>{q}</p>
                ))}
              </div>
            )}
            <div className="actions">
              <button
                className="secondary"
                onClick={() => {
                  d.updateIntent(true)
                  d.change('')
                  a.edit()
                }}
              >
                修正を依頼
              </button>
              <button className="primary" disabled={d.blocked || !passed(job)} onClick={d.confirm}>
                <Check />v{job.revision} を承認
              </button>
            </div>
          </>
        )}
      </div>
    </Dialog>
  )
}
export function History({ d, a }: Props) {
  const [selected, index] = useState(0)
  const old = d.history[selected]
  if (!old || !d.job) return null
  return (
    <Dialog title="版履歴" close={() => a.show(null)}>
      <div className="prose">
        <div className="history-strip">
          {d.history.map((v, i) => (
            <button
              className="secondary"
              key={v.revision}
              aria-pressed={selected === i}
              onClick={() => index(i)}
            >
              v{v.revision}
            </button>
          ))}
        </div>
        <div className="summary">
          <b>
            v{old.revision} ・ {old.result.directive.project} {old.approved ? '（承認済み）' : ''}
          </b>
          <p>{old.request}</p>
          <p>
            現在の v{d.job.revision} との差分　{differences(old, d.job)}
          </p>
        </div>
        <p>
          このタブで直近12版を保持します。復元後は新しい版として両画面を検査し、改めて承認を求めます。
        </p>
        <button
          className="primary"
          disabled={d.blocked}
          onClick={() => {
            void d.restore(old)
            a.go('builder')
          }}
        >
          <RotateCcw />v{old.revision} を復元
        </button>
      </div>
    </Dialog>
  )
}
