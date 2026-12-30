import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { sha } from '../edition/astra'
import { versionRoot, type extract } from './stock'

export const revision = '65065c38eae6675f7149bf10151fff9f14559ed8'
export const digest = 'd9f35b2134e71ea5ac758227ba6a57ba10fe9e4dd263a2169b6143191be18223'
export const source =
  'https://raw.githubusercontent.com/kasugayuji0716-art/portolan-studio/' + revision + '/registry/v3/'
export const registryPage =
  'https://github.com/kasugayuji0716-art/portolan-studio/tree/' + revision + '/registry/v3'
export type Catalog = Awaited<ReturnType<typeof extract>>['index']
type Reader = (key: string) => Promise<string>
export const local: Reader = (file) => readFile(join(versionRoot, file), 'utf8')
export const github: Reader = async (file) => {
  if (!/^(?:index\.json|yard\.css|[a-zA-Z]+\.tsx?)$/.test(file)) throw Error('不正な部品パス')
  const response = await fetch(source + file, {
    redirect: 'error',
    credentials: 'omit',
    signal: AbortSignal.timeout(16000),
  })
  if (!response.ok) throw Error(file + ' 固定版が取得できません。HTTP ' + response.status)
  const text = await response.text()
  if (text.length > 140000) throw Error('配布ファイルが大きすぎます。')
  return text
}

// Trust is established by the pinned digest, never an assertion in a downloaded manifest.
// The app only uses local, reviewed TSX that also matches the external artifact byte-for-byte.
export async function verify(reader: Reader) {
  const raw = await reader('index.json')
  if (sha(raw) !== digest) throw Error('台帳のハッシュが一致しません。')
  const index = JSON.parse(raw) as Catalog
  const files: Record<string, string> = { 'index.json': raw }
  const entries = Object.entries(index.files)
  for (let i = 0; i < entries.length; i += 4)
    await Promise.all(
      entries.slice(i, i + 4).map(async ([path, expected]) => {
        const contents = await reader(path)
        if (sha(contents) !== expected) throw Error('ファイルのハッシュ不一致 ' + path)
        files[path] = contents
      }),
    )
  return { index, files }
}
export async function acquire(mode: 'github' | 'local', folder?: string) {
  const { files, index } = await verify(mode === 'github' ? github : local)
  if (mode === 'github') {
    for (const [file, contents] of Object.entries(files)) {
      if (contents !== (await local(file))) throw Error('審査したローカル版と異なります。' + file)
    }
  }
  if (folder) {
    await mkdir(folder, { recursive: true })
    for (const [path, contents] of Object.entries(files))
      await writeFile(join(folder, path), contents, { flag: 'wx' })
  }
  return {
    index,
    folder: folder ?? versionRoot,
    receipt: {
      mode,
      revision,
      digest,
      files: Object.keys(files).length,
      components: index.parts.length,
    },
  }
}
