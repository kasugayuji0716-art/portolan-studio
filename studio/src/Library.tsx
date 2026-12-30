import { ArrowUpRight, LibraryBig } from 'lucide-react'
import { Frame } from './Shell'
import { Gallery } from './Gallery'
import { parts, groups, levels, summarize, revision, version, type Group } from './inventory'
import { repo, home } from '../paths'
import s from './library.module.css'

export function Library({ group = '' }: { group?: Group | '' }) {
  return (
    <Frame view="library">
      <div className={s.heading}>
        <div>
          <p className="eyebrow">
            <LibraryBig size={16} />
            OPEN YARD <span>/</span> Next.js + TypeScript
          </p>
          <h1>
            部品ライブラリ <span>{parts.length}</span>
          </h1>
        </div>
        <a className="secondary" href={repo + '/tree/' + revision + '/registry/v4'}>
          GitHub<span className={s.long}>の正本</span>
          <ArrowUpRight size={16} />
        </a>
      </div>
      <div className="ss-older">
        <a href={home + 'patterns/'}>
          3案件の組み合わせと採用先を見る <ArrowUpRight size={16} />
        </a>
      </div>
      <Gallery
        categories={groups}
        parts={parts.map(summarize)}
        levels={levels}
        group={group}
        version={version}
      />
    </Frame>
  )
}
