import { join } from 'node:path'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { acquire, revision, digest, source } from './library'
import { sha } from '../edition/astra'
import { rebuild } from './rebuild'
import { feature } from './feature'

export const supplementRevision = '853d27bbe704b46e0b668ab0f2e751d59e0b4bce'
export const supplementDigest = '0c341d427cc50972cd337cf75d501b8f0b0a4cffd330079c6ee9f1e6bcb6d374'
export const supplementUrl = source.replace(revision, supplementRevision).replace('/v3/', '/v3.1/')
type Mode = 'local' | 'github'
export async function supply(mode: Mode = 'local', root?: string) {
  const install = root ? join(root, 'registry') : undefined
  const { folder, index, receipt } = await acquire(mode, install && join(install, 'v3'))
  const target = install ? join(install, 'v3.1') : 'registry/v3.1'
  if (install) await mkdir(target, { recursive: true })
  const read = async (key: string, hash: string) => {
    if (!['index.json', 'CourseCompare.tsx', 'compare.css', 'choices.ts'].includes(key))
      throw Error('未承認の拡張ファイル')
    const local = await readFile('registry/v3.1/' + key, 'utf8')
    let text = local
    if (mode === 'github') {
      const response = await fetch(supplementUrl + key, {
        credentials: 'omit',
        redirect: 'error',
        signal: AbortSignal.timeout(16000),
      })
      if (!response.ok) throw Error('拡張版を読み込めません。HTTP ' + response.status)
      text = await response.text()
    }
    if (text !== local || sha(text) !== hash) throw Error('拡張版が不一致 ' + key)
    if (install) await writeFile(join(target, key), text, { flag: 'wx' })
    return text
  }
  const entry = JSON.parse(await read('index.json', supplementDigest)) as {
    base: { revision: string; digest: string }
    files: Record<string, string>
    uses: string[]
    part: { id: string }
  }
  if (
    entry.base.revision !== revision ||
    entry.base.digest !== digest ||
    entry.uses.some((k) => !index.parts.some((p) => p.id === k))
  )
    throw Error('基底版が異なります。')
  await Promise.all(Object.entries(entry.files).map(([file, hash]) => read(file, hash)))
  return {
    folder,
    target,
    receipt: {
      base: receipt,
      supplement: {
        mode,
        revision: supplementRevision,
        digest: supplementDigest,
        files: Object.keys(entry.files).length + 1,
        component: entry.part.id,
        reused: entry.uses,
      },
    },
  }
}
export async function writeEdition(out: string, parts: Awaited<ReturnType<typeof supply>>) {
  const { Campaign } = await import('../../registry/v3.1/CourseCompare')
  const event = await rebuild(out, undefined, parts.folder)
  const afternoon = await feature(out, undefined, parts.folder, parts.target, Campaign)
  return { event, afternoon }
}
