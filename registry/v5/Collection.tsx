'use client'
import { useState, useRef } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, X, Bookmark, Expand } from 'lucide-react'
import { ActionLink } from '../v4/navigation/ActionLink'
import { SlideCounter } from '../v4/identity/SlideCounter'
import { ChoiceGroup } from '../v4/select/ChoiceGroup'
import { IconButton } from '../v4/actions/IconButton'
import { FactList } from '../v4/info/FactList'
import { useScene, type Block } from './scene'
import { counter } from './routes'
import { Copy, Mark, Photo, Follow, Save } from './Binding'

export function Panorama({ block }: { block: Block }) {
  const { items, link, ready } = useScene()
  const [active, focus] = useState(0)
  const item = items[active]
  const move = (amount: number) => focus((v) => (v + amount + items.length) % items.length)
  const start = useRef<[number, number] | null>(null)
  return (
    <div
      className="panorama"
      role="region"
      aria-label={block.english}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') move(1)
        if (e.key === 'ArrowLeft') move(-1)
      }}
      onTouchStart={(e) => {
        start.current = [e.touches[0].clientX, e.touches[0].clientY]
      }}
      onTouchEnd={(e) => {
        if (!start.current) return
        const dx = e.changedTouches[0].clientX - start.current[0],
          dy = e.changedTouches[0].clientY - start.current[1]
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) move(dx < 0 ? 1 : -1)
        start.current = null
      }}
    >
      <div className="pan-photo">
        <Photo key={item.id} id={item.id} first />
      </div>
      <div className="pan-art" aria-live="polite" aria-atomic="true">
        <Mark label={block.english} number={active + 1} total={items.length} />
        {block.variant === 'margin' ? (
          <>
            <h1 className="pan-title">
              <span>{block.line1}</span>
              <span>{block.line2}</span>
            </h1>
            <p className="prose">{active === 0 ? block.copy : item.story}</p>
            <p className="pan-meta">
              {item.name}
              <span>/</span>
              {item.english}
            </p>
          </>
        ) : (
          <>
            <h1 className="pan-title">
              <span className="a11y">
                {block.line1}
                {block.line2}　
              </span>
              {item.name}
            </h1>
            <p className="pan-meta">
              {item.english}
              <span>/</span>
              {item.type}
              <span>{item.meta}</span>
            </p>
          </>
        )}
        <Follow href={link('detail', item.id)} label={block.action || '作品を見る'} />
      </div>
      <fieldset className="pan-navigation" disabled={!ready}>
        <SlideCounter current={counter(active + 1)} total={items.length} />
        <div className="pan-ticks" aria-hidden="true">
          {items.map((_p, i) => (
            <i key={i} className={i === active ? 'is-active' : ''} />
          ))}
        </div>
        <IconButton label="前の作品" onPress={() => move(-1)}>
          <ArrowLeft size={21} />
        </IconButton>
        <IconButton label="次の作品" onPress={() => move(1)}>
          <ArrowRight size={21} />
        </IconButton>
      </fieldset>
    </div>
  )
}
export function StillLife({ block }: { block: Block }) {
  const { items } = useScene()
  const counterpoint = items.find((i) => i.id !== block.image && i.altPhoto !== block.image)!
  return (
    <div className="still">
      <div className="still-word">
        <Copy block={block} primary mark>
          <Follow href="#collection" label={block.action || '一覧を見る'} />
        </Copy>
      </div>
      <div className="still-frame">
        <Photo first id={block.image} />
      </div>
      {block.variant === 'paired' && (
        <div className="still-inset">
          <Photo id={counterpoint.id} first />
        </div>
      )}
    </div>
  )
}
export function IndexGrid({ block }: { block: Block }) {
  const { items, brand, link, ready, allowSave } = useScene()
  const [filter, select] = useState('すべて')
  const types = ['すべて', ...new Set(items.map((i) => i.type))]
  const subset = items.filter((i) => filter === 'すべて' || i.type === filter)
  return (
    <div className="collection-body width" id="collection">
      <div className="index-head">
        <Copy block={block} />
        <fieldset className="options" disabled={!ready}>
          <ChoiceGroup
            label="用途で絞り込む"
            value={filter}
            options={types.map((value) => ({ label: value, value }))}
            onSelect={select}
          />
        </fieldset>
      </div>
      {brand === 'tohaku' && !allowSave && (
        <p role="status">保存が制限されているので、候補はこのページを開いている間のみ残ります。</p>
      )}
      <p className="a11y" role="status">
        {filter}　{subset.length}件
      </p>
      <div className="index-items">
        {subset.map((item) => {
          const n = items.indexOf(item) + 1
          return (
            <article key={item.id} className="collection-item">
              <ActionLink href={link('detail', item.id)}>
                <div className="index-img">
                  <Photo id={item.id} />
                </div>
                <div className="item-heading">
                  <span className="item-num">{counter(n)}</span>
                  <div>
                    <h3>{item.name}</h3>
                    <p>{item.english}</p>
                  </div>
                  <div className="item-meta">
                    <span>{item.type}</span>
                    <span>{item.meta}</span>
                  </div>
                  <ArrowUpRight className="item-arrow" size={19} />
                </div>
                <p className="item-about">
                  {brand === 'sen'
                    ? item.facts[2][0] + '　' + item.facts[2][1]
                    : item.facts[0][1] + '　/　' + item.facts[2][1]}
                </p>
                <span className="a11y">{block.action || '詳しく見る'}</span>
              </ActionLink>
              <Save id={item.id} compact />
            </article>
          )
        })}
      </div>
    </div>
  )
}
export function ObjectView({ block }: { block: Block }) {
  const { item, link, brand, items, position, allowSave, ready } = useScene()
  const viewer = useRef<HTMLDialogElement>(null)
  const title = (
    <div className="object-title">
      <Mark label={block.english} number={position + 1} total={items.length} />
      <h1>{item.name}</h1>
      <div className="object-name">
        {item.english}
        <span>{item.type}</span>
      </div>
    </div>
  )
  return (
    <div className="object-layout width">
      {block.variant === 'wide' && title}
      <div className="object-photo">
        <button
          className="inspect-photo"
          type="button"
          disabled={!ready}
          aria-label={item.name + 'の写真を拡大'}
          onClick={() => viewer.current?.showModal()}
        >
          <Photo first id={item.id} />
          <span aria-hidden="true">
            <Expand size={19} />
          </span>
        </button>
        <dialog
          className="full-photo"
          ref={viewer}
          aria-label={item.name + 'の写真'}
          onClick={(e) => {
            if (e.target === e.currentTarget) viewer.current?.close()
          }}
        >
          <button type="button" aria-label="拡大写真を閉じる" onClick={() => viewer.current?.close()}>
            <X size={23} />
          </button>
          <Photo id={item.id} />
        </dialog>
      </div>
      <div className="object-caption">
        {block.variant !== 'wide' && title}
        <p className="prose">{item.story}</p>
        {brand === 'tohaku' && (
          <div className="object-price">
            {item.meta}
            <small>税込・参考価格</small>
          </div>
        )}
        <Save id={item.id} />
        {brand === 'tohaku' && !allowSave && <p role="status">このページ内のみ保存できます。</p>}
        <div className="object-back">
          <Follow
            label={brand === 'sen' ? '作品一覧に戻る' : '器の一覧に戻る'}
            href={link('home') + '#collection'}
          />
        </div>
      </div>
    </div>
  )
}
export function Specifications({ block }: { block: Block }) {
  const { item, brand } = useScene()
  const label: [string, string] = [brand === 'sen' ? '計画年' : '参考価格', item.meta]
  return (
    <div className="specs width">
      <figure>
        <Photo id={brand === 'tohaku' ? item.id : item.altPhoto} />
      </figure>
      <div>
        <Copy block={{ ...block, copy: item.detail }} />
        <div className="facts">
          <FactList items={[label, ...item.facts]} />
        </div>
      </div>
    </div>
  )
}
export function NextWork({ block }: { block: Block }) {
  const { items, position, link } = useScene()
  const next = items[(position + 1) % items.length]
  return (
    <div className="next-piece width">
      <ActionLink href={link('detail', next.id)}>
        {block.variant === 'photo' && <Photo id={next.id} />}
        <span>
          <span className="overline">
            {block.english}　/　{counter(items.indexOf(next) + 1)}
          </span>
          <span className="next-title">{next.name}</span>
        </span>
        <span className="next-hint">
          {block.action || block.line1}
          <ArrowRight size={26} />
        </span>
      </ActionLink>
    </div>
  )
}
export function Favourites({ dialog }: { dialog: React.RefObject<HTMLDialogElement | null> }) {
  const { items, saved, allowSave, link } = useScene()
  return (
    <dialog
      ref={dialog}
      className="favourites"
      aria-labelledby="saved-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) dialog.current?.close()
      }}
    >
      <div>
        <div className="saved-head">
          <h2 id="saved-title">
            候補の器 <span>{saved.length}</span>
          </h2>
          <IconButton label="閉じる" onPress={() => dialog.current?.close()}>
            <X />
          </IconButton>
        </div>
        <p className="saved-note">
          {allowSave ? '候補はこのブラウザに保存されます。' : '候補はこのページでのみ表示できます。'}
        </p>
        {saved.length ? (
          items
            .filter((i) => saved.includes(i.id))
            .map((i) => (
              <div key={i.id} className="saved-row">
                <a href={link('detail', i.id)}>
                  <Photo id={i.id} />
                  <span>
                    {i.name}
                    <small>
                      {i.meta}　/　{i.facts[0][1]}
                    </small>
                  </span>
                </a>
                <Save id={i.id} compact />
              </div>
            ))
        ) : (
          <div className="saved-empty">
            <Bookmark />
            <p>
              気になる器のしおりを押すと、
              <br />
              ここで見比べられます。
            </p>
          </div>
        )}
        <a
          className="saved-browse"
          href={link('home') + '#collection'}
          onClick={() => dialog.current?.close()}
        >
          器の一覧へ <ArrowRight size={18} />
        </a>
      </div>
    </dialog>
  )
}
