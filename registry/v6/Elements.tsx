import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { IconButton } from '../v4/actions/IconButton'
import { DownloadButton } from '../v4/actions/DownloadButton'
import { home } from '../../studio/paths'
import { studioPath } from './catalog'
import type { Commission } from '../../works/commissions/clients'
import type { Block, Plan } from './contract'
import photos from '../../works/series/photography.json'

export type SectionProps = { plan: Plan; section: Block }
export function Photo({ id, first = false }: { id: string; first?: boolean }) {
  const image = photos.find((p) => p.id === id)
  const fallback: Record<string, string> = {
    'forge-cover': '火花を上げる炉と作業中の熟練職人',
    forge: '熱した鋼を二人で鍛える手元',
    'forge-detail': '鎚を振り下ろす職人の手元',
  }
  const folder = id.startsWith('forge')
    ? 'open-yard/media/'
    : id === 'pale'
      ? 'commissions/'
      : 'series/media/'
  return (
    <img
      src={home + folder + id + '.webp'}
      alt={image?.alt ?? fallback[id]}
      data-photo={id}
      width={image?.width}
      height={image?.height}
      loading={first ? 'eager' : 'lazy'}
      fetchPriority={first ? 'high' : 'auto'}
    />
  )
}
export function Pager({
  index,
  count,
  onChange,
  noun,
}: {
  index: number
  count: number
  onChange: (next: number) => void
  noun: string
}) {
  return (
    <div className="pager">
      <IconButton label={'前の' + noun} onPress={() => onChange((index + count - 1) % count)}>
        <ArrowLeft size={19} />
      </IconButton>
      <span aria-live="polite">
        0{index + 1} <i /> 0{count}
      </span>
      <IconButton label={'次の' + noun} onPress={() => onChange((index + 1) % count)}>
        <ArrowRight size={19} />
      </IconButton>
    </div>
  )
}
export function Save({ name, label, content }: { name: string; label: string; content: string | null }) {
  return (
    <fieldset className="save" disabled={!content}>
      <DownloadButton name={name} label={label} getText={() => content ?? ''} />
    </fieldset>
  )
}
export function Attribution({ id, note }: { id: Commission; note: string }) {
  return (
    <footer>
      <div className="bound credit">
        <p>架空の制作例です。{note}</p>
        <a href={studioPath(id)}>
          依頼と設計を見る <ArrowUpRight size={16} />
        </a>
      </div>
    </footer>
  )
}
