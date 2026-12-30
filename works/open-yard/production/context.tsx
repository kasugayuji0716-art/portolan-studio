import { createContext, useContext, useState, useEffect, useMemo, useRef, type ReactNode } from 'react'
import {
  canAdd,
  restore,
  timeline,
  visits,
  dateLabel,
  type Day,
  type Program,
  type Visit,
  type Venue,
} from './plan'

export type Copy = {
  id: string
  latin: string
  title: string
  lead: string
  detail: string
  focus: string
}
export type SiteData = {
  ops: Program
  brand: string
  name: string
  headline: string
  cover: string
  order: string[]
  copy: Copy[]
  images: { slug: string; alt: string }[]
  key: string
}
export type View = { site: SiteData; base: string; guide: boolean }
export function useSchedule({ site, base, guide }: View) {
  const ops = site.ops
  const all = useMemo(() => visits(ops), [ops])
  const days = ops.dates.map(dateLabel)
  const [day, setDay] = useState<Day>(0)
  const [kind, setKind] = useState('すべて')
  const [selected, pick] = useState<Visit[]>([])
  const [sheet, setSheet] = useState(false)
  const [detail, openDetail] = useState<Venue | null>(null)
  const [signal, announce] = useState('')
  const [restored, setRestored] = useState(false)
  const [local, setLocal] = useState(true)
  const [problem, setProblem] = useState<Visit | null>(null)
  const incoming = useRef<Visit[] | null>(null)
  useEffect(() => {
    function sync() {
      try {
        const saved = localStorage.getItem(site.key)
        const appointments = restore(saved ? JSON.parse(saved) : [], all, ops)
        incoming.current = appointments
        pick(appointments)
        setProblem(null)
      } catch {
        setLocal(false)
      }
    }
    function update(e: StorageEvent) {
      if (e.key === site.key || e.key === null) sync()
    }
    function show(e: PageTransitionEvent) {
      if (e.persisted) sync()
    }
    sync()
    setRestored(true)
    window.addEventListener('storage', update)
    window.addEventListener('pageshow', show)
    return () => {
      window.removeEventListener('storage', update)
      window.removeEventListener('pageshow', show)
    }
  }, [site.key, ops, all])
  useEffect(() => {
    if (!restored || !local || selected === incoming.current) return
    try {
      localStorage.setItem(site.key, JSON.stringify(selected.map((v) => v.id)))
    } catch {
      setLocal(false)
    }
  }, [selected, site.key, restored, local])
  useEffect(() => {
    if (!signal) return
    const id = setTimeout(() => announce(''), 3300)
    return () => clearTimeout(id)
  }, [signal])
  function choose(v: Visit) {
    const issue = canAdd(selected, v, ops)
    const text =
      v.venue.craft +
      ' ' +
      String(Math.floor(v.start / 60)) +
      ':' +
      String(v.start % 60).padStart(2, '0')
    if (issue?.type === 'duplicate') {
      pick(selected.filter((item) => item.id !== v.id))
      announce(text + ' を外しました')
    } else if (issue) {
      setProblem(v)
      return
    } else {
      pick(timeline([...selected, v]))
      announce(text + ' をプランに追加しました')
    }
    setProblem(null)
  }
  function replace(v: Visit) {
    const others = selected.filter((item) => !(item.day === v.day && item.venue.id === v.venue.id))
    if (canAdd(others, v, ops)) return
    pick(timeline([...others, v]))
    announce(v.venue.craft + ' の見学時間を変更しました')
    setProblem(null)
  }
  function changeDay(d: Day) {
    setDay(d)
    setProblem(null)
  }
  function filter(name: string) {
    setKind(name)
    setProblem(null)
  }
  function copy(id: string) {
    return site.copy.find((c) => c.id === id)!
  }
  function image(id: string) {
    return { src: base + 'media/' + id + '.webp', alt: site.images.find((p) => p.slug === id)!.alt }
  }
  function addCourse(slots: Visit[]) {
    const combined = [...selected]
    for (const item of slots) {
      if (combined.some((v) => v.id === item.id)) continue
      if (canAdd(combined, item, ops)) return
      combined.push(item)
    }
    pick(timeline(combined))
    setProblem(null)
    setSheet(true)
  }
  const ordered = site.order.map((id) => ops.venues.find((v) => v.id === id)!)
  return {
    site,
    base,
    guide,
    ops,
    all,
    day,
    days,
    kind,
    selected,
    sheet,
    setSheet,
    detail,
    openDetail,
    signal,
    problem,
    setProblem,
    choose,
    replace,
    changeDay,
    filter,
    copy,
    image,
    ordered,
    local,
    addCourse,
  }
}
type Store = ReturnType<typeof useSchedule>
const EventContext = createContext<Store | null>(null)
export function EventProvider({ children, ...view }: View & { children: ReactNode }) {
  return <EventContext.Provider value={useSchedule(view)}>{children}</EventContext.Provider>
}
export function useEvent() {
  const state = useContext(EventContext)
  if (!state) throw Error('EventProvider が必要です。')
  return state
}
