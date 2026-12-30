import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  FileJson,
  History,
  Monitor,
  RotateCcw,
  ScanLine,
  Smartphone,
  Wrench,
} from 'lucide-react'
import type { Actions } from '../App'
import { canExport, devices, labels, passed, steps, widths } from '../core/workflow'
import { registryURL, repo } from '../director/registry'
import type { Director } from './useDirector'
type Props = { d: Director; a: Actions }
export function RegistryLine({ d }: { d: Director }) {
  return (
    <div className="registry-line">
      <span>部品台帳 v{d.lib.version}</span>
      <span>
        {d.lib.delivery === 'external'
          ? 'GitHub の正本と照合済み'
          : d.lib.delivery === 'snapshot'
            ? '同一版の控えを利用'
            : 'ローカル版'}
      </span>
      <a
        className="link"
        href={d.lib.delivery === 'local' ? './registry/v1/library.json' : registryURL + 'library.json'}
        target="_blank"
        rel="noreferrer"
      >
        定義 JSON
        <ArrowUpRight />
      </a>
    </div>
  )
}
function Next({ d, a }: Props) {
  const job = d.job
  if (!job) return null
  return (
    <button
      className="primary"
      disabled={d.busy}
      onClick={() => {
        if (d.pending || d.error) a.edit()
        else if (passed(job)) a.show('review')
        else a.go('console')
      }}
    >
      {d.busy
        ? '処理中'
        : d.pending || d.error
          ? '依頼を確認'
          : !passed(job)
            ? '検証結果へ'
            : job.approved
              ? '書き出す'
              : '承認・書き出し'}
      <ArrowRight />
    </button>
  )
}
export function Decisions({ d, a }: Props) {
  const job = d.job
  if (!job) return <p className="page">設計を準備しています。</p>
  const { result } = job
  const { directive: plan } = result
  const colors = d.lib.palettes.find((p) => p.id === plan.palette)!
  const actual = plan.sections[0]
  return (
    <div className="page trace">
      <div className="pagehead">
        <div>
          <h1>判断の根拠</h1>
          <p>
            {plan.project} ・ v{job.revision} ・ Astra 6.3 / {labels[job.origin]}
          </p>
        </div>
        <Next d={d} a={a} />
      </div>
      <div className="rationale">
        <div className="panel story-head">
          <div className="eyeline">01　制作依頼</div>
          <p>{job.request}</p>
          <h2>このページの目的</h2>
          <p>{plan.objective}</p>
        </div>
        <div className="panel art-direction">
          <img
            src={'./photographs/' + actual.photo + '.jpg'}
            alt={d.lib.photos.find((p) => p.id === actual.photo)?.alt}
          />
          <div>
            <div className="eyeline">02　デザイン</div>
            <h2>
              {colors.name}{' '}
              <span className="swatches">
                {[colors.ink, colors.brand, colors.accent, colors.tint].map((c) => (
                  <i key={c} style={{ background: c }} />
                ))}
              </span>
            </h2>
            <p>{plan.design}</p>
            <p>{plan.imagery}</p>
          </div>
        </div>
      </div>
      <section className="panel choices-list">
        <div className="heading">
          <h2>03　構成と部品の選択</h2>
          <button className="link" onClick={() => a.go('library')}>
            部品の一覧
            <ArrowRight />
          </button>
        </div>
        <RegistryLine d={d} />
        {result.parts.map((part, i) => {
          const ref = result.references.find((r) => r.id === part.basis)
          const delta = plan.create.find((c) => c.recipe.id === part.id)
          const saved = result.usedStock.includes(part.id)
          return (
            <article className="decision" key={i}>
              <div>
                <strong>
                  {String(i + 1).padStart(2, '0')}　{part.name}
                </strong>
                <small>{part.id}</small>
              </div>
              <div>
                <span className={'tag ' + (delta && !saved ? 'added' : '')}>
                  {saved
                    ? 'ストックから再利用'
                    : delta
                      ? ref
                        ? '参考から再構成'
                        : '新規設計'
                      : '正本を採用'}
                </span>
                <p>{plan.sections[i].reason}</p>
                {delta && (
                  <p className="gap">
                    <b>既存部品で足りない点</b>　{delta.gap}
                  </p>
                )}
                {ref && (
                  <a className="link" href={ref.url} rel="noreferrer" target="_blank">
                    {ref.site} / {ref.name}
                    <ArrowUpRight />
                  </a>
                )}
                <details>
                  <summary>構造と掲載データ</summary>
                  <pre>{JSON.stringify({ recipe: part, slots: plan.sections[i] }, null, 2)}</pre>
                </details>
              </div>
              <button
                className="secondary"
                onClick={() => {
                  d.point(i === 0 ? 'hero' : i === plan.sections.length - 1 ? 'cta' : 'part-' + i)
                  a.go('builder')
                }}
              >
                表示位置へ
              </button>
            </article>
          )
        })}
      </section>
      <div className="panel audit">
        <div className="heading">
          <h2>
            <FileJson />
            判断記録
          </h2>
          <a href={repo + '#astra'} target="_blank" rel="noreferrer" className="link">
            接続方法
            <ArrowUpRight />
          </a>
        </div>
        <p>
          {job.origin === 'recorded'
            ? 'この設計は制作時に GPT-6.3-Astra で作成した記録の再生です。料金の置換と合計計算はブラウザが行います。'
            : job.origin === 'codex'
              ? 'ローカルから Codex に GPT-6.3-Astra を指定して依頼しました。'
              : '受け取った回答の依頼番号・モデル名・部品定義を検査しています。ファイルの作成者は認証していません。'}
        </p>
        <details>
          <summary>応答 JSON を確認</summary>
          <pre>{JSON.stringify(plan, null, 2)}</pre>
        </details>
      </div>
    </div>
  )
}
export function Console({ d, a }: Props) {
  const job = d.job
  if (!job) return <p className="page">検証の準備中です。</p>
  const { reports } = job
  const fresh = job.result.created.length
  const stored = job.result.created.every((part) => d.stock.some((s) => s.recipe.id === part.id))
  const status = [
    d.pending ? '未反映' : '完了',
    d.phase === 'waiting' ? '応答待ち' : d.error ? '要確認' : '完了',
    d.phase === 'layout' ? '照合中' : '完了',
    ...devices.map((v) => (reports[v] ? (reports[v]!.issues.length ? '要修正' : '合格') : '実測中')),
    !fresh ? '不要' : stored ? '登録済み' : passed(job) ? '登録確認' : '保留',
    job.exported ? '出力済み' : canExport(job) ? '承認済み' : passed(job) ? '承認待ち' : '保留',
  ]
  return (
    <div className="page">
      <div className="pagehead">
        <div>
          <h1>実行状況</h1>
          <p>
            {job.result.directive.project} ・ v{job.revision} ・ 検証 {job.attempt} 回
          </p>
        </div>
        <div className="actions">
          <button
            className="secondary"
            disabled={!d.history.length || d.blocked}
            onClick={() => a.show('history')}
          >
            <History />
            版履歴
          </button>
          {(passed(job) || d.pending || d.error) && <Next d={d} a={a} />}
        </div>
      </div>
      <section className="panel pipeline">
        <h2>処理と依存関係</h2>
        <div className="steps">
          {steps.map(({ label, needs }, i) => {
            const state = (d.pending || d.error) && i > 1 ? '保留' : status[i]
            return (
              <div key={label}>
                <span
                  className={
                    'tag ' +
                    (['保留', '不要', '未反映'].includes(state)
                      ? 'quiet'
                      : state === '要修正'
                        ? 'fail'
                        : '')
                  }
                >
                  {state}
                </span>
                <b>
                  {i + 1}. {label}
                </b>
                <small>{needs.length ? '前提 ' + needs.map((n) => n + 1).join('・') : '開始'}</small>
              </div>
            )
          })}
        </div>
        <RegistryLine d={d} />
        {(d.error || d.warning) && <p className="warning">{d.error || d.warning}</p>}
      </section>
      {!job.fault && devices.every((v) => reports[v]) && !passed(job) && (
        <div className="panel heading">
          <p>検証結果とこの版を添えて、Astra 6.3 に修正を依頼できます。</p>
          <button
            className="secondary"
            disabled={d.blocked}
            onClick={() => {
              d.repairRequest()
              a.edit()
            }}
          >
            修正を依頼
            <ArrowRight />
          </button>
        </div>
      )}
      <section className="console-grid">
        <div>
          <h2>幅ごとの検証結果</h2>
          {devices.map((device) => {
            const r = reports[device],
              bad = r?.issues.length
            const Icon = device === 'desktop' ? Monitor : Smartphone
            const prev = d.history[0]?.reports[device]?.button?.right ?? 0
            const end = r?.button?.right ?? 0
            const limit = Math.max(end, prev, widths[device])
            return (
              <div key={device} className="panel check-result">
                <div className="heading">
                  <h3>
                    <Icon />
                    {device === 'desktop' ? 'PC' : 'スマホ'} ・ {widths[device]} px
                  </h3>
                  <span className={'tag ' + (bad ? 'fail' : '')}>
                    {r ? (bad ? '要修正' : '合格') : '実測中'}
                  </span>
                </div>
                {r && (
                  <>
                    <p>
                      実測幅 {r.contentWidth} px　最小操作高 {r.minTarget} px　{r.duration} ms
                    </p>
                    <p>
                      実写 {r.images} 枚　開閉 {r.expanded} 件　選択肢 {r.choices} 件
                    </p>
                    {r.button && limit > r.width && (
                      <div className="bounds">
                        <b className={bad ? 'error' : 'success'}>
                          {end > r.width ? end - r.width + ' px 超過' : '修正後の超過 0 px'}
                        </b>
                        <div className="meter">
                          <i style={{ width: (r.width / limit) * 100 + '%' }} />
                          <span
                            style={{
                              left: (r.button.left / limit) * 100 + '%',
                              width: (r.button.width / limit) * 100 + '%',
                            }}
                          />
                          {end > r.width && (
                            <u
                              style={{
                                left: (r.width / limit) * 100 + '%',
                                width: ((end - r.width) / limit) * 100 + '%',
                              }}
                            />
                          )}
                        </div>
                        <small>
                          ボタンの左端 {r.button.left} px ・ 右端 {end} px
                        </small>
                      </div>
                    )}
                    {bad ? (
                      r.issues.map((issue, i) => (
                        <p className="error" key={i}>
                          {issue}
                        </p>
                      ))
                    ) : (
                      <p className="success">
                        <CheckCircle2 />
                        初期表示と展開後を確認
                      </p>
                    )}
                  </>
                )}
              </div>
            )
          })}
        </div>
        <div>
          <h2>失敗と復旧を試す</h2>
          <div className="panel experiment">
            <h3>
              <ScanLine />
              スマホだけ失敗する例
            </h3>
            <p>
              テスト用の版に限りボタンを最小幅 430 px
              に固定します。正本に戻すまで承認・保存は保留されます。
            </p>
            <div className="actions start">
              {(job.fault || !passed(job)) && (
                <button className="secondary" disabled={d.blocked} onClick={() => d.test('retry')}>
                  <RotateCcw />
                  同じ版で再試行
                </button>
              )}
              {job.fault ? (
                <button className="primary" disabled={d.blocked} onClick={() => d.test('repair')}>
                  <Wrench />
                  正本に戻して再検証
                </button>
              ) : (
                <button className="secondary" disabled={d.blocked} onClick={() => d.test('fault')}>
                  不具合を再現
                </button>
              )}
            </div>
          </div>
          <div className="panel logs">
            <h3>実行ログ</h3>
            <ol aria-live="polite">
              {d.events.map((e, i) => (
                <li key={i}>
                  <time>{e.time}</time>
                  <b>v{e.rev}</b>
                  <span>{e.text}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </div>
  )
}
