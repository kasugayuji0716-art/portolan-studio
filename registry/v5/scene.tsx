'use client'
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
  type CSSProperties,
} from 'react'
import { briefs, type Work, type Brand, type Leaf } from '../../works/series/briefs'
import type { Design, Block } from './contract'
import { colorways } from './catalog'
import { hrefFor } from './routes'
import photos from '../../works/series/photography.json'

export type { Block }
export type Piece = Work & Design['items'][number]
export type Project = {
  key: Brand
  leaf: Leaf
  id: string
  design: Design
}
export type Display = {
  brand: Brand
  leaf: Leaf
  brief: (typeof briefs)[Brand]
  design: Design
  item: Piece
  items: Piece[]
  position: number
  ready: boolean
  saved: string[]
  allowSave: boolean
  change: (id: string) => void
  showSaved: () => void
  link: (leaf: Leaf, id?: string) => string
}
const Scene = createContext<Display | null>(null)
export function useScene() {
  const value = useContext(Scene)
  if (!value) throw Error('ページの設定がありません')
  return value
}
export const photoById = (id: string) => {
  const image = photos.find((p) => p.id === id)
  if (!image) throw Error('未登録の写真 ' + id)
  return image
}
export function designColors(d: Design) {
  const palette = colorways[d.brand.palette as keyof typeof colorways]
  return {
    '--paper': palette.paper,
    '--ink': palette.ink,
    '--accent': palette.accent,
    '--soft': palette.soft,
  } as CSSProperties
}
export function useStored<T>(name: string, initial: T, parse: (value: unknown) => T) {
  const [state, setState] = useState(initial)
  const [saved, canSave] = useState(true)
  const [ready, done] = useState(false)
  useEffect(() => {
    function restore() {
      try {
        const raw = localStorage.getItem(name)
        setState(raw ? parse(JSON.parse(raw)) : initial)
        canSave(true)
      } catch {
        canSave(false)
      }
    }
    restore()
    done(true)
    const sync = (e: StorageEvent) => {
      if (e.key === name || e.key === null) restore()
    }
    const revisit = (e: PageTransitionEvent) => {
      if (e.persisted) restore()
    }
    window.addEventListener('storage', sync)
    window.addEventListener('pageshow', revisit)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('pageshow', revisit)
    }
  }, [name])
  function update(next: T) {
    setState(next)
    try {
      localStorage.setItem(name, JSON.stringify(next))
      canSave(true)
    } catch {
      canSave(false)
    }
  }
  return [state, update, saved, ready] as const
}
export function Blueprint({
  project,
  showSaved,
  children,
}: {
  project: Project
  showSaved: () => void
  children: ReactNode
}) {
  const { key: brand, leaf, id, design } = project
  const brief = briefs[brand]
  const items: Piece[] = design.items.map((v) => ({ ...brief.items.find((p) => v.id === p.id)!, ...v }))
  const position = Math.max(
    items.findIndex((i) => i.id === id),
    0,
  )
  const [saved, update, allowSave, ready] = useStored<string[]>(
    'portolan:' + brand + ':favourites:v1',
    [],
    (v) => (Array.isArray(v) ? items.filter((i) => v.includes(i.id)).map((i) => i.id) : []),
  )
  const change = (id: string) => {
    if (ready && brand === 'tohaku')
      update(saved.includes(id) ? saved.filter((s) => s !== id) : [...saved, id])
  }
  return (
    <Scene.Provider
      value={{
        brand,
        leaf,
        brief,
        design,
        item: items[position],
        items,
        position,
        ready,
        saved,
        allowSave,
        change,
        showSaved,
        link: (view, item) => hrefFor(brand, view, item),
      }}
    >
      {children}
    </Scene.Provider>
  )
}
