import pin from '../../registry/v4.lock.json'
import { catalog, read } from './catalog'
import { sha } from '../edition/astra'
import { json } from '../yard/stock'

export const raw =
  'https://raw.githubusercontent.com/kasugayuji0716-art/portolan-studio/' +
  pin.revision +
  '/registry/v4/'
type Reader = (name: string) => Promise<string>
export const remote: Reader = async (name) => {
  if (!/^(?:index\.json|design\.ts|[a-z]+\/[A-Z][a-zA-Z]+\.tsx)$/.test(name))
    throw Error('未許可のファイル名 ' + name)
  const response = await fetch(raw + name, {
    credentials: 'omit',
    redirect: 'error',
    signal: AbortSignal.timeout(18000),
  })
  if (!response.ok) throw Error('正本の取得に失敗 ' + name + ' HTTP ' + response.status)
  const text = await response.text()
  if (text.length > 140000) throw Error('ファイルが大きすぎます ' + name)
  return text
}

// Verify the static local import graph against the independently pinned distribution before compiling it.
export async function verifyLibrary(reader: Reader = async (name) => read(name)) {
  const index = await reader('index.json')
  if (sha(index) !== pin.digest || index !== read('index.json'))
    throw Error('v4 の台帳が正本と異なります')
  const graph = catalog()
  if (index !== json(graph)) throw Error('v4 の実装と台帳が一致しません')
  const entries = Object.entries(graph.files)
  for (let i = 0; i < entries.length; i += 4)
    await Promise.all(
      entries.slice(i, i + 4).map(async ([file, hash]) => {
        const content = await reader(file)
        if (content !== read(file) || sha(content) !== hash) throw Error('v4 の部品が異なります ' + file)
      }),
    )
  return {
    ...pin,
    files: entries.length + 1,
    components: graph.parts.length,
    categories: Object.keys(graph.categories).length,
  }
}
