import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { verifyReceipt, sha } from './astra'
import { original, editionRoot } from './original'
import { documentFor } from './check'
import { boundariesPrompt, boundarySchema, boundaryPlan, validatePlan } from './boundaries'
import {
  catalogSchema,
  parameterize,
  compose,
  type Bundle,
  type Composition,
} from '../../registry/src/parts'
export const json = (obj: unknown) => JSON.stringify(obj, null, 2) + '\n'

export async function extract() {
  const { page, request, reader } = await original()
  const answer = await verifyReceipt(
    editionRoot + '/division',
    boundariesPrompt(page, request),
    boundarySchema,
  )
  const plan = boundaryPlan.parse(answer)
  const records = validatePlan(page.body, plan).map(parameterize)
  const catalog = catalogSchema.parse({
    contract: 'portolan.parts/2',
    version: '2.0.0',
    snapshot: '960c9448f5f4b15be989e146617f868b8a7a79f9',
    sourceDocument: sha(documentFor(page, request.photos).html),
    approach: plan.approach,
    cssSha256: sha(page.css),
    readerSha256: sha(reader),
    parts: records.map((r) => r.part),
  })
  const templates = new Map(records.map((r) => [r.part.id, r.template]))
  const bundle: Bundle = { catalog, templates, css: page.css }
  const composition: Composition = {
    title: page.title,
    description: page.description,
    parts: records.map(({ part, values }) => ({ id: part.id, values })),
  }
  const assembled = compose(bundle, composition, request.photos)
  if (
    assembled.body !== page.body ||
    assembled.css !== page.css ||
    sha(documentFor(assembled, request.photos).html) !== catalog.sourceDocument
  )
    throw Error('完成サイトと再構成した内容が一致しません。')
  return { request, reader, page, assembled, composition, bundle }
}
export function libraryFiles({ catalog, templates, css }: Bundle) {
  const files = new Map([
    ['index.json', json(catalog)],
    ['style.css', css],
  ])
  for (const [key, template] of templates) files.set('parts/' + key + '.html', template + '\n')
  return files
}
export async function compareFiles(files: Map<string, string | Buffer>, folder: string) {
  for (const [path, expected] of files) {
    if (!Buffer.from(expected).equals(await readFile(join(folder, path))))
      throw Error('一致しないファイル ' + path)
  }
}
export async function storeBundle(bundle: Bundle, folder: string) {
  await mkdir(folder)
  await mkdir(join(folder, 'parts'))
  for (const [path, value] of libraryFiles(bundle))
    await writeFile(join(folder, path), value, { flag: 'wx' })
}
