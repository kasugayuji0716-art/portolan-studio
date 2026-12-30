import { build } from 'esbuild'
import { mkdir, readFile, writeFile, cp } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { renderToString } from 'react-dom/server'
import { intake, path as root } from './intake'
import type { View, SiteData } from '../../works/open-yard/production/context'
import { Site } from '../../works/open-yard/production/Site'
import { Guide } from '../../works/open-yard/production/Guide'
import { escapeHtml } from '../edition/check'
import { sha } from '../edition/astra'

export function data(): SiteData {
  const { ops, plan, photos } = intake()
  return {
    ops,
    brand: plan.brand,
    name: plan.name,
    headline: plan.headline,
    cover: plan.cover,
    order: plan.order,
    copy: plan.copy,
    images: photos.map(({ slug, alt }) => ({ slug, alt })),
    key: 'open-yard:2030:v1',
  }
}

export async function jsFor(directory: string) {
  const result = await build({
    stdin: {
      contents: `import {hydrateRoot} from 'react-dom/client'
  import {Site} from './Site'
  import {Guide} from './Guide'
  const state=JSON.parse(document.getElementById('payload').textContent)
  hydrateRoot(document.getElementById('event'),state.guide?<Guide {...state}/>:<Site {...state}/>)`,
      loader: 'tsx',
      resolveDir: resolve(directory),
    },
    jsx: 'automatic',
    bundle: true,
    format: 'esm',
    target: 'es2022',
    write: false,
    minify: true,
    legalComments: 'inline',
    define: { 'process.env.NODE_ENV': '"production"' },
  })
  return result.outputFiles[0].text
}
export function render(
  view: View,
  content: string,
  resource: { js: string; css: string },
  sectionTitle?: string,
) {
  const { base, guide, site } = view
  const title = escapeHtml(
    (sectionTitle ? sectionTitle + ' | ' : guide ? '午前の工房めぐり | ' : '') +
      site.brand +
      ' ' +
      site.ops.dates[0].slice(0, 4) +
      ' — ' +
      site.name,
  )
  const json = JSON.stringify(view).replaceAll('<', '\\u003c').replaceAll('&', '\\u0026')
  return `<!doctype html>
<html lang="ja"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self'; style-src 'self'; script-src 'self'; font-src 'self'; form-action 'none'; base-uri 'none'; connect-src 'none'">
<meta name="referrer" content="no-referrer"><meta name="robots" content="noindex">
<title>${title}</title>
<meta name="description" content="六つの工房の実演や体験を選び、徒歩で巡る見学プランを組み立てる架空のイベントサイト。">
<link rel="icon" href="${base}mark.svg"><link rel="preload" href="${base}fonts/Anton-Regular.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="${base}${resource.css}"></head>
<body><div id="event">${content}</div><script type="application/json" id="payload">${json}</script><script type="module" src="${base}${resource.js}"></script></body></html>
`
}
export async function produce(
  out: string,
  directory = root + '/production',
  site = data(),
  pages = { Site, Guide },
) {
  const js = await jsFor(directory)
  const css = await readFile(join(directory, 'yard.css'), 'utf8')
  await mkdir(out, { recursive: true })
  const names = {
    css: 'design-' + sha(css).slice(0, 10) + '.css',
    js: 'reader-' + sha(js).slice(0, 10) + '.js',
  }
  await writeFile(join(out, names.css), css)
  await writeFile(join(out, names.js), js)
  await cp(root + '/fonts', join(out, 'fonts'), { recursive: true })
  await cp(root + '/media', join(out, 'media'), { recursive: true })
  await cp(root + '/mark.svg', join(out, 'mark.svg'))
  const view = { site, base: './', guide: false }
  await writeFile(join(out, 'index.html'), render(view, renderToString(<pages.Site {...view} />), names))
  const other = { ...view, guide: true, base: '../' }
  await mkdir(join(out, 'guide'), { recursive: true })
  await writeFile(
    join(out, 'guide/index.html'),
    render(other, renderToString(<pages.Guide {...other} />), names),
  )
  return names
}
