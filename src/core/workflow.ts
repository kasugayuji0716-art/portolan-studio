import type { Result } from '../director/contracts'
export const widths = { desktop: 1200, mobile: 390 } as const
export type Device = keyof typeof widths
export const devices: Device[] = ['desktop', 'mobile']
export interface Report {
  width: number
  contentWidth: number
  minTarget: number
  issues: string[]
  duration: number
  button?: { left: number; width: number; right: number }
  expanded?: number
  choices?: number
  images?: number
}
export type Origin = 'recorded' | 'file' | 'codex' | 'import'
export const labels: Record<Origin, string> = {
  recorded: '設計記録を再生',
  file: 'ローカル連携',
  codex: 'Codex 接続',
  import: '回答を読込',
}
export interface Job {
  revision: number
  attempt: number
  scenario?: string
  request: string
  origin: Origin
  ticket?: string
  result: Result
  html: string
  hash: string
  fault: boolean
  reports: Partial<Record<Device, Report>>
  approved?: number
  exported?: number
}
export type Version = Omit<Job, 'html'>
export const snapshot = ({ html: _, ...job }: Job): Version => job
export function begin(job: Job) {
  return { ...job, attempt: job.attempt + 1, reports: {}, approved: undefined, exported: undefined }
}
export function receive(job: Job, rev: number, attempt: number, device: Device, report: Report): Job {
  if (
    job.revision !== rev ||
    job.attempt !== attempt ||
    job.reports[device] ||
    report.width !== widths[device]
  )
    return job
  return { ...job, reports: { ...job.reports, [device]: report } }
}
export const complete = (job: Job) => devices.every((d) => job.reports[d] !== undefined)
export const passed = (job: Job) =>
  devices.every((d) => job.reports[d]?.width === widths[d] && job.reports[d]!.issues.length === 0)
export function approve(job: Job) {
  if (!passed(job)) throw Error('両方の幅で検証してください。')
  return { ...job, approved: job.revision }
}
export const canExport = (job: Job) => passed(job) && job.approved === job.revision
export const steps = [
  { label: '依頼と台帳', needs: [] },
  { label: 'Astra の設計', needs: [0] },
  { label: '部品の解決', needs: [1] },
  { label: 'PC の実測', needs: [2] },
  { label: 'スマホの実測', needs: [2] },
  { label: 'ストック', needs: [3, 4] },
  { label: '承認・出力', needs: [3, 4] },
]
export function differences(a: Version, b: Version) {
  const changes: string[] = []
  const before = a.result.directive,
    after = b.result.directive
  if (before.palette !== after.palette) changes.push('配色')
  if (before.action !== after.action) changes.push('ボタン')
  if (a.fault !== b.fault) changes.push('ボタン幅')
  if (before.project !== after.project) changes.push('サイト名')
  if (a.request !== b.request) changes.push('依頼')
  const list = (r: Result) => r.parts.map((p) => p.id).join()
  if (list(a.result) !== list(b.result)) changes.push('部品・順序')
  if (JSON.stringify(before.sections) !== JSON.stringify(after.sections)) changes.push('掲載内容')
  return changes.length ? changes.join('、') : 'ページ内容は同じです'
}
