import { useState } from 'react'
import { CircleAlert, History, RotateCcw } from 'lucide-react'
import { differences, passed, sourceLabels, type Job } from '../core/workflow'
import { documentFor } from '../core/render'
import { Canvas, Dialog } from './parts'
import type { Studio } from './useStudio'

function outcome(job: Job) {
  if (job.approved === job.revision) return '承認済み'
  if (passed(job)) return '検証済み'
  if (job.reports.mobile?.issues.length || job.reports.desktop?.issues.length) return '要修正'
  return '未検証'
}

export function VersionPicker({
  s,
  close,
  applied,
}: {
  s: Studio
  close: () => void
  applied: () => void
}) {
  const [index, setIndex] = useState(0)
  const selected = s.history[index]
  const changes = selected ? differences(selected, s.job) : []
  return (
    <Dialog wide title="版履歴" close={close}>
      {selected ? (
        <>
          <div className="version-grid">
            <div className="version-list" role="group" aria-label="以前の版">
              {s.history.map((job, i) => (
                <button key={job.revision} onClick={() => setIndex(i)} aria-pressed={index === i}>
                  <b>v{job.revision}</b>
                  <span>
                    {job.plan.name}
                    <small>
                      {outcome(job)} ・ {job.plan.blocks.length} 部品
                    </small>
                  </span>
                </button>
              ))}
            </div>
            <div className="version-page" key={selected.revision}>
              <h3>
                v{selected.revision}　{selected.plan.name}
              </h3>
              <p>
                {sourceLabels[selected.source]} ・ {outcome(selected)}
              </p>
              <div className="version-canvas">
                <Canvas width={1000} html={documentFor(selected.plan, selected.fault)} />
              </div>
              <h3>
                v{selected.revision} から現在の v{s.job.revision} への変更
              </h3>
              <p>{changes.length ? changes.join('、') : 'ページ内容に違いはありません。'}</p>
            </div>
          </div>
          <p className="history-warning">
            <CircleAlert />
            復元すると新しい版が作られます。両方の画面で再検証し、もう一度承認してください。
          </p>
          <div className="actions">
            <button className="secondary" onClick={close}>
              キャンセル
            </button>
            <button
              className="primary"
              disabled={s.locked}
              onClick={() => {
                s.restoreVersion(selected)
                applied()
              }}
            >
              <RotateCcw />v{selected.revision} を復元
            </button>
          </div>
        </>
      ) : (
        <div className="prose">
          <p>
            ページを編集したり構成を作り直したりすると、ここから以前の版に戻れます。このタブで直近の12版を保持します。
          </p>
        </div>
      )}
    </Dialog>
  )
}
export function HistoryButton({
  s,
  onClick,
  compact = false,
}: {
  s: Studio
  onClick: () => void
  compact?: boolean
}) {
  return (
    <button
      aria-label="版履歴"
      title="版履歴"
      className={compact ? 'icon' : 'secondary'}
      disabled={s.locked}
      onClick={onClick}
    >
      <History />
      {!compact && '版履歴'}
    </button>
  )
}
