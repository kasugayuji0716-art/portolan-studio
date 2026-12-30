import { useEffect, useRef, useState } from 'react'
import {
  approve,
  begin,
  canExport,
  devices,
  passed,
  receive,
  snapshot,
  type Job,
  type Origin,
  type Version,
} from '../core/workflow'
import { measure } from '../core/measure'
import { digest } from '../../registry/src/digest'
import {
  briefSchema,
  model,
  resolveDirective,
  type Catalog,
  type Evidence,
  type RequestData,
  type Result,
} from '../director/contracts'
import { bundle } from '../director/render'
import { exampleHTML, referenceFromHTML, sampleURL } from '../director/reference'
import { briefOf, cases, applicable, replay, type Scenario } from '../director/replay'
import { acceptAnswer, makePrompt } from '../director/protocol'
import { type StockState, storeParts } from '../director/registry'
import { save } from './common'

export type Phase = 'idle' | 'waiting' | 'layout' | 'measuring'
export function useDirector(lib: Catalog, initial: StockState) {
  const [storage, setStorage] = useState(initial)
  const stock = storage.items
  const [job, setJob] = useState<Job>()
  const [history, setHistory] = useState<Version[]>([])
  const [initialCase] = useState(() => {
    const wanted = new URLSearchParams(location.search).get('demo')
    const choice = cases.find((c) => c.id === wanted)
    return !choice
      ? cases[0]
      : choice.requires &&
          !initial.items.some((s) => s.recipe.id === choice.requires) &&
          !lib.stock.some((p) => p.id === choice.requires)
        ? (cases.find((c) => c.follow === choice.id) ?? cases[0])
        : choice
  })
  const [brief, setBrief] = useState(() => briefOf(initialCase))
  const [source, setSource] = useState<Evidence>()
  const [extend, setExtend] = useState(false)
  const [error, setError] = useState('')
  const [phase, setPhase] = useState<Phase>('idle')
  const [events, setEvents] = useState<{ rev: number; text: string; time: string }[]>([])
  const [connection, setConnection] = useState<'file' | 'codex'>()
  const [packet, setPacket] = useState<RequestData>()
  const [notice, tell] = useState('')
  const lock = useRef<AbortController | null>(null)
  const [target, setTarget] = useState<{ id: string }>()
  const point = (id?: string) => setTarget(id ? { id } : undefined)
  const [lastStored, setStored] = useState<string[]>([])
  const match = !extend ? applicable(brief, stock, source, lib.stock) : undefined
  const busy = phase !== 'idle'
  const pending = !!job && (brief.trim() !== job.request || !!source || extend)
  const blocked = busy || pending || !!error
  function log(text: string, rev = job?.revision ?? 1) {
    const time = new Date().toLocaleTimeString('ja-JP', { hour12: false })
    setEvents((old) => [{ rev, text, time }, ...old].slice(0, 60))
  }
  function change(input: string) {
    setBrief(input)
    setPacket(undefined)
    setError('')
    tell('')
  }
  function reset() {
    setSource(undefined)
    setExtend(false)
    change(job?.request ?? briefOf(cases[0]))
  }
  function selectReference(evidence?: Evidence) {
    setSource(evidence)
    setPacket(undefined)
    setError('')
  }
  function attachReference(evidence: Evidence) {
    if (!pending) {
      updateIntent(false)
      change('')
    }
    selectReference(evidence)
  }
  function updateIntent(next: boolean) {
    setExtend(next)
    setPacket(undefined)
    setError('')
  }
  function prepare() {
    if (busy) return
    if (packet && !error) return packet
    const value = briefSchema.safeParse(brief)
    if (!value.success) {
      setError('依頼は5〜1,100文字で入力してください。')
      return
    }
    const data: RequestData = {
      ticket: crypto.randomUUID(),
      brief: value.data,
      stock,
      source,
      previous: extend ? job?.result.directive : undefined,
      problem:
        extend && job
          ? devices
              .flatMap((d) => job.reports[d]?.issues ?? [])
              .join(' / ')
              .slice(0, 400) || undefined
          : undefined,
    }
    setPacket(data)
    setError('')
    return data
  }
  async function run(task: (signal: AbortSignal) => Promise<void>) {
    if (lock.current) return
    const controller = new AbortController()
    lock.current = controller
    setError('')
    tell('')
    try {
      await task(controller.signal)
      return true
    } catch (err) {
      if (controller.signal.aborted) {
        log('依頼をキャンセル')
        tell('キャンセルしました。')
        return false
      }
      const message =
        err instanceof Error && err.name !== 'TypeError' && err.name !== 'ZodError'
          ? err.message.slice(0, 280)
          : 'データを取得できません。接続先か入力を確認し、再度お試しください。'
      setError(message)
      log('処理を停止 ・ ' + message)
      return false
    } finally {
      lock.current = null
      setPhase('idle')
    }
  }
  async function validate(base: Job, signal: AbortSignal, register: boolean) {
    const next = begin(base)
    setPhase('measuring')
    setJob(next)
    const rev = next.revision
    log('検証 #' + next.attempt + ' 開始 ・ 両画面で開閉と選択を検査', rev)
    let completed: Job = next
    await Promise.all(
      devices.map(async (device) => {
        const report = await measure(next.html, device)
        signal.throwIfAborted()
        completed = receive(completed, rev, next.attempt, device, report)
        setJob(completed)
        log(
          report.width +
            ' px ・ ' +
            (report.issues.join(' / ') || '合格') +
            '（' +
            report.duration +
            ' ms）',
          rev,
        )
      }),
    )
    signal.throwIfAborted()
    if (!passed(completed)) {
      log('検証で問題を検出。登録と承認を保留', rev)
      return
    }
    const creates = base.result.created.filter(
      (part) => !stock.some((entry) => entry.recipe.id === part.id),
    )
    if (register && creates.length) {
      const update = await storeParts({ ...base.result, created: creates }, stock, lib)
      setStorage(update)
      const ids = creates
        .filter((p) => update.items.some((item) => item.recipe.id === p.id))
        .map((p) => p.id)
      setStored(ids)
      if (ids.length) {
        log('検証した部品をストック ・ ' + ids.join(', '), rev)
        tell('「' + creates[0].name + '」を検証し、ストックしました')
      }
    }
    log('検証完了 ・ 内容の承認待ち', rev)
  }
  async function publish(
    input: { request: string; result: Result; origin: Origin; scenario?: string; ticket?: string },
    signal: AbortSignal,
    fault = false,
    register = true,
  ) {
    const revision = (job?.revision ?? 0) + 1
    setPhase('layout')
    const { result } = input
    const html = await bundle(result, lib, fault)
    const hash = await digest(html)
    signal.throwIfAborted()
    if (job) setHistory((old) => [snapshot(job), ...old].slice(0, 12))
    point(undefined)
    setBrief(input.request)
    setExtend(false)
    setPacket(undefined)
    setSource(undefined)
    setStored([])
    log(
      '台帳 v' +
        lib.version +
        ' ・ ' +
        result.parts.length +
        ' 部品を照合' +
        (result.usedStock.length ? ' ・ 再利用 ' + result.usedStock.join(', ') : ''),
      revision,
    )
    if (result.created.length && register)
      log('新規候補 ・ ' + result.created.map((p) => p.name).join('、'), revision)
    await validate({ ...input, html, hash, revision, attempt: 0, reports: {}, fault }, signal, register)
  }
  async function generate(example?: Scenario, focusChange = false, attached?: Evidence) {
    const request = example ? briefOf(example) : brief.trim()
    const selected = example ? applicable(request, stock, attached, lib.stock) : match
    if (!selected) return false
    return run(async (signal) => {
      setPhase('layout')
      const directive = replay(selected, stock, lib.stock)
      let evidence = example ? attached : source
      if (selected.example.sampleReference) {
        evidence ??= await referenceFromHTML(sampleURL, await exampleHTML())
        if (evidence.id !== selected.example.sampleReference)
          throw Error('見本の構造が変わりました。設計を再生できません。')
        log('見本を抽出して参考構造と照合 ・ ' + evidence.name, (job?.revision ?? 0) + 1)
      }
      const result = resolveDirective(directive, lib, stock, evidence)
      log('Astra 6.3 の設計記録を再生 ・ ' + selected.example.label, (job?.revision ?? 0) + 1)
      await publish({ request, result, origin: 'recorded', scenario: selected.example.id }, signal)
      if (result.usedStock.length && !result.created.length)
        tell(
          'ストックの「' +
            result.parts.find((part) => result.usedStock.includes(part.id))!.name +
            '」を再利用しました',
        )
      if (focusChange || evidence) {
        const index = result.parts.findIndex(
          (part) => result.created.includes(part) || result.usedStock.includes(part.id),
        )
        if (index > 0) point('part-' + index)
      }
    })
  }
  async function submit(raw?: string) {
    if (!packet) return false
    const current = packet
    const sent = await run(async (signal) => {
      const origin: Origin = raw !== undefined ? 'import' : (connection ?? 'file')
      let response = raw
      setPhase('waiting')
      if (response === undefined) {
        if (!import.meta.env.DEV || !connection) throw Error('応答JSONを入力してください。')
        log('Astra の応答待ち ・ ' + current.ticket.slice(0, 8))
        const res = await fetch('/api/director/plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Portolan-Consent': connection },
          body: JSON.stringify(current),
          signal,
        })
        if (!res.ok) {
          const message = await res.json().catch(() => null)
          throw Error(message?.error || 'ローカル連携を開始してください。')
        }
        response = await res.text()
      }
      signal.throwIfAborted()
      const result = acceptAnswer(response, current, lib)
      await publish({ request: current.brief, result, origin, ticket: current.ticket }, signal)
    })
    if (!sent && raw === undefined) setPacket({ ...current, ticket: crypto.randomUUID() })
    return sent
  }
  function repairRequest() {
    if (!job || blocked) return
    const ref = job.result.references.find(
      (s) => job.result.created.some((r) => r.basis === s.id) && !lib.sources.some((v) => v.id === s.id),
    )
    setSource(ref)
    updateIntent(true)
    change('前の案の内容・目的を保ち、検証で指摘された表示上の問題を修正してください。')
  }
  function restore(previous: Version) {
    if (blocked) return
    return run(async (signal) => {
      log('v' + previous.revision + ' を新版として復元', (job?.revision ?? 0) + 1)
      const { request, result, scenario, origin, ticket } = previous
      await publish({ request, result, scenario, origin, ticket }, signal, previous.fault)
    })
  }
  function test(action: 'fault' | 'repair' | 'retry') {
    if (!job || pending || busy) return
    return run(async (signal) => {
      if (action === 'retry') return validate(job, signal, true)
      const { request, result, scenario, origin, ticket } = job
      log(
        action === 'fault' ? 'テスト用の固定幅を挿入' : 'テスト用の変更を破棄し正本のCSSに復帰',
        job.revision + 1,
      )
      await publish({ request, result, scenario, origin, ticket }, signal, action === 'fault', false)
    })
  }
  function confirm() {
    if (!job || blocked || !passed(job)) return
    setJob(approve(job))
    log('承認済み ・ ' + job.hash.slice(0, 10))
  }
  function download(kind: 'html' | 'json') {
    if (!job || blocked || !canExport(job)) return
    const name = 'portolan-v' + job.revision
    if (kind === 'html') {
      save(job.html, name + '.html', 'text/html')
      setJob({ ...job, exported: job.revision })
    } else {
      save(
        JSON.stringify(
          { ...snapshot(job), registry: { version: lib.version, hash: lib.hash, source: lib.delivery } },
          null,
          2,
        ),
        name + '.json',
      )
    }
    log(kind.toUpperCase() + ' の保存を開始')
  }
  useEffect(() => {
    void generate(initialCase)
    if (import.meta.env.DEV)
      void fetch('/api/director/status')
        .then((r) => (r.ok ? r.json() : null))
        .then((v) => {
          if (v?.model === model && ['codex', 'file'].includes(v.mode)) setConnection(v.mode)
        })
        .catch(() => {})
    return () => lock.current?.abort()
  }, [])
  useEffect(() => {
    if (notice) {
      const id = setTimeout(() => tell(''), 3500)
      return () => clearTimeout(id)
    }
  }, [notice])
  return {
    lib,
    job,
    stock,
    error,
    history,
    busy,
    blocked,
    phase,
    events,
    notice,
    tell,
    extend,
    updateIntent,
    source,
    selectReference,
    attachReference,
    pending,
    confirm,
    download,
    restore,
    repairRequest,
    target,
    point,
    generate,
    change,
    brief,
    match,
    reset,
    test,
    lastStored,
    connection,
    prepare,
    submit,
    packet,
    dropPacket: () => setPacket(undefined),
    cancel: () => lock.current?.abort(),
    warning: storage.warning,
    prompt: packet ? makePrompt(packet, lib) : '',
  }
}

export type Director = ReturnType<typeof useDirector>
