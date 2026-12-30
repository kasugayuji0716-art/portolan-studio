import { readFile } from 'node:fs/promises'
import { entries, modules, compatible } from '../../registry/v6/catalog'
import { commissions } from '../../works/commissions/clients'
import { review } from '../../registry/v6/contract'
import { sha } from '../edition/astra'
import { json } from '../yard/stock'
import { previewImages } from './assets'
import base from '../../registry/v4.lock.json'
import relations from '../../registry/v5.lock.json'

const files = [
  ...[
    'catalog.ts',
    'contract.ts',
    'rules.ts',
    'Page.tsx',
    'Elements.tsx',
    'Tomachi.tsx',
    'Kasane.tsx',
    'Misakino.tsx',
    'styles/base.css',
    ...commissions.map((k) => 'styles/' + k + '.css'),
  ].map((path) => 'registry/v6/' + path),
  ...['clients.ts', 'terms.ts', 'plans.json', ...previewImages.map((p) => 'screens/' + p)].map(
    (path) => 'works/commissions/' + path,
  ),
]
const manifest = 'registry/v6/index.json'
const read = async (path: string) => sha(await readFile(path))
export async function commissionIndex() {
  const records = commissions.map((id) => {
    const p = review(id)
    return { id, sections: p.blocks.map((b) => b.part) }
  })
  return {
    version: '6.0.0',
    base: base.revision,
    relations: relations.revision,
    sections: entries.map((id) => ({
      id,
      ...modules[id],
      usedBy: commissions.filter((key) => compatible[key].includes(id)),
      sample: 'works/commissions/screens/' + id + '.jpg',
    })),
    records,
    files: Object.fromEntries(
      await Promise.all(files.map(async (path) => [path, await read(path)] as const)),
    ),
  }
}
type Reader = (revision: string, file: string) => Promise<string>
export async function github(revision: string, file: string) {
  if (!/^[a-f0-9]{40}$/.test(revision) || !(file === manifest || files.includes(file)))
    throw Error('正本の取得対象外')
  const url =
    'https://raw.githubusercontent.com/kasugayuji0716-art/portolan-studio/' + revision + '/' + file
  const result = await fetch(url, {
    redirect: 'error',
    credentials: 'omit',
    signal: AbortSignal.timeout(20000),
  })
  if (!result.ok) throw Error('v6正本を取得できません ' + file + ' HTTP ' + result.status)
  return sha(Buffer.from(await result.arrayBuffer()))
}
export async function verifyCommissions(get?: Reader) {
  const index = await commissionIndex()
  const digest = sha(json(index))
  if ((await read(manifest)) !== digest)
    throw Error('v6 部品、依頼、画面のいずれかが登録時から変わっています')
  let revision = ''
  if (get) {
    const pin = JSON.parse(await readFile('registry/v6.lock.json', 'utf8'))
    if (!/^[a-f0-9]{40}$/.test(pin.revision) || pin.digest !== digest)
      throw Error('v6の固定版が異なります')
    revision = pin.revision
    const verify = async ([path, expected]: [string, string]) => {
      if ((await get(revision, path)) !== expected) throw Error('v6の正本と不一致 ' + path)
    }
    await verify([manifest, digest])
    const pairs = Object.entries(index.files)
    for (let i = 0; i < pairs.length; i += 4) await Promise.all(pairs.slice(i, i + 4).map(verify))
  }
  return {
    revision,
    digest,
    version: index.version,
    files: files.length + 1,
    sections: entries.length,
    screens: previewImages.length,
  }
}
