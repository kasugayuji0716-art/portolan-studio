import type { Plan, Block, Kind, Theme } from './model'
import { library, scenery } from './catalog'
import coast from '../art/coast.svg?raw'
import alpine from '../art/alpine.svg?raw'
import dusk from '../art/dusk.svg?raw'
import style from './template.css?raw'

const image = (svg: string) =>
  'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg).replaceAll("'", '%27')
export const artwork: Record<Theme, string> = {
  coast: image(coast),
  alpine: image(alpine),
  dusk: image(dusk),
}

function escape(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}
const drawings = [
  '<circle cx="16" cy="16" r="12"/><path d="m10 22 4-8 8-4-4 8z"/>',
  '<path d="M2 17c6 0 8-8 14-8s8 8 14 8c-6 0-8 7-14 7S8 17 2 17z"/><circle cx="16" cy="16.5" r="4"/>',
  '<path d="m3 8 8-3 10 3 8-3v20l-8 3-10-3-8 3zm8-3v20M21 8v20"/>',
  '<path d="M3 20h26M7 25h18M10 16a6 6 0 0 1 12 0M16 3v3M4 6l3 3m21-3-3 3"/>',
]
const marks = {
  coast:
    '<path d="M11 25l2-13h6l2 13M11 12h10m-9-1V7l4-3 4 3v4M4 9l4-1M4 13l4-2m20-2-4-1m4 5-4-2M2 27q4-3 7 0t7 0 7 0 7 0M16 16v2"/>',
  alpine: '<path d="M2 26 12 6l5 10 5-8 8 18zM9 13l4 2 2-2m-3 13 5-10"/>',
  dusk: '<path d="M17 3 5 19h12zm4 6 6 10h-6zM3 23h26l-4 5H7z"/>',
}
function icon(inner: string) {
  return `<svg aria-hidden="true" viewBox="0 0 32 32" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`
}
const arrow =
  '<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 12h19m-7-7 7 7-7 7"/></svg>'
const action = (plan: Plan) => `<a class="action" href="#cta">${escape(plan.action)}${arrow}</a>`
function renderBlock(block: Block, plan: Plan) {
  const { kind, items } = block
  const heading = escape(block.title)
  const titleLength = Array.from(block.title).length
  const oneLine = titleLength >= 9 && titleLength <= 10 && !block.title.includes('\n')
  const description = block.body ? `<p>${escape(block.body)}</p>` : ''
  if (kind === 'hero')
    return `<section id="hero"><div><small>${scenery[plan.theme].caption}</small><h1${oneLine ? ' class="compact"' : ''}>${heading}</h1>${description}${action(plan)}</div></section>`
  const content = items
    .map(({ label, text }, i) => {
      const name = escape(label),
        value = escape(text)
      if (kind === 'faq') return `<details><summary>${name}</summary><p>${value}</p></details>`
      return `<article>${kind === 'highlights' ? icon(drawings[i]) : ''}<h3>${name}</h3><p>${value}</p></article>`
    })
    .join('')
  const close = `<details><summary>${escape(plan.action)}</summary><p>架空の体験を紹介するデモです。予約や送信は行いません。</p></details>`
  return `<section id="${kind}"><small>${library[kind].eyebrow}</small><h2>${heading}</h2>${description}${kind === 'cta' ? close : `<div class="cards">${content}</div>`}</section>`
}

/** The same standalone HTML is displayed, measured and downloaded. No user HTML, scripts or remote assets. */
export function documentFor(plan: Plan, fault = false, only?: Kind) {
  const nav = plan.blocks
    .slice(1, -1)
    .slice(0, 4)
    .map((b) => `<a href="#${b.kind}">${library[b.kind].name}</a>`)
    .join('')
  const name = escape(plan.name)
  const header = `<header><strong>${icon(marks[plan.theme])}${name}</strong><nav>${nav}</nav>${action(plan)}</header>`
  const blocks = plan.blocks
    .filter((b) => !only || only === b.kind)
    .map((b) => renderBlock(b, plan))
    .join('')
  // A standalone hero still needs its destination.
  const tail = only === 'hero' ? renderBlock(plan.blocks.at(-1)!, plan) : ''
  return `<!doctype html><html lang="ja" class="${plan.theme}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>${name}</title><style>${style}
${!only || only === 'hero' ? `#hero{--art:url("${artwork[plan.theme]}")}` : ''}
${fault ? '@media(max-width:520px){#hero .action{min-width:430px}}' : ''}</style></head><body>
${only ? '' : header}<main>${blocks}${tail}</main>
${only ? '' : `<footer>${name}　/　架空の体験サイト</footer>`}</body></html>`
}
