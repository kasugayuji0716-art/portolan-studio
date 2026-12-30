import { readFile } from 'node:fs/promises'
import { catalogSchema, type Bundle } from './parts'
import { sha } from '../../tools/edition/astra'
import { validateCss } from '../../tools/edition/check'

export const revision = '9f84e24d6d8438aae2cbe7ac5bc3d1d28b25194a'
export const digest = '559905686fcc3dc2b16b621d89417e2c1dbfe9999d1a5f75bf66ddb495218655'
export const registryUrl =
  'https://raw.githubusercontent.com/kasugayuji0716-art/portolan-studio/' + revision + '/registry/v2/'
type Loader = (file: string) => Promise<string>
async function remote(file: string) {
  const response = await fetch(registryUrl + file, {
    credentials: 'omit',
    redirect: 'error',
    signal: AbortSignal.timeout(18000),
  })
  if (!response.ok) throw Error('固定版を取得できません。HTTP ' + response.status)
  const body = await response.text()
  if (body.length > 160000) throw Error('ファイルサイズが不正です。')
  return body
}
const local: Loader = (file) => readFile('registry/v2/' + file, 'utf8')
// Load data only. Never run scripts from the registry.
export async function install(read: Loader): Promise<Bundle> {
  const source = await read('index.json')
  if (sha(source) !== digest) throw Error('台帳のハッシュ不一致')
  const catalog = catalogSchema.parse(JSON.parse(source))
  const css = await read('style.css')
  if (sha(css) !== catalog.cssSha256) throw Error('CSS のハッシュ不一致')
  validateCss(css)
  const templates = new Map<string, string>()
  for (const part of catalog.parts) {
    const html = await read('parts/' + part.id + '.html')
    if (!html.endsWith('\n') || sha(html.slice(0, -1)) !== part.templateSha256)
      throw Error('部品のハッシュ不一致 ' + part.id)
    templates.set(part.id, html.slice(0, -1))
  }
  return { catalog, css, templates }
}
export const installed = (mode: 'github' | 'local' = 'local') =>
  install(mode === 'github' ? remote : local)
