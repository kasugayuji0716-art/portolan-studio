import type { Catalog, Recipe, Section, Item, Tree, Directive, Result } from './contracts'
import { loadPhoto } from './registry'

export function esc(s: string) {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}
type Media = Map<string, string>
function image(lib: Catalog, media: Media, id: string) {
  const photo = lib.photos.find((p) => p.id === id)
  if (!photo || !media.has(id)) throw Error('画像の読み込みが完了していません。')
  return `<img alt="${esc(photo.alt)}" src="${media.get(id)}">`
}
function action(plan: Directive) {
  return `<a href="#cta" class="action">${esc(plan.action)}</a>`
}
const anchor = (r: Recipe, i: number) =>
  r.role === 'hero' ? 'hero' : r.role === 'end' ? 'cta' : 'part-' + i
function makeSection(
  block: Section,
  part: Recipe,
  i: number,
  plan: Directive,
  lib: Catalog,
  media: Media,
) {
  const id = anchor(part, i)
  const h = part.role === 'hero' ? 'h1' : 'h2'
  const render = (node: Tree, row?: Item, n = 0): string => {
    if (typeof node === 'string') {
      switch (node) {
        case 'eyebrow':
          return `<span class="eyebrow">${esc(block.eyebrow)}</span>`
        case 'heading':
          return `<${h}>${esc(block.title)}</${h}>`
        case 'body':
          return block.body ? '<p>' + esc(block.body) + '</p>' : ''
        case 'photo':
          return image(lib, media, block.photo!)
        case 'action':
          return action(plan)
        case 'finish':
          return `<details class="finish"><summary>${esc(plan.action)}</summary><p>架空の体験サイトです。実際の予約や送信は行いません。</p></details>`
        case 'index':
          return '<span class="index">' + String(n + 1).padStart(2, '0') + '</span>'
        case 'label':
          return '<h3>' + esc(row!.label) + '</h3>'
        case 'text':
          return '<p>' + esc(row!.text) + '</p>'
        case 'note':
          return '<strong class="note">' + esc(row!.note!) + '</strong>'
        case 'media':
          return image(lib, media, row!.photo!)
        default:
          throw Error('対応していないフィールドです。')
      }
    }
    const [kind, ...nodes] = node
    const children = (item?: Item, index = 0) =>
      nodes.map((child) => render(child, item, index)).join('')
    if (kind === 'fold')
      return (
        '<details class="fold"><summary>' +
        esc(row!.label) +
        '</summary>' +
        nodes
          .slice(1)
          .map((child) => render(child, row, n))
          .join('') +
        '</details>'
      )
    if (kind === 'each') return block.items.map(children).join('')
    if (kind === 'disclosure')
      return (
        '<div class="qa">' +
        block.items
          .map(
            (item, index) =>
              `<details><summary>${esc(item.label)}</summary>${children(item, index)}</details>`,
          )
          .join('') +
        '</div>'
      )
    if (kind === 'choices')
      return (
        `<fieldset class="options" aria-label="${esc(block.title)}">` +
        block.items
          .map(
            (item, index) =>
              `<label class="choice"><input type="radio" name="${id}" aria-controls="${id}-${index}" ${index === 0 ? 'checked' : ''}>${esc(item.label)}</label><div class="option" id="${id}-${index}">${children(item, index)}</div>`,
          )
          .join('') +
        '</fieldset>'
      )
    if (!Object.hasOwn(lib.vocabulary.containers, kind)) throw Error('表示できない構造です。')
    return `<div class="${esc(kind)}">${children(row, n)}</div>`
  }
  return `<section id="${id}" data-part="${esc(part.id)}">${render(part.tree)}</section>`
}

export function renderDocument(
  result: Result,
  lib: Catalog,
  media: Media,
  fault = false,
  single = false,
) {
  const { parts, directive: plan } = result
  const theme = lib.palettes.find((p) => p.id === plan.palette)!
  const style = `:root{--paper:${theme.background};--ink:${theme.ink};--brand:${theme.brand};--tint:${theme.tint};--accent:${theme.accent};--radius:${theme.corner}px}`
  const project = esc(plan.project)
  const nav = plan.sections
    .slice(1, -1)
    .slice(0, 3)
    .map((block, index) => `<a href="#part-${index + 1}">${esc(block.nav ?? block.title)}</a>`)
    .join('')
  const header = `<header><strong>${project}</strong><nav>${nav}</nav>${action(plan)}</header>`
  const intro = parts[0].tree[0] === 'cover'
  const main = plan.sections
    .map((block, index) => makeSection(block, parts[index], index, plan, lib, media))
    .join('')
  const footer = `<footer><b>${project}</b><span>架空の体験サイト　/　Portolan Studio</span></footer>`
  return `<!doctype html><html lang="ja" class="${theme.font}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<meta name="generator" content="Portolan Studio · ${lib.version}"><title>${project}</title>
<style>${style}${lib.css}${fault ? '@media(max-width:520px){#hero .action{min-width:430px}}' : ''}</style></head>
<body class="${intro ? 'hero-cover' : ''}">${single ? '' : header}<main>${main}</main>${single ? '' : footer}</body></html>`
}
export async function bundle(result: Result, lib: Catalog, fault = false, single = false) {
  const ids = new Set(
    result.directive.sections
      .flatMap((b) => [b.photo, ...b.items.map((i) => i.photo)])
      .filter((id): id is string => !!id),
  )
  const media: Media = new Map()
  await Promise.all([...ids].map(async (id) => media.set(id, await loadPhoto(lib, id))))
  return renderDocument(result, lib, media, fault, single)
}
