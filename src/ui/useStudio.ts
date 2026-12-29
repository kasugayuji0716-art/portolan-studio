import { useMemo, useState, useRef } from 'react'
import { samples, library } from '../core/catalog'
import { assemble, recordingSchema, type Recording } from '../core/proposal'
import { compose, defaultBlock } from '../core/planner'
import { reviewFor } from '../core/questions'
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
  restore,
  generatorFor,
  sourceLabels,
  record,
  revise,
  start,
  type Job,
  type Generator,
  type Version,
} from '../core/workflow'
import type { Brief, Kind, Plan, Block } from '../core/model'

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

async function viaLocal(
  brief: Brief,
  mode: Exclude<Generator, 'demo'>,
  cancel: AbortSignal,
): Promise<{ plan: Plan; recording?: Recording }> {
  if (!import.meta.env.DEV) throw new Error('公開版では利用できません。')
  const response = await fetch(mode === 'apple' ? '/api/plan/on-device' : '/api/plan', {
    method: 'POST',
    headers: { 'Content-type': 'application/json' },
    body: JSON.stringify(brief),
    signal: AbortSignal.any([AbortSignal.timeout(65_000), cancel]),
  })
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new Error(data?.error || 'ローカル API を起動してください。')
  if (mode === 'apple') {
    const recording = recordingSchema.parse(data)
    if (
      recording.brief.name !== brief.name ||
      recording.brief.request !== brief.request ||
      recording.brief.theme !== brief.theme
    )
      throw new Error('依頼と一致しない応答を破棄しました。')
    return { recording, plan: assemble(brief, recording.proposal) }
  }
  return { plan: planSchema.parse(data) }
}
export function useStudio() {
  const [job, setJob] = useState<Job>(() => start(samples[0]))
  const [draft, setDraft] = useState(job.brief)
  const [mode, setMode] = useState<Generator>('demo')
  const [history, setHistory] = useState<Job[]>([])
  const generation = useRef<AbortController | null>(null)
  const [logs, setLogs] = useState([entry(1, '灯台ツアーの依頼からデモで5部品を選定')])
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [editor, setEditor] = useState<{ block: Block; action: string }>()
  const edit = editor?.block.kind
  const modified =
    !!editor &&
    (editor.action !== job.plan.action ||
      JSON.stringify(editor.block) !== JSON.stringify(job.plan.blocks.find((b) => b.kind === edit)))
  function setEdit(kind?: Kind) {
    const block = job.plan.blocks.find((b) => b.kind === kind)
    setEditor(block ? { block, action: job.plan.action } : undefined)
  }
  const [anchor, setAnchor] = useState<Kind>()
  const target = edit ?? anchor
  const edited = editor
    ? planSchema.safeParse({
        ...job.plan,
        action: editor.action,
        blocks: job.plan.blocks.map((b) => (b.kind === edit ? editor.block : b)),
      })
    : undefined
  const editedPlan = edited?.success ? edited.data : undefined
  const [drawer, setDrawer] = useState(false)
  function log(message: string, rev = job.revision) {
    setLogs((old) => [entry(rev, message), ...old].slice(0, 60))
  }
  function changeDraft(input: Brief) {
    setDraft(input)
    setError('')
    setNotice('')
  }
  function changeMode(mode: Generator) {
    setMode(mode)
    setError('')
    setNotice('')
  }
  function discard() {
    changeDraft(job.brief)
    changeMode(generatorFor(job.source))
  }
  const dirty =
    draft.name !== job.brief.name ||
    draft.theme !== job.brief.theme ||
    draft.request !== job.brief.request ||
    mode !== generatorFor(job.source) ||
    modified
  const pending = dirty || !!error || generating
  const busy = generating || job.running
  const locked = busy || pending
  const html = useMemo(() => documentFor(job.plan, job.fault), [job.plan, job.fault])
  const preview = modified && editedPlan ? documentFor(editedPlan, job.fault) : html
  const status = phases(job, dirty, generating, !!error)
  function remember() {
    setHistory((old) => [job, ...old].slice(0, 12))
  }
  function adopt(next: Job, message: string) {
    remember()
    setJob(next)
    setDraft(next.brief)
    setMode(generatorFor(next.source))
    setError('')
    log(message, next.revision)
    setNotice(message)
    setEditor(undefined)
    setAnchor(undefined)
    setDrawer(false)
  }
  function commit(change: Partial<Version>, message: string) {
    adopt(revise(job, change), message)
  }
  function restoreVersion(previous: Job) {
    if (locked) return
    adopt(restore(job, previous), 'v' + previous.revision + ' を新しい版として復元しました')
  }
  function loadExample(stored: Recording, ai = true) {
    if (locked) return
    const recording = recordingSchema.parse(stored)
    if (!ai) {
      commit(
        {
          brief: recording.brief,
          plan: compose(recording.brief),
          source: 'demo',
          recording: undefined,
          fault: false,
        },
        'ルールで構成を生成しました',
      )
      return
    }
    const plan = assemble(recording.brief, recording.proposal)
    commit(
      { brief: recording.brief, plan, source: 'recorded', recording, fault: false },
      '保存済みの AI 案を読み込みました',
    )
  }
  async function generate() {
    if (busy || modified || generation.current) return
    const parsed = briefSchema.safeParse(draft)
    if (!parsed.success) {
      setError('サイト名は1〜36文字、依頼内容は5〜500文字で入力してください。')
      return
    }
    const controller = new AbortController()
    generation.current = controller
    setGenerating(true)
    setError('')
    setNotice('')
    try {
      const brief = parsed.data
      const { plan, recording } =
        mode === 'demo'
          ? { plan: compose(brief), recording: undefined }
          : await viaLocal(brief, mode, controller.signal)
      controller.signal.throwIfAborted()
      commit(
        { brief, source: mode, plan, recording, fault: false },
        `${sourceLabels[mode]} ・ ${plan.blocks.length}部品を選定しました`,
      )
    } catch (err) {
      if (controller.signal.aborted) {
        log('生成をキャンセル')
        setNotice('生成をキャンセルしました')
        return
      }
      const message =
        err instanceof Error && !(err instanceof TypeError) && err.name === 'Error'
          ? err.message
          : '構成の取得に失敗しました。設定を確認してください。'
      setError(message)
      log('生成失敗 ・ ' + message)
    } finally {
      generation.current = null
      setGenerating(false)
    }
  }
  function update(plan: Plan, reason: string, kind?: Kind) {
    if (locked) return
    const brief = { ...job.brief, name: plan.name }
    commit({ plan, brief }, reason)
    setAnchor(kind)
  }
  function applyEdit() {
    if (!edit || !editedPlan || busy) return
    if (!modified) {
      setAnchor(edit)
      setEdit(undefined)
      setDrawer(false)
      return
    }
    commit({ plan: editedPlan }, library[edit].name + 'を更新しました')
    setAnchor(edit)
  }
  function move(from: number, to: number) {
    const blocks = job.plan.blocks.slice()
    if (
      !Number.isInteger(from) ||
      !Number.isInteger(to) ||
      locked ||
      from === to ||
      Math.min(from, to) < 1 ||
      Math.max(from, to) >= blocks.length - 1
    )
      return
    const [part] = blocks.splice(from, 1)
    blocks.splice(to, 0, part)
    update({ ...job.plan, blocks }, library[part.kind].name + 'を移動しました', part.kind)
  }
  function add(kind: Kind) {
    if (locked || job.plan.blocks.some((b) => b.kind === kind)) return
    const blocks = job.plan.blocks.slice()
    blocks.splice(-1, 0, defaultBlock(kind, job.brief))
    update({ ...job.plan, blocks }, library[kind].name + 'を追加しました', kind)
  }
  async function validate(action: 'test' | 'break' | 'fix' = 'test') {
    if (locked) return
    if (action !== 'test') remember()
    const next = action === 'test' ? job : revise(job, { fault: action === 'break' })
    const run = begin(next)
    const snapshot = documentFor(run.plan, run.fault)
    if (action !== 'test') setAnchor('hero')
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
    if (json)
      saveFile(
        JSON.stringify({ ...job, review: reviewFor(job.brief, job.plan) }, null, 2),
        name + '.json',
        'application/json',
      )
    else {
      saveFile(html, name + '.html')
      setJob({ ...job, exported: job.revision })
    }
    log((json ? '検証記録 JSON' : 'HTML') + ' のダウンロードを開始')
    setNotice((json ? 'JSON' : 'HTML') + ' のダウンロードを開始しました')
  }
  return {
    job,
    target,
    applyEdit,
    editedPlan,
    preview,
    history,
    restoreVersion,
    loadExample,
    editor,
    setEditor,
    modified,
    cancel: () => generation.current?.abort(),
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
