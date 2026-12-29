import { HistoryButton } from './History'
import { RecordingData } from './Compare'
import { reviewFor } from '../core/questions'
import {
  Activity,
  ArrowRight,
  Check,
  CheckCheck,
  CircleCheck,
  CircleAlert,
  Download,
  FileJson,
  FlaskConical,
  Monitor,
  Pencil,
  RefreshCw,
  ScanLine,
  Smartphone,
  Wrench,
} from 'lucide-react'
import {
  dependencies,
  devices,
  passed,
  steps,
  widths,
  sourceLabels,
  type Device,
  type Phase,
  type Report,
} from '../core/workflow'
import type { Studio } from './useStudio'

export function ScreenIcon({ device }: { device: Device }) {
  return device === 'desktop' ? <Monitor /> : <Smartphone />
}
export const deviceTitle = { desktop: 'PC', mobile: 'スマホ' }
function Badge({ value }: { value: Phase }) {
  const type =
    value === '完了' ? 'done' : value === '要修正' ? 'error' : value === '待機中' ? 'waiting' : 'ready'
  return <span className={'badge ' + type}>{value}</span>
}

function ButtonMeasure({ result, prior }: { result: Report; prior?: Report }) {
  const button = result.button
  if (!button) return null
  const excess = Math.max(0, button.right - result.width)
  const previous = Math.max(0, (prior?.button?.right ?? 0) - result.width)
  if (!excess && !previous) return null
  const scale = Math.max(result.width, button.right, prior?.button?.right ?? 0)
  const percent = (n: number) => (100 * n) / scale + '%'
  return (
    <div className="bounds" aria-label="スマホのボタン幅の計測">
      <div className="heading">
        <b>画面幅 {result.width} px</b>
        <b className={excess ? 'error' : 'accent'}>
          {excess ? excess + ' px 超過' : '修正後の超過 0 px'}
        </b>
      </div>
      <div className="meter" aria-hidden="true">
        <span className="viewport-limit" style={{ width: percent(result.width) }} />
        <span
          className="button-range"
          style={{ left: percent(button.left), width: percent(button.width) }}
        />
        {excess > 0 && (
          <span
            className="button-excess"
            style={{ left: percent(result.width), width: percent(excess) }}
          />
        )}
      </div>
      <small>
        左端 {button.left} px ・ ボタン幅 {button.width} px ・ 右端 {button.right} px
      </small>
      {previous > 0 && !excess && <p>前の版ではボタンの右端が画面を {previous} px 超えていました。</p>}
    </div>
  )
}

