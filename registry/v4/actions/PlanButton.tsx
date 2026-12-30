import { Bookmark } from 'lucide-react'

export function PlanButton({ label, count, open }: { label: string; count: number; open: () => void }) {
  return (
    <button type="button" className="oy-bookmark" onClick={open} aria-haspopup="dialog">
      <Bookmark size={18} />
      <span>{label}</span>
      <b>{count}</b>
    </button>
  )
}
