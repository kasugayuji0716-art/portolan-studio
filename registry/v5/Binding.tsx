'use client'
import { ArrowUpRight, ArrowRight, Bookmark, Check, ChevronRight } from 'lucide-react'
import { ActionLink } from '../v4/navigation/ActionLink'
import { useScene, photoById, type Block } from './scene'
import { assets, counter } from './routes'
import type { Design } from './contract'
import type { ReactNode } from 'react'
export function Photo({
  id,
  first = false,
  className = '',
  decorative = false,
}: {
  id: string
  first?: boolean
  className?: string
  decorative?: boolean
}) {
  const p = photoById(id)
  return (
    <img
      className={'photo ' + className}
      src={assets + 'media/' + id + '.webp'}
      width={p.width}
      height={p.height}
      alt={decorative ? '' : p.alt}
      loading={first ? 'eager' : 'lazy'}
      fetchPriority={first ? 'high' : 'auto'}
      data-photo={id}
    />
  )
}
export function Ornament({
  recipe,
  number,
  total,
  name,
  label,
}: {
  recipe: Design['brand']['signature']
  number: number
  total: number
  name: string
  label: string
}) {
  const values = {
    number: recipe.atoms.includes('bracket') ? '[ ' + counter(number) + ' ]' : counter(number),
    total: counter(total),
    label,
    brand: name,
    rule: '',
    square: '',
    disc: '',
    cross: '+',
    slash: '/',
    bracket: '',
  }
  return (
    <span
      className="signature"
      data-recipe={recipe.id}
      data-shape={recipe.shape}
      data-gap={recipe.gap}
      data-ink={recipe.ink}
    >
      {recipe.atoms.map((a) =>
        a !== 'bracket' ? (
          <span key={a} data-atom={a} aria-hidden={!['number', 'total', 'label', 'brand'].includes(a)}>
            {values[a]}
          </span>
        ) : null,
      )}
    </span>
  )
}
export function Mark({ number, label, total }: { number?: number; label: string; total?: number }) {
  const { position, leaf, items, brief, design } = useScene()
  const page =
    leaf === 'home'
      ? 1
      : leaf === 'detail'
        ? position + (items.length ? 1 : 2)
        : items.length
          ? items.length + 1
          : 3
  return (
    <Ornament
      recipe={design.brand.signature}
      name={brief.name}
      number={number ?? page}
      total={total ?? Math.max(items.length, 1) + 2}
      label={label}
    />
  )
}
export function Headline({ block, primary = false }: { block: Block; primary?: boolean }) {
  const Tag = primary ? 'h1' : 'h2'
  return (
    <Tag className="headline" data-lines={block.line2 ? 2 : 1}>
      <span>{block.line1}</span>
      {block.line2 && <span>{block.line2}</span>}
    </Tag>
  )
}
export function Copy({
  block,
  primary = false,
  children,
  mark = false,
}: {
  block: Block
  primary?: boolean
  children?: ReactNode
  mark?: boolean
}) {
  return (
    <div className="copy">
      {mark ? <Mark label={block.english} /> : <p className="overline">{block.english}</p>}
      <Headline block={block} primary={primary} />
      {block.copy && <p className="prose">{block.copy}</p>}
      {children}
    </div>
  )
}
export function Follow({
  href,
  label,
  kind = 'text',
}: {
  href: string
  label: string
  kind?: 'text' | 'solid' | 'ghost' | 'next'
}) {
  return (
    <ActionLink href={href} className={'follow follow-' + kind}>
      <span>{label}</span>
      {kind === 'ghost' ? (
        <ChevronRight size={16} />
      ) : kind === 'next' ? (
        <ArrowUpRight size={19} />
      ) : (
        <ArrowRight size={19} />
      )}
    </ActionLink>
  )
}
export function Save({ id, compact = false }: { id: string; compact?: boolean }) {
  const { brand, saved, change, items, ready } = useScene()
  if (brand !== 'tohaku') return null
  const selected = saved.includes(id)
  const title = items.find((i) => i.id === id)?.name
  return (
    <button
      type="button"
      className={'save-piece ' + (compact ? 'is-compact' : '')}
      disabled={!ready}
      onClick={() => change(id)}
      title={selected ? '候補から外す' : '候補に保存'}
      aria-label={title + 'を候補に保存'}
      aria-pressed={selected}
    >
      {selected && !compact ? (
        <Check size={18} />
      ) : (
        <Bookmark fill={selected ? 'currentColor' : 'none'} size={19} />
      )}
      {!compact && (selected ? '候補に保存済み' : '候補に保存する')}
    </button>
  )
}
