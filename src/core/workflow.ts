import type { Brief, Plan } from './model'
import { briefSchema, planSchema } from './schema'
import { compose } from './planner'
import type { Recording } from './proposal'
import { library } from './catalog'

export type Generator = 'demo' | 'ollama' | 'apple'
export type Source = Generator | 'recorded'
export const sourceLabels: Record<Source, string> = {
  demo: 'ルールベースのデモ',
  ollama: 'Ollama',
  apple: 'Mac で生成した AI 案',
  recorded: '保存済みの AI 案',
}
export function generatorFor(source: Source): Generator {
  return source === 'recorded' ? 'demo' : source
}
export const widths = { desktop: 1200, mobile: 390 } as const
export type Device = keyof typeof widths
export const devices: Device[] = ['desktop', 'mobile']
export interface Report {
  width: number
  contentWidth: number
  issues: string[]
  minTarget: number
  duration: number
  button?: { left: number; width: number; right: number }
  expanded?: number
}
export interface Version {
  brief: Brief
  source: Source
  recording?: Recording
  plan: Plan
  revision: number
  fault: boolean
}
export interface Job extends Version {
  attempt: number
  reports: Partial<Record<Device, Report>>
  approved?: number
  exported?: number
  running: boolean
}
export function start(brief: Brief): Job {
  return {
    brief,
    source: 'demo',
    plan: planSchema.parse(compose(briefSchema.parse(brief))),
    revision: 1,
    fault: false,
    attempt: 0,
    reports: {},
    running: false,
  }
}
export function revise(job: Job, change: Partial<Omit<Version, 'revision'>>): Job {
  return {
    ...job,
    ...change,
    plan: planSchema.parse(change.plan ?? job.plan),
    revision: job.revision + 1,
    reports: {},
    approved: undefined,
    exported: undefined,
    attempt: 0,
    running: false,
  }
}
// Only the editable input is copied. A restored snapshot is a new revision.
export function restore(job: Job, previous: Version): Job {
  const { brief, plan, source, fault, recording } = previous
  return revise(job, { brief, plan, source, fault, recording })
}

export function differences(before: Version, after: Version): string[] {
  const changes: string[] = []
  const a = before.plan,
    b = after.plan
  if (a.name !== b.name) changes.push('サイト名')
  if (before.brief.request !== after.brief.request) changes.push('制作依頼')
  if (before.source !== after.source) changes.push('生成方法')
  if (a.theme !== b.theme) changes.push('テーマ')
  if (a.action !== b.action) changes.push('ボタン文言')
  if (before.fault !== after.fault) changes.push('スマホのボタン幅')
  const prior = new Map(a.blocks.map((part) => [part.kind, part]))
  const next = new Set(b.blocks.map((part) => part.kind))
  for (const part of a.blocks) {
    if (!next.has(part.kind)) changes.push(library[part.kind].name + 'を削除')
  }
  for (const part of b.blocks) {
    const old = prior.get(part.kind)
    if (!old) changes.push(library[part.kind].name + 'を追加')
    else if (JSON.stringify(old) !== JSON.stringify(part))
      changes.push(library[part.kind].name + 'の内容')
  }
  if (
    [...prior.keys()].filter((k) => next.has(k)).join() !== [...next].filter((k) => prior.has(k)).join()
  )
    changes.push('部品の順序')
  return changes
}

export function begin(job: Job): Job {
  return {
    ...job,
    running: true,
    reports: {},
    attempt: job.attempt + 1,
    approved: undefined,
    exported: undefined,
  }
}
export function record(job: Job, rev: number, attempt: number, device: Device, report: Report): Job {
  if (!job.running || rev !== job.revision || attempt !== job.attempt || report.width !== widths[device])
    return job
  const reports = { ...job.reports, [device]: report }
  return { ...job, reports, running: !devices.every((key) => reports[key]) }
}
export function passed(job: Job) {
  return !job.running && devices.every((d) => job.reports[d]?.issues.length === 0)
}
export function approve(job: Job): Job {
  if (!passed(job)) throw new Error('同じ版で PC とスマホの検証を完了してください。')
  return { ...job, approved: job.revision }
}
export function canExport(job: Job) {
  return passed(job) && job.approved === job.revision
}

export const dependencies = {
  brief: { label: '制作依頼', needs: [] },
  plan: { label: '構成と部品の選定', needs: ['brief'] },
  desktop: { label: 'PC の検証', needs: ['plan'] },
  mobile: { label: 'スマホの検証', needs: ['plan'] },
  approval: { label: '内容の承認', needs: ['desktop', 'mobile'] },
  export: { label: 'HTML 書き出し', needs: ['approval'] },
} as const
export type Step = keyof typeof dependencies
export const steps = Object.keys(dependencies) as Step[]
export type Phase = '完了' | '待機中' | '実行中' | '要修正' | '実行可' | '承認待ち' | '未反映'
export function phases(job: Job, pending: boolean, generating: boolean, failed: boolean) {
  const states = {} as Record<Step, Phase>
  for (const step of steps) {
    const ready = dependencies[step].needs.every((key) => states[key] === '完了')
    if (step === 'brief') states[step] = pending && !generating && !failed ? '未反映' : '完了'
    else if (!ready) states[step] = '待機中'
    else if (step === 'plan') states[step] = generating ? '実行中' : failed ? '要修正' : '完了'
    else if (step === 'desktop' || step === 'mobile') {
      const result = job.reports[step]
      states[step] = result
        ? result.issues.length
          ? '要修正'
          : '完了'
        : job.running
          ? '実行中'
          : '実行可'
    } else if (step === 'approval') states[step] = canExport(job) ? '完了' : '承認待ち'
    else states[step] = job.exported === job.revision ? '完了' : '実行可'
  }
  return states
}
