import { z } from 'zod'
import { readFileSync } from 'node:fs'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { sha } from '../edition/astra'
import { json } from '../yard/stock'
import { keys, pages, briefs, type Brand } from '../../works/series/briefs'
import { file, readRun, assessment, applyReview, runFolder } from './review'
import { catalog, partsFor, ids, type PartId } from '../../registry/v5/catalog'
import { distil, replay, type RecordOfLayouts } from '../../registry/v5/composition'
import { inherited, portable } from '../../registry/v5/relations'
import pin from '../../registry/v4.lock.json'
import type { Design, Portfolio } from '../../registry/v5/contract'

export const files = [
  'catalog.ts',
  'contract.ts',
  'relations.ts',
  'Binding.tsx',
  'Collection.tsx',
  'Proof.tsx',
  'Page.tsx',
  'scene.tsx',
  'routes.ts',
  'reviewState.ts',
  'styles/objects.css',
  'styles/core.css',
  'styles/proof.css',
  'recipes.json',
  'composition.ts',
  'layouts.json',
]
const root = 'registry/v5'
const local = (name: string) => readFile(join(root, name), 'utf8')
const dimension = z.number().int().positive()
const measurement = z.strictObject({
  label: z.enum(['A', 'B']),
  width: dimension,
  height: dimension,
  headingTop: z.number().int().nonnegative(),
  headingBottom: dimension,
  actionBottom: dimension,
  visiblePins: z.number().int().min(0).max(2),
  overflow: z.literal(0),
})
export const comparisonSchema = z.strictObject({
  browser: z.string().min(1),
  raw: z.literal(true),
  modelCalls: z.literal(0),
  snapshots: z.array(measurement).length(10),
})
async function getReview(key: Brand) {
  const { raw, log } = await readRun(key)
  const review = assessment.parse(file(join(runFolder(key), 'review.json')))
  const { chosen, conflicts } = applyReview(key, raw, review)
  const comparison = comparisonSchema.parse(file(join(runFolder(key), 'comparison.json')))
  for (const label of ['A', 'B'])
    for (const width of [320, 390, 768, 1024, 1440]) {
      const m = comparison.snapshots.filter((x) => x.width === width && x.label === label)
      if (
        m.length !== 1 ||
        m[0].headingTop >= m[0].headingBottom ||
        m[0].headingBottom > m[0].height ||
        m[0].actionBottom > m[0].height ||
        (key === 'cuepin' && label === review.adopt && m[0].visiblePins < 2)
      )
        throw Error(key + ' 標準幅の比較が不十分です ' + label + width)
    }
  return {
    design: chosen,
    conflicts,
    log,
    review,
    comparisons: comparison.snapshots,
    original: raw.home.blocks[0],
    alternate: raw.alternative.cover,
  }
}

type Entries = Record<Brand, Portfolio>
async function entries() {
  return Object.fromEntries(
    await Promise.all(keys.map(async (key) => [key, await getReview(key)])),
  ) as Entries
}
const extract = (data: Entries) =>
  distil(Object.fromEntries(keys.map((k) => [k, data[k].design])) as Record<Brand, Design>)
function recipes(data: Entries) {
  const all = keys.map((key) => data[key].design.brand.signature)
  if (
    new Set([...all.map((p) => p.id), ...ids, ...inherited.map((p) => p.id)]).size !==
    all.length + ids.length + inherited.length
  )
    throw Error('部品IDの衝突')
  return Object.fromEntries(keys.map((key) => [key, data[key].design.brand.signature]))
}
function useOf(plans: Entries, part: PartId) {
  return keys.flatMap((key) =>
    pages
      .filter((p) => plans[key].design[p].blocks.some((b) => b.part === part))
      .map((p) => key + '/' + p),
  )
}
async function indexOf(data: Entries) {
  const hashes = Object.fromEntries(
    await Promise.all(files.map(async (name) => [name, sha(await local(name))])),
  )
  const screens = Object.fromEntries(
    keys.flatMap((k) =>
      ['A', 'B'].flatMap((label) =>
        [390, 1440].map((width) => {
          const name = k + '-' + label + '-' + width + '.jpg'
          return [name, sha(readFileSync(join('works/series/screens', name)))]
        }),
      ),
    ),
  )
  return {
    version: '5.0.0',
    base: pin,
    files: hashes,
    screens,
    parts: ids.map((id) => ({
      id,
      ...catalog[id],
      dependencies: partsFor(id),
      usedBy: useOf(data, id),
    })),
    bindings: inherited.map(({ id, name, scope, role, host, companion, avoid, weight, expression }) => ({
      id,
      name,
      scope,
      role,
      host,
      companion,
      avoid,
      weight,
      expression,
    })),
    signedOff: keys.map((key) => ({
      brand: key,
      answer: data[key].log.outputSha256,
      review: sha(json(data[key].review)),
      measurements: sha(json(data[key].comparisons)),
      design: sha(json(data[key].design)),
      brief: sha(json(briefs[key])),
      signature: data[key].design.brand.signature.id,
    })),
  }
}
export async function register() {
  const data = await entries()
  await writeFile(join(root, 'layouts.json'), json(extract(data)))
  await writeFile(join(root, 'recipes.json'), json(recipes(data)))
  const index = json(await indexOf(data))
  await writeFile(join(root, 'index.json'), index)
  console.log('v5の部品と採用判断を登録', sha(index))
}
export async function verifyV5(github = false) {
  const data = await entries()
  const index = await local('index.json')
  if (index !== json(await indexOf(data)) || json(recipes(data)) !== (await local('recipes.json')))
    throw Error('v5の正本と審査内容が一致しません')
  const stock = await local('layouts.json')
  if (stock !== json(extract(data))) throw Error('構成の正本が一致しません')
  const layouts = JSON.parse(stock) as RecordOfLayouts
  const sig = JSON.parse(await local('recipes.json')) as Record<Brand, Design['brand']['signature']>
  const digest = sha(index)
  let revision = ''
  if (github) {
    const fixed = JSON.parse(await readFile('registry/v5.lock.json', 'utf8'))
    if (!/^[a-f0-9]{40}$/.test(fixed.revision) || fixed.digest !== digest)
      throw Error('v5の固定版と一致しません')
    revision = fixed.revision
    const readRemote = async (name: string) => {
      const url =
        'https://raw.githubusercontent.com/kasugayuji0716-art/portolan-studio/' +
        revision +
        '/registry/v5/' +
        name
      const r = await fetch(url, {
        redirect: 'error',
        credentials: 'omit',
        signal: AbortSignal.timeout(20000),
      })
      if (!r.ok || (await r.text()) !== (await local(name)))
        throw Error('v5の取得または照合に失敗 ' + name)
    }
    await readRemote('index.json')
    for (let i = 0; i < files.length; i += 4) await Promise.all(files.slice(i, i + 4).map(readRemote))
  }
  for (const key of keys) {
    const design = replay(layouts, key, data[key].design)
    design.brand.signature = sig[key]
    if (json(design) !== json(data[key].design)) throw Error('再構成が採用案と異なります ' + key)
    data[key].design = design
  }
  const proof = {
    version: '5.0.0',
    digest,
    revision,
    files: files.length + 1,
    sections: ids.length,
    bound: portable.length,
    recipes: keys.length,
    layouts: Object.keys(layouts).length,
  }
  return { data, proof }
}
export async function exportDesigns(github: boolean, folder: string) {
  const { data, proof } = await verifyV5(github)
  await mkdir(folder, { recursive: true })
  for (const key of keys) await writeFile(join(folder, key + '.json'), json(data[key]))
  return proof
}
