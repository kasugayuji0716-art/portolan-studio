export type State = 'waiting' | 'blocked' | 'running' | 'passed' | 'failed'
export type Job = {
  id: string
  label: string
  requires: string[]
  run: (attempt: number) => Promise<string>
}
type RecordEntry = { id: string; attempt: number; state: State; note: string }
export class Queue {
  private readonly jobs = new Map<string, Job>()
  private readonly states = new Map<string, State>()
  private readonly attempts = new Map<string, number>()
  private busy = false
  readonly events: RecordEntry[] = []
  constructor(entries: Job[]) {
    // Require a topological ordering. This also rejects cycles, missing jobs and duplicates.
    for (const job of entries) {
      if (this.jobs.has(job.id) || job.requires.some((k) => !this.jobs.has(k)))
        throw Error('工程の順序・重複・依存先を確認してください。')
      this.jobs.set(job.id, job)
      this.states.set(job.id, 'waiting')
    }
  }
  private set(id: string, state: State, note: string) {
    this.states.set(id, state)
    this.events.push({ id, attempt: this.attempts.get(id) ?? 0, state, note })
  }
  status(id: string) {
    return this.states.get(id)
  }
  summary() {
    return [...this.jobs.values()].map(({ id, label, requires }) => ({
      id,
      label,
      requires,
      attempts: this.attempts.get(id) ?? 0,
      state: this.states.get(id),
    }))
  }
  async run(from?: string) {
    if (this.busy) throw Error('すでに実行中です。')
    if (from) {
      if (!this.jobs.has(from)) throw Error('未知の工程')
      const invalid = new Set([from])
      for (const job of this.jobs.values()) {
        if (job.requires.some((k) => invalid.has(k))) invalid.add(job.id)
        if (invalid.has(job.id)) this.set(job.id, 'waiting', '再計算の対象')
      }
    }
    this.busy = true
    try {
      for (const job of this.jobs.values()) {
        if (this.states.get(job.id) !== 'waiting') continue
        const missing = job.requires.filter((k) => this.states.get(k) !== 'passed')
        if (missing.length) {
          this.set(job.id, 'blocked', missing.join(', '))
          continue
        }
        const n = (this.attempts.get(job.id) ?? 0) + 1
        this.attempts.set(job.id, n)
        this.set(job.id, 'running', '')
        try {
          this.set(job.id, 'passed', await job.run(n))
        } catch (cause) {
          this.set(job.id, 'failed', cause instanceof Error ? cause.message : '処理中断')
        }
      }
    } finally {
      this.busy = false
    }
  }
  assertComplete() {
    if (!this.jobs.size || [...this.states.values()].some((s) => s !== 'passed'))
      throw Error('未完了の工程があります。書き出しを中止しました。')
  }
}
