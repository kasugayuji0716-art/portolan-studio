import { useMemo, useState } from 'react'
import { samples, library } from '../core/catalog'
import { compose, defaultBlock } from '../core/planner'
import { measure } from '../core/measure'
import { documentFor } from '../core/render'
import { briefSchema, planSchema } from '../core/schema'
import {
  approve,
  begin,
  canExport,
  devices,
  passed,
  phases,
  record,
  revise,
  start,
  type Job,
  type Source,
  type Version,
} from '../core/workflow'
import type { Brief, Kind, Plan } from '../core/model'

interface Event {
  rev: number
  message: string
  time: string
}
function entry(rev: number, message: string): Event {
  return { rev, message, time: new Date().toLocaleTimeString('ja-JP', { hour12: false }) }
}
export function saveFile(content: string, name: string, type = 'text/html') {
  const url = URL.createObjectURL(new Blob([content], { type: type + ';charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}

async function viaLocal(brief: Brief) {
  if (!import.meta.env.DEV) throw new Error('公開版では利用できません。')
  const response = await fetch('/api/plan', {
    method: 'POST',
    headers: { 'Content-type': 'application/json' },
    body: JSON.stringify(brief),
    signal: AbortSignal.timeout(65_000),
  })
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new Error(data?.error || 'ローカル API を起動してください。')
  return planSchema.parse(data)
}
export function useStudio() {
  const [job, setJob] = useState<Job>(() => start(samples[0]))
  const [draft, setDraft] = useState(job.brief)
  const [mode, setMode] = useState<Source>('demo')
  const [logs, setLogs] = useState([entry(1, '灯台ツアーの依頼からデモで5部品を選定')])
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [edit, setEdit] = useState<Kind>()
  const [drawer, setDrawer] = useState(false)
  function log(message: string, rev = job.revision) {
    setLogs((old) => [entry(rev, message), ...old].slice(0, 60))
  }
  function changeDraft(input: Brief) {
    setDraft(input)
    setError('')
    setNotice('')
  }
  function changeMode(mode: Source) {
    setMode(mode)
    setError('')
    setNotice('')
  }
  function discard() {
    changeDraft(job.brief)
    changeMode(job.source)
  }
  const dirty =
    draft.name !== job.brief.name ||
    draft.theme !== job.brief.theme ||
    draft.request !== job.brief.request ||
    mode !== job.source
  const pending = dirty || !!error || generating
  const busy = generating || job.running
  const locked = busy || pending
  const html = useMemo(() => documentFor(job.plan, job.fault), [job.plan, job.fault])
  const status = phases(job, dirty, generating, !!error)
  function commit(change: Partial<Version>, message: string) {
    const next = revise(job, change)
    setJob(next)
    log(message, next.revision)
    setNotice(message)
    setEdit(undefined)
  }
  async function generate() {
    if (busy) return
    const parsed = briefSchema.safeParse(draft)
    if (!parsed.success) {
      setError('サイト名は1〜36文字、依頼内容は5〜500文字で入力してください。')
      return
    }
    setGenerating(true)
    setError('')
    setNotice('')
    try {
      const brief = parsed.data
      const plan = mode === 'demo' ? compose(brief) : await viaLocal(brief)
      commit(
        { brief, source: mode, plan, fault: false },
        `${mode === 'demo' ? 'デモ' : 'Ollama'}で${plan.blocks.length}部品を選定しました`,
      )
      setDraft(brief)
      setDrawer(false)
    } catch (err) {
      const message =
        err instanceof Error && !(err instanceof TypeError) && err.name === 'Error'
          ? err.message
          : '構成の取得に失敗しました。設定を確認してください。'
      setError(message)
      log('生成失敗 ・ ' + message)
    } finally {
      setGenerating(false)
    }
  }
  function update(plan: Plan, reason: string) {
    if (locked) return
    const brief = { ...job.brief, name: plan.name }
    commit({ plan, brief }, reason)
    setDraft(brief)
    setDrawer(false)
  }
  function move(from: number, to: number) {
    const blocks = job.plan.blocks.slice()
    if (locked || from === to || Math.min(from, to) < 1 || Math.max(from, to) >= blocks.length - 1)
      return
    const [part] = blocks.splice(from, 1)
    blocks.splice(to, 0, part)
    update({ ...job.plan, blocks }, library[part.kind].name + 'を移動しました')
  }
  function add(kind: Kind) {
    if (locked || job.plan.blocks.some((b) => b.kind === kind)) return
    const blocks = job.plan.blocks.slice()
    blocks.splice(-1, 0, defaultBlock(kind, job.brief))
    update({ ...job.plan, blocks }, library[kind].name + 'を追加しました')
  }
  async function validate(action: 'test' | 'break' | 'fix' = 'test') {
    if (locked) return
    const next = action === 'test' ? job : revise(job, { fault: action === 'break' })
    const run = begin(next)
    const snapshot = documentFor(run.plan, run.fault)
    setNotice('')
    setJob(run)
    log(
      (action === 'test'
        ? ''
        : action === 'break'
          ? 'スマホのボタンを固定幅に変更 ・ '
          : 'ボタンの固定幅を解除 ・ ') + `検証 #${run.attempt} 開始`,
      run.revision,
    )
    await Promise.all(
      devices.map(async (device) => {
        const result = await measure(snapshot, device)
        setJob((current) => record(current, run.revision, run.attempt, device, result))
        log(
          `${result.width} px ・ ${result.issues.join(' / ') || '合格'}（${result.duration} ms）`,
          run.revision,
        )
      }),
    )
  }
  function confirm() {
    if (locked || !passed(job)) return
    setJob(approve(job))
    log('プレビューの内容と両画面の結果を承認')
  }
  const downloadable = !pending && canExport(job)
  function download(json = false) {
    if (!downloadable) return
    const name = 'portolan-v' + job.revision
    if (json) saveFile(JSON.stringify(job, null, 2), name + '.json', 'application/json')
    else {
      saveFile(html, name + '.html')
      setJob({ ...job, exported: job.revision })
    }
    log((json ? '検証記録 JSON' : 'HTML') + ' のダウンロードを開始')
    setNotice((json ? 'JSON' : 'HTML') + ' のダウンロードを開始しました')
  }
  return {
    job,
    logs,
    html,
    draft,
    mode,
    error,
    generating,
    busy,
    pending,
    locked,
    notice,
    edit,
    drawer,
    status,
    downloadable,
    changeDraft,
    changeMode,
    discard,
    generate,
    add,
    move,
    update,
    validate,
    confirm,
    download,
    setEdit,
    setDrawer,
    setNotice,
  }
}
export type Studio = ReturnType<typeof useStudio>