export function Result({ s }: { s: Studio }) {
  return (
    <div className="results">
      {devices.map((d) => {
        const result = s.job.reports[d]
        return (
          <div className="panel" key={d}>
            <div className="heading">
              <h3>
                <ScreenIcon device={d} />
                {deviceTitle[d]} ・ {widths[d]} px
              </h3>
              <Badge value={s.status[d]} />
            </div>
            {result && !s.pending ? (
              <>
                <p>
                  実測幅 {result.contentWidth} px　最小操作高 {result.minTarget} px　{result.duration} ms
                </p>
                {d === 'mobile' && (
                  <ButtonMeasure
                    result={result}
                    prior={s.history[0]?.fault ? s.history[0].reports.mobile : undefined}
                  />
                )}
                {result.issues.length ? (
                  result.issues.map((issue, i) => (
                    <p key={i} className="error">
                      {issue}
                    </p>
                  ))
                ) : (
                  <p className="accent">初期表示・開閉部品{result.expanded}件を開いた状態ともに合格</p>
                )}
              </>
            ) : (
              <p>
                {s.pending
                  ? s.modified
                    ? '部品の編集を反映してください。'
                    : '依頼を反映してください。'
                  : s.job.running
                    ? 'ブラウザで計測中…'
                    : 'まだ検証していません。'}
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}

export function nextText(s: Studio) {
  if (s.modified) return '編集中の部品へ'
  if (s.pending) return '依頼を確認'
  if (s.job.running) return '検証中…'
  if (s.downloadable) return '書き出す'
  if (passed(s.job)) return '内容を承認'
  if (s.job.fault) return '修正して再検証'
  return s.job.attempt ? '検証を再試行' : 'レイアウトを検証'
}
export function CtaIcon({ s }: { s: Studio }) {
  if (s.downloadable) return <Download />
  if (passed(s.job)) return <CheckCheck />
  if (s.job.fault) return <Wrench />
  if (s.job.attempt) return <RefreshCw />
  return <ScanLine />
}
export function Review({ s, returnToBuilder }: { s: Studio; returnToBuilder: () => void }) {
  const { job } = s
  const { fields, questions } = reviewFor(job.brief, job.plan)
  if (s.pending)
    return (
      <div className="prose">
        <p>制作依頼が未反映です。構成を生成するか、元に戻してから検証してください。</p>
        <button className="primary" disabled={s.busy} onClick={returnToBuilder}>
          依頼を確認
          <ArrowRight />
        </button>
      </div>
    )
  return (
    <>
      <p className="muted">
        {job.plan.name}　v{job.revision} ・ {sourceLabels[job.source]} ・ {job.plan.blocks.length} 部品
      </p>
      <Result s={s} />
      {job.fault && (
        <p className="warning">
          再現中の不具合　スマホ用ボタンの最小幅が 430 px
          に固定されています。固定幅を解除した新版で両画面を再検証します。
        </p>
      )}
      {s.downloadable ? (
        <div className="prose">
          <h3 className="accent">
            <CircleCheck />v{job.revision} 承認済み
          </h3>
          <p>
            単独で開ける HTML です。イラストと CSS
            を含み、ネット接続は不要です。検証記録には入力した依頼文が含まれます。
          </p>
          <div className="actions">
            <button className="secondary" onClick={() => s.download(true)}>
              <FileJson />
              記録を保存
            </button>
            <button className="primary" onClick={() => s.download()}>
              <Download />
              HTML を保存
            </button>
          </div>
          {job.exported === job.revision && (
            <p className="accent" role="status">
              HTML のダウンロードを開始しました。
            </p>
          )}
        </div>
      ) : passed(job) ? (
        <div className="prose">
          <div className="final-check">
            <h3>内容の最終確認</h3>
            <p>掲載する値を選ぶと、その部品を編集できます。</p>
            <div className="publish-values">
              {fields.map(({ kind, label, value, requested }) => (
                <button
                  type="button"
                  key={kind}
                  aria-label={label + 'を修正'}
                  onClick={() => {
                    s.setEdit(kind)
                    returnToBuilder()
                  }}
                >
                  <span>{label}</span>
                  <span>
                    {value}
                    {requested && <strong>依頼の指定 ・ {requested}</strong>}
                  </span>
                  <Pencil aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
          {questions.length > 0 && (
            <div className="toverify">
              <b>依頼文から読み取れなかった情報</b>
              <ul>
                {questions.map((question) => (
                  <li key={question}>{question}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="actions">
            <button className="secondary" onClick={returnToBuilder}>
              編集画面へ
            </button>
            <button className="primary" onClick={s.confirm}>
              <Check />v{job.revision} を承認
            </button>
          </div>
        </div>
      ) : (
        <div className="actions">
          {job.fault && (
            <button disabled={s.busy} className="secondary" onClick={() => s.validate()}>
              同じ版で再試行
            </button>
          )}
          <button
            className="primary"
            disabled={s.locked}
            onClick={() => s.validate(job.fault ? 'fix' : 'test')}
          >
            <CtaIcon s={s} />
            {nextText(s)}
          </button>
        </div>
      )}
    </>
  )
}

export function ConsolePage({
  s,
  review,
  history,
  builder,
}: {
  s: Studio
  review: () => void
  history: () => void
  builder: () => void
}) {
  const { job, status } = s
  return (
    <div className="page">
      <div className="pagehead">
        <div>
          <h1>実行コンソール</h1>
          <p>
            {job.plan.name}　v{job.revision} ・ {sourceLabels[job.source]} ・ 検証 {job.attempt} 回
          </p>
        </div>
        <div className="console-actions">
          <HistoryButton s={s} onClick={history} />
          <button
            className="primary"
            disabled={s.busy}
            onClick={
              s.pending
                ? builder
                : () => {
                    if (!passed(job)) s.validate(job.fault ? 'fix' : 'test')
                    else review()
                  }
            }
          >
            <CtaIcon s={s} />
            {nextText(s)}
          </button>
        </div>
      </div>
      <section className="panel pipeline">
        <h2>
          <Activity />
          処理と依存関係
        </h2>
        <div className="steps">
          {steps.map((step, i) => {
            const info = dependencies[step]
            return (
              <div className="step" key={step}>
                <div className="heading">
                  <span>0{i + 1}</span>
                  <Badge value={status[step]} />
                </div>
                <h3>{info.label}</h3>
                <p>
                  {info.needs.length
                    ? '前提 ・ ' + info.needs.map((k) => dependencies[k].label).join('、')
                    : '依頼文とテーマを入力'}
                </p>
              </div>
            )
          })}
        </div>
        <p>
          PC
          とスマホを並行して測定します。両方が同じ版で合格すると承認できます。変更時に古い判定と承認を無効にします。
        </p>
        {job.recording && <RecordingData recording={job.recording} />}
      </section>
      <div className="consolegrid">
        <div>
          <h2>画面ごとの検証結果</h2>
          <p>横方向のはみ出し、操作部分の重なり、高さ 44 px 未満、リンク先の欠落を調べます。</p>
          <Result s={s} />
          <div className="panel reproduce">
            <h3>
              <FlaskConical />
              スマホだけ失敗する例
            </h3>
            <p>
              ボタンに 430 px
              の固定幅を設定した新版を作り、はみ出しを実測します。文面はそのまま残ります。
            </p>
            <div className="actions">
              {job.fault ? (
                <>
                  <button className="secondary" disabled={s.locked} onClick={() => s.validate()}>
                    同じ版で再試行
                  </button>
                  <button className="primary" disabled={s.locked} onClick={() => s.validate('fix')}>
                    修正して再検証
                  </button>
                </>
              ) : (
                <button className="secondary" disabled={s.locked} onClick={() => s.validate('break')}>
                  <CircleAlert />
                  不具合を再現
                </button>
              )}
            </div>
          </div>
        </div>
        <div>
          <h2>
            実行ログ <span className="count">{s.logs.length}</span>
          </h2>
          <ol className="logs panel" aria-live="polite">
            {s.logs.map(({ time, rev, message }, i) => (
              <li key={s.logs.length - i}>
                <time>{time}</time>
                <span>v{rev}</span>
                {message}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
}
