import { digest } from '../../registry/src/digest'
import {
  inspectLibrary,
  inspectRecipe,
  librarySchema,
  stockSchema,
  version,
  type Catalog,
  type Library,
  type Stock,
  type Result,
} from './contracts'

export const repo = 'https://github.com/kasugayuji0716-art/portolan-studio'
export const catalogRelease = '66b762bda97cc6e0cad6ca01de814b4f716d5e57'
export const registryURL =
  'https://raw.githubusercontent.com/kasugayuji0716-art/portolan-studio/' +
  catalogRelease +
  '/registry/v1/'
export const libraryDigest = '80696b9697a7add05058ba49754035fd5f55f92400349f35d7eaca7542e2d7dd'
const storageKey = 'portolan-recipes-v1'
const localURL = './registry/v1/'

class NoConnection extends Error {}
async function get(url: string) {
  let response: Response
  try {
    response = await fetch(url, {
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      redirect: 'error',
      signal: AbortSignal.timeout(6000),
    })
  } catch {
    throw new NoConnection('配信元に接続できません。')
  }
  if (!response.ok) throw new NoConnection('配信元から取得できません。')
  const data = await response.arrayBuffer()
  if (data.byteLength > 1600000) throw Error('配信ファイルが大きすぎます。')
  return data
}
export async function verifyLibrary(
  json: string,
  css: string,
  delivery: Catalog['delivery'],
): Promise<Catalog> {
  const hash = await digest(json)
  if (hash !== libraryDigest) throw Error('部品台帳のハッシュが一致しません。処理を停止しました。')
  const lib = inspectLibrary(librarySchema.parse(JSON.parse(json)))
  if ((await digest(css)) !== lib.surface) throw Error('スタイルシートが指定の版と一致しません。')
  return { ...lib, delivery, css, hash }
}

export async function loadRegistry(): Promise<Catalog> {
  const read = async (address: string, mode: Catalog['delivery']) => {
    const [data, style] = await Promise.all(
      ['library.json', 'surface.css'].map(async (name) =>
        new TextDecoder().decode(await get(address + name)),
      ),
    )
    return verifyLibrary(data, style, mode)
  }
  if (import.meta.env.DEV || ['localhost', '127.0.0.1'].includes(location.hostname))
    return read(localURL, 'local')
  try {
    return await read(registryURL, 'external')
  } catch (error) {
    // Network outages may use a byte-identical copy. Integrity failures never do.
    if (!(error instanceof NoConnection)) throw error
    return read(localURL, 'snapshot')
  }
}

const media = new Map<string, Promise<string>>()
export function loadPhoto(lib: Library, id: string) {
  const entry = lib.photos.find((p) => p.id === id)
  if (!entry) throw Error('写真が見つかりません。')
  let pending = media.get(entry.hash)
  if (!pending) {
    pending = get('./photographs/' + entry.id + '.jpg').then(async (bytes) => {
      if (bytes.byteLength !== entry.bytes || (await digest(bytes)) !== entry.hash)
        throw Error('写真の版が一致しません。')
      return new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = () => reject(Error('写真を開けませんでした。'))
        reader.readAsDataURL(new Blob([bytes], { type: 'image/jpeg' }))
      })
    })
    media.set(entry.hash, pending)
    pending.catch(() => media.delete(entry.hash))
  }
  return pending
}

export const maxStock = 36

export type StockState = { items: Stock[]; warning: string }
export async function checkStock(item: Stock, lib: Library) {
  const { recipe, source, proof } = item
  inspectRecipe(recipe, lib, source)
  if (
    source &&
    (source.id !== recipe.basis ||
      source.id !== 'ref-' + source.signature.slice(0, 16) ||
      (await digest(JSON.stringify([source.outline, source.layout]))) !== source.signature)
  )
    throw Error('参考元の記録が一致しません。')
  if ((await digest(JSON.stringify({ version, recipe, source }))) !== proof)
    throw Error('保存された部品の内容が変わっています。')
}
export async function readStock(lib: Library): Promise<StockState> {
  const items: Stock[] = []
  try {
    const raw = localStorage.getItem(storageKey) ?? '[]'
    if (raw.length > 600000) throw Error()
    const data: unknown = JSON.parse(raw)
    if (!Array.isArray(data) || data.length > maxStock) throw Error()
    for (const row of data) {
      const item = stockSchema.parse(row)
      await checkStock(item, lib)
      const canonical = lib.stock.find((p) => p.id === item.recipe.id)
      if (canonical && JSON.stringify(canonical) === JSON.stringify(item.recipe)) continue
      if (canonical || items.some((s) => s.recipe.id === item.recipe.id)) throw Error()
      items.push(item)
    }
    return { items, warning: '' }
  } catch {
    return {
      items: [],
      warning: '保存済みの部品を照合できません。元の保存内容には触れず、このタブ内で作業します。',
    }
  }
}

export async function storeParts(result: Result, previous: Stock[], lib: Library): Promise<StockState> {
  const extra: Stock[] = []
  for (const recipe of result.created) {
    const source = result.references.find(
      (r) => r.id === recipe.basis && !lib.sources.some((s) => s.id === r.id),
    )
    const proof = await digest(JSON.stringify({ version, recipe, source }))
    const item = stockSchema.parse({
      recipe,
      source,
      library: version,
      proof,
      checkedAt: new Date().toISOString(),
    })
    await checkStock(item, lib)
    if (!previous.some((p) => p.proof === proof)) extra.push(item)
  }
  if (!extra.length) return { items: previous, warning: '' }
  const full = {
    items: previous,
    warning: '保存できる部品は36件までです。検証記録から部品定義を取り出せます。',
  }
  if (previous.length + extra.length > maxStock) return full
  const save = async () => {
    const before = await readStock(lib)
    if (before.warning || previous.some((v) => !before.items.some((p) => p.proof === v.proof)))
      throw Error()
    const items = before.items.slice()
    for (const part of extra) {
      if (items.some((p) => p.proof === part.proof)) continue
      if (
        items.some(
          (p) =>
            p.recipe.id === part.recipe.id ||
            JSON.stringify(p.recipe.tree) === JSON.stringify(part.recipe.tree),
        )
      )
        throw Error()
      items.push(part)
    }
    if (items.length > maxStock) return full
    localStorage.setItem(storageKey, JSON.stringify(items))
    return { items, warning: '' }
  }
  try {
    return await (globalThis.navigator?.locks ? navigator.locks.request(storageKey, save) : save())
  } catch {
    return {
      items: [...previous, ...extra],
      warning: '別タブの変更または保存制限があります。新しい部品はこのタブ内でだけ再利用できます。',
    }
  }
}
