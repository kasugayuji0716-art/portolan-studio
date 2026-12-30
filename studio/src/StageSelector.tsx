'use client'
import { useReady } from '../Ready'
import { jobUrl } from '../paths'
export function StageSelector({
  jobs,
  selected,
}: {
  jobs: { id: string; label: string; attempts: number }[]
  selected: string
}) {
  const ready = useReady()
  return (
    <label className="select-mobile">
      工程を選択
      <select
        disabled={!ready}
        value={selected}
        onChange={(e) => location.assign(jobUrl(e.target.value))}
      >
        {jobs.map((j, i) => (
          <option key={j.id} value={j.id}>
            {i + 1}. {j.label}
            {j.attempts > 1 && '（再試行）'}
          </option>
        ))}
      </select>
    </label>
  )
}
