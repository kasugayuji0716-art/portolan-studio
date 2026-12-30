import { ArrowUpRight, LibraryBig } from 'lucide-react'
import { Frame } from './Shell'
import { Gallery } from './Gallery'
import { items, libraryGroups, levels, type Group } from './inventory'
import { home } from '../paths'
import s from './library.module.css'

export function Library({ group = '' }: { group?: Group | '' }) {
  return (
    <Frame view="library">
      <div className={s.heading}>
        <div>
          <p className="eyebrow">
            <LibraryBig size={16} />
            Next.js <span>/</span> TypeScript
          </p>
          <h1>
            部品ライブラリ <span>{items.length}</span>
          </h1>
        </div>
        <a className="secondary" href={home + 'patterns/'}>
          組み合わせ<span className={s.long}>の条件</span>
          <ArrowUpRight size={16} />
        </a>
      </div>
      <Gallery
        categories={libraryGroups}
        parts={items}
        levels={levels}
        group={group}
        reused={items.filter((p) => p.portable).length}
      />
    </Frame>
  )
}
