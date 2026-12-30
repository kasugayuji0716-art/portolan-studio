'use client'
import { useReady } from '../Ready'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import {
  Search,
  LayoutGrid,
  MousePointer2,
  MousePointerClick,
  SlidersHorizontal,
  Compass,
  Type,
  ImageIcon,
  PanelsTopLeft,
  ListTree,
  MessageSquareText,
  PanelRightOpen,
  Rows3,
  ChevronRight,
  X,
  ChevronDown,
  RotateCcw,
  Layers3,
  ChevronsUp,
} from 'lucide-react'
import { groupUrl, partUrl, library } from '../paths'
import type { Summary, Group, Level } from './inventory'
import { hasExample } from './demoIds'
import s from './library.module.css'

const icons = {
  actions: MousePointer2,
  select: SlidersHorizontal,
  navigation: Compass,
  identity: Type,
  media: ImageIcon,
  cards: PanelsTopLeft,
  info: ListTree,
  feedback: MessageSquareText,
  dialogs: PanelRightOpen,
  sections: Rows3,
}
type Category = { id: Group | ''; name: string; count: number }
type Props = {
  categories: Category[]
  parts: Summary[]
  levels: Record<Level, string>
  group: Group | ''
  version: string
}
const normal = (str: string) => str.normalize('NFKC').trim().toLowerCase()
export function Gallery({ categories, parts, levels, group, version }: Props) {
  const ready = useReady()
  const [query, setQuery] = useState('')
  const [level, setLevel] = useState('')
  const [standalone, limit] = useState(false)
  const [interactive, showDemos] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const all: Category[] = [{ id: '', name: 'すべての部品', count: parts.length }, ...categories]
  const current = all.find((g) => g.id === group)!
  const filters = [['', 'すべて'], ...Object.entries(levels)]
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    setQuery((params.get('q') ?? '').slice(0, 80))
    const value = params.get('level') ?? ''
    setLevel(Object.hasOwn(levels, value) ? value : '')
    limit(params.get('free') === '1')
    showDemos(params.get('demo') === '1')
    function shortcut(e: KeyboardEvent) {
      if (
        e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        document.activeElement !== input.current
      ) {
        e.preventDefault()
        input.current?.focus()
      }
    }
    addEventListener('keydown', shortcut)
    return () => removeEventListener('keydown', shortcut)
  }, [levels])
  function suffix(q = query, kind = level, free = standalone, demo = interactive) {
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (kind) params.set('level', kind)
    if (free) params.set('free', '1')
    if (demo) params.set('demo', '1')
    return params.size ? '?' + params.toString() : ''
  }
  function update(q: string, kind: string, free: boolean, demo = interactive) {
    setQuery(q)
    setLevel(kind)
    limit(free)
    showDemos(demo)
    window.history.replaceState(null, '', groupUrl(group) + suffix(q, kind, free, demo))
  }
  const terms = normal(query).split(/\s+/)
  const categoryName = (id: Group) => categories.find((c) => c.id === id)!.name
  const filtered = parts.filter((p) => {
    if (interactive && !hasExample(p.id)) return false
    if ((group && p.category !== group) || (level && p.level !== level) || (standalone && p.usesContext))
      return false
    const fields = normal([p.name, p.id, p.purpose, categoryName(p.category), levels[p.level]].join(' '))
    return terms.every((q) => fields.includes(q))
  })
  const active = query || level || standalone || interactive
  return (
    <div className={s.layout}>
      <aside className={s.side}>
        <div className={s.catTitle}>
          <h2>カテゴリ</h2>
          <span>{categories.length}</span>
        </div>
        <nav aria-label="部品カテゴリ">
          {all.map((c) => {
            const Icon = c.id ? icons[c.id] : LayoutGrid
            return (
              <a
                key={c.id}
                aria-current={group === c.id ? 'page' : undefined}
                href={groupUrl(c.id) + suffix()}
              >
                <Icon size={17} />
                {c.name}
                <span>{c.count}</span>
              </a>
            )
          })}
        </nav>
        <div className={s.version}>
          <Layers3 size={15} />
          OPEN YARD <span>v{version}</span>
        </div>
      </aside>
      <section className={s.results} aria-label="部品一覧">
        <div className={s.tools}>
          <label className={s.search}>
            <Search size={19} />
            <input
              disabled={!ready}
              type="search"
              aria-label="部品を検索"
              ref={input}
              value={query}
              placeholder="部品名・用途で検索"
              maxLength={80}
              onChange={(e) => update(e.target.value, level, standalone)}
            />
            {query ? (
              <button
                disabled={!ready}
                type="button"
                aria-label="検索語を消す"
                onClick={() => {
                  update('', level, standalone)
                  input.current?.focus()
                }}
              >
                <X size={17} />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
          </label>
          <label className={s.mobileCategories}>
            <LayoutGrid size={16} />
            <select
              disabled={!ready}
              aria-label="部品カテゴリ"
              value={group}
              onChange={(e) => location.assign(groupUrl(e.target.value) + suffix())}
            >
              {all.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}（{c.count}）
                </option>
              ))}
            </select>
            <ChevronDown size={17} />
          </label>
          <div className={s.levels} role="group" aria-label="部品の大きさ">
            {filters.map(([key, name]) => (
              <button
                disabled={!ready}
                key={key}
                type="button"
                aria-pressed={key === level}
                onClick={() => update(query, key, standalone)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
        <div className={s.row}>
          <h2 aria-live="polite">
            {current.name}
            <span>{filtered.length}件</span>
          </h2>
          <div className={s.checks}>
            <label className={s.check}>
              <input
                disabled={!ready}
                type="checkbox"
                checked={interactive}
                onChange={(e) => update(query, level, standalone, e.target.checked)}
              />
              動作を試せる
            </label>
            <label className={s.check}>
              <input
                disabled={!ready}
                type="checkbox"
                checked={standalone}
                onChange={(e) => update(query, level, e.target.checked)}
              />
              見学プランの状態に依存しない
            </label>
          </div>
        </div>
        {filtered.length ? (
          <div className={s.grid}>
            {filtered.map((p, i) => (
              <a key={p.id} href={partUrl(p.id)} className={s.card} data-part={p.id}>
                <div className={s.stage}>
                  <div className={s.picture}>
                    <Image
                      src={p.image}
                      alt=""
                      fill
                      loading={i < 6 ? 'eager' : 'lazy'}
                      unoptimized
                      style={{ objectFit: 'contain' }}
                    />
                  </div>
                </div>
                <div className={s.caption}>
                  <div className={s.tags}>
                    <span>{categoryName(p.category)}</span>
                    <i />
                    {levels[p.level]}
                    {hasExample(p.id) && (
                      <span className={s.liveMark} title="動作を試せる">
                        <MousePointerClick size={15} aria-label="動作を試せる" role="img" />
                      </span>
                    )}
                  </div>
                  <h3>{p.name}</h3>
                  <code>{p.id}</code>
                  <ChevronRight size={17} />
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div className={s.empty}>
            <Search size={30} />
            <h3>該当する部品がありません</h3>
            {active && (
              <button disabled={!ready} type="button" onClick={() => update('', '', false, false)}>
                <RotateCcw size={15} />
                絞り込みを解除
              </button>
            )}
            {group && (
              <a href={library}>
                全カテゴリを見る
                <ChevronRight size={15} />
              </a>
            )}
          </div>
        )}
        {filtered.length > 6 && (
          <a className={s.up} href="#content">
            <ChevronsUp size={17} />
            一覧の先頭へ
          </a>
        )}
      </section>
    </div>
  )
}
