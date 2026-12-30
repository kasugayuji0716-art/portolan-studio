import { entries } from '../../registry/v6/catalog'
import { commissions } from '../../works/commissions/clients'
import { deliverables } from '../commissions/assets'
import { keys } from '../../works/series/briefs'
import { outputPaths } from '../../registry/v5/routes'
import { seriesFiles } from '../series/assets'
import { copyFile, mkdir, rename, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { tree } from '../yard/seal'
import { auditLinks } from './links'
import { json } from '../yard/stock'
import { home } from '../../studio/paths'
import stock from '../../registry/v4/index.json'
import shots from '../../studio/samples.json'
import log from '../../works/trace.json'
import { intake } from '../yard/intake'

const config = JSON.parse(await readFile('studio/generated/build.json', 'utf8'))
const target = join(config.run, 'output-' + Date.now())
const routes = new Set([
  '',
  '_not-found/',
  '404/',
  ...outputPaths(),
  ...commissions.map((id) => 'work/' + id + '/'),
  ...keys.map((k) => 'design/' + k + '/'),
  'open-yard/',
  'open-yard/guide/',
  'open-yard/afternoon/',
  'library/',
  'patterns/',
  'examples/',
  ...entries.map((id) => 'library/section/' + id + '/'),
  ...commissions.filter((id) => id !== 'tomachi').map((id) => 'brief/' + id + '/'),
  ...log.jobs.map((j) => 'record/' + j.id + '/'),
  ...Object.keys(stock.categories).map((g) => 'library/category/' + g + '/'),
  ...stock.parts.map((p) => 'library/' + p.id + '/'),
])
const assets = new Set([
  ...seriesFiles,
  ...deliverables,
  '404.html',
  'cover.jpg',
  'mark.svg',
  'architecture.html',
  'composition.html',
  'approach.html',
  'THIRD_PARTY_NOTICES.txt',
  ...[
    'yard.css',
    'compare.css',
    'samples.css',
    'mark.svg',
    'fonts/Anton-Regular.ttf',
    'fonts/OFL.txt',
  ].map((key) => 'open-yard/' + key),
  ...intake().photos.map((p) => 'open-yard/media/' + p.slug + '.webp'),
  ...Object.values(shots)
    .flat()
    .map((sample) => 'specimens/' + sample.file),
  ...[
    'home-desktop',
    'home-mobile',
    'guide-desktop',
    'guide-mobile',
    'afternoon-desktop',
    'afternoon-mobile',
    'VisitCard',
    'Poster',
    'PlanSheet',
    'MorningWalk',
    'CourseCompare',
  ].map((id) => 'images/' + id + '.jpg'),
])
const files = await tree('studio/out')
for (const file of [...assets, ...[...routes].map((path) => path + 'index.html')])
  if (!Object.hasOwn(files, file)) throw Error('書き出し不足 ' + file)
const allowed = (path: string) => {
  if (assets.has(path)) return true
  if (/^_next\/static\/[\w-]+\/[\w.-]+\.(?:css|js)$/.test(path)) return true
  const split = path.lastIndexOf('/') + 1
  return (
    routes.has(path.slice(0, split)) &&
    /^(?:index\.(?:html|txt)|__next\.[!$\w.\-]+\.txt)$/.test(path.slice(split))
  )
}
function policy(html: string) {
  // Hash the boot scripts of each final static page separately. No credential or per-request nonce.
  const hashes = Array.from(html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))
    .filter(([, attrs]) => !/(?:^|\s)src=/.test(attrs))
    .map(
      ([, , script]) =>
        "'sha256-" + createHash('sha256').update(script.replace(/\r\n?/g, '\n')).digest('base64') + "'",
    )
  const csp = [
    "default-src 'none'",
    "script-src 'self' " + [...new Set(hashes)].join(' '),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "connect-src 'self'",
    "font-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ')
  return html.replace(
    '<head>',
    '<head><meta http-equiv="Content-Security-Policy" content="' + csp + '">',
  )
}
for (const file of Object.keys(files)) {
  if (!allowed(file)) throw Error('未許可の配布ファイル ' + file)
  const from = join('studio/out', file),
    to = join(target, file)
  await mkdir(dirname(to), { recursive: true })
  if (!file.endsWith('.html')) await copyFile(from, to)
  else {
    const html = await readFile(from, 'utf8')
    if (
      !['architecture.html', 'composition.html', 'approach.html'].includes(file) &&
      !html.includes(home + '_next/static/')
    )
      throw Error('Next.js 出力の欠落 ' + file)
    await writeFile(to, policy(html))
  }
}
await writeFile(join(target, '.nojekyll'), '')
const contents = await tree(target)
const links = await auditLinks(target, contents)
console.log('HTMLの参照先を確認', links)
await writeFile(
  join(config.run, 'manifest.json'),
  json({
    source: config.source,
    v4: config.v4,
    v5: config.v5,
    v6: config.v6,
    routes: [...routes],
    links,
    contents,
  }),
)
if (existsSync('release')) await rename('release', join(config.run, 'previous-' + Date.now()))
await rename(target, 'release')
console.log(
  'Next.js 静的書き出し完了',
  routes.size,
  'routes',
  Object.keys(contents).length,
  'files',
  config.run + '/manifest.json',
)
