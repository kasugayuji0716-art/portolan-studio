'use client'

import { useRef, type ComponentType } from 'react'
import { ArrowUpRight, Bookmark, ArrowUp, ArrowRight } from 'lucide-react'
import { Disclosure } from '../v4/feedback/Disclosure'
import { Mark, Photo, Copy, Follow } from './Binding'
import { Blueprint, useScene, designColors, type Project, type Block } from './scene'
import {
  Panorama,
  StillLife,
  IndexGrid,
  ObjectView,
  Specifications,
  NextWork,
  Favourites,
} from './Collection'
import { Launch, Desk, Estimator, PlanTable, Method } from './Proof'
import { catalog, type PartId } from './catalog'
import { recordOf } from './routes'
import { home } from '../../studio/paths'

function Chapter({ block }: { block: Block }) {
  return (
    <div className="chapter width">
      <Copy block={block} primary mark />
    </div>
  )
}
function Manifesto({ block }: { block: Block }) {
  return (
    <div className="manifesto width">
      <Copy block={block} />
    </div>
  )
}
function PhotoEssay({ block }: { block: Block }) {
  const { leaf, item } = useScene()
  const id = leaf === 'detail' ? item.altPhoto : block.image
  return (
    <div className="essay width">
      <div>
        <Photo id={id} />
      </div>
      <Copy block={block} />
    </div>
  )
}
function Questions({ block }: { block: Block }) {
  const { brief } = useScene()
  return (
    <div className="questions width">
      <Copy block={block} />
      <div className="answers">
        {brief.faq.map(([q, a]) => (
          <Disclosure key={q} question={q} answer={a} />
        ))}
      </div>
    </div>
  )
}
function Door({ block }: { block: Block }) {
  const { leaf, link, brand } = useScene()
  const to =
    brand === 'cuepin' ? (leaf === 'detail' ? 'more' : 'detail') : leaf === 'home' ? 'more' : 'home'
  return (
    <div className="door width">
      <Copy block={block} />
      <Follow
        href={link(to) + (to === 'home' ? '#collection' : '')}
        label={block.action || '詳しく見る'}
        kind={brand === 'cuepin' ? 'solid' : 'next'}
      />
    </div>
  )
}
const views: Record<PartId, ComponentType<{ block: Block }>> = {
  Chapter,
  Panorama,
  StillLife,
  IndexGrid,
  ObjectView,
  Specifications,
  NextWork,
  PhotoEssay,
  Manifesto,
  Door,
  Questions,
  Launch,
  Desk,
  Method,
  Estimator,
  PlanTable,
}
function Logo() {
  const { brand, link, brief } = useScene()
  return (
    <a className="wordmark" aria-label={brief.name + ' ホーム'} href={link('home')}>
      {brand === 'sen' ? (
        <>
          <span className="sen-glyph" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>
            SENKEI<small>Architects</small>
          </span>
        </>
      ) : brand === 'tohaku' ? (
        <>
          <b>土白</b>
          <span>TOHAKU</span>
        </>
      ) : (
        <>
          <span className="cue-mark" aria-hidden="true">
            <i />
          </span>
          Cuepin
        </>
      )}
    </a>
  )
}
function Navigation() {
  const { brand, leaf, link, showSaved, saved, ready } = useScene()
  return (
    <header className="mast">
      <div className="mast-inner">
        <Logo />
        {brand === 'cuepin' ? (
          <nav aria-label="メイン">
            <a href={link('home') + '#steps'} className="steps-link">
              使い方
            </a>
            <a href={link('more')} aria-current={leaf === 'more' ? 'page' : undefined}>
              料金
            </a>
            {leaf === 'detail' ? (
              <a className="nav-review" href={link('home')}>
                紹介に戻る <ArrowUpRight size={16} />
              </a>
            ) : (
              <a className="nav-review" href={link('detail')}>
                デモを試す <ArrowRight size={16} />
              </a>
            )}
          </nav>
        ) : (
          <nav aria-label="メイン">
            <a href={link('home') + '#collection'}>
              {brand === 'sen' ? (
                <>
                  <span lang="en">Works</span>
                  <small>作品一覧</small>
                </>
              ) : (
                '器の一覧'
              )}
            </a>
            <a href={link('more')} aria-current={leaf === 'more' ? 'page' : undefined}>
              {brand === 'sen' ? (
                <>
                  <span lang="en">Studio</span>
                  <small>設計室</small>
                </>
              ) : (
                '土と窯'
              )}
            </a>
            {brand === 'tohaku' && (
              <button
                type="button"
                disabled={!ready}
                aria-label={'候補の器 ' + saved.length + '件'}
                onClick={showSaved}
              >
                <Bookmark size={19} />
                <span>{saved.length}</span>
              </button>
            )}
          </nav>
        )}
      </div>
    </header>
  )
}
function Colophon() {
  const { brand, brief, leaf, link } = useScene()
  return (
    <footer className="colophon">
      <div className="width">
        <div className="end-nav">
          <Mark
            label={
              brand === 'sen' ? 'Senkei Architects' : brand === 'tohaku' ? 'Tohaku Ceramics' : 'Cuepin'
            }
          />
          <div>
            <a href={link('home')}>{brief.name}</a>
            <a
              href={
                link(leaf === 'more' ? 'home' : 'more') +
                (leaf === 'more' && brand !== 'cuepin' ? '#collection' : '')
              }
            >
              {leaf === 'more' ? brief.routes.home.title : brief.routes.more.title}
            </a>
            <a href="#top" aria-label="先頭に戻る">
              <ArrowUp size={20} />
            </a>
          </div>
        </div>
        <div className="end-note">
          <span>
            架空の{brief.sector}を題材にした個人制作です。
            {brand === 'sen'
              ? '建物の写真は設計習作のためのイメージです。'
              : brand === 'tohaku'
                ? '作品はイメージです。販売は行いません。'
                : '実際の契約や送信は行いません。'}
          </span>
          <div>
            <a href={home + 'THIRD_PARTY_NOTICES.txt'}>写真・書体の出典</a>
            <a href={recordOf(brand)}>
              制作記録 <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
function Rendered() {
  const { design, leaf, brand, ready } = useScene()
  const blocks = design[leaf].blocks
  return (
    <div
      className={'site ' + brand + ' font-' + design.brand.typeface + ' space-' + design.brand.space}
      id="top"
      data-ready={ready}
      data-palette={design.brand.palette}
      data-page={leaf}
      data-lead={blocks[0].part}
      data-first={blocks[0].variant}
      style={designColors(design)}
    >
      <a className="skip" href="#main">
        本文へ
      </a>
      <Navigation />
      <main id="main" tabIndex={-1}>
        {blocks.map((block, index) => {
          const View = views[block.part]
          return (
            <section
              key={block.part}
              className={'block ' + catalog[block.part].slot}
              data-part={block.part}
              data-variant={block.variant}
              data-order={index}
              id={block.part === 'Method' ? 'steps' : undefined}
            >
              <View block={block} />
            </section>
          )
        })}
      </main>
      <Colophon />
    </div>
  )
}
export function SitePage({ project }: { project: Project }) {
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <Blueprint project={project} showSaved={() => dialog.current?.showModal()}>
      <Rendered />
      {project.key === 'tohaku' && (
        <div
          className={'site tohaku font-' + project.design.brand.typeface}
          style={designColors(project.design)}
        >
          <Favourites dialog={dialog} />
        </div>
      )}
    </Blueprint>
  )
}
