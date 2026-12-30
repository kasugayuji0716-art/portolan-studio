import { useEvent } from './context'
import { Mark } from './Mark'
import { Bookmark } from 'lucide-react'

export function YardHeader() {
  const { site, selected, setSheet, guide, base } = useEvent()
  return (
    <header className="oy-header">
      <a className="oy-brand" href={guide ? base : '#start'}>
        <Mark />
        <span>{site.name}</span>
      </a>
      <nav aria-label="会場案内">
        <a href={guide ? base + '#program' : '#program'}>工房と時間</a>
        <a href={guide ? '#intro' : '#courses'}>初めての方へ</a>
        <a href="#info">開催概要</a>
      </nav>
      <button className="oy-bookmark" onClick={() => setSheet(true)} aria-haspopup="dialog">
        <Bookmark size={18} />
        <span>見学プラン</span>
        <b>{selected.length}</b>
      </button>
    </header>
  )
}
