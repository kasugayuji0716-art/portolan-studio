import { readFileSync } from 'node:fs'
import {
  inspectLibrary,
  librarySchema,
  resolveDirective,
  type Catalog,
  type RequestData,
  type Stock,
  type Recipe,
  version,
  type Evidence,
} from '../src/director/contracts'
import { libraryDigest } from '../src/director/registry'
import { cases, briefOf, replay, matchRecording } from '../src/director/replay'
import { digest } from '../registry/src/digest'
export const raw = readFileSync('registry/v1/library.json', 'utf8')
export const css = readFileSync('registry/v1/surface.css', 'utf8')
export const lib: Catalog = {
  ...inspectLibrary(librarySchema.parse(JSON.parse(raw))),
  css,
  hash: libraryDigest,
  delivery: 'local',
}
export const example = (id: string) => cases.find((c) => c.id === id)!
export const record = (id: string, stock: Stock[] = []) =>
  replay(matchRecording(briefOf(example(id)))!, stock)
export const result = (id: string) => resolveDirective(record(id), lib)
export const request = (): RequestData => ({
  ticket: crypto.randomUUID(),
  stock: [],
  brief: briefOf(cases[0]),
})
export const makeStock = async (recipe: Recipe, source?: Evidence): Promise<Stock> => ({
  recipe,
  source,
  proof: await digest(JSON.stringify({ version, recipe, source })),
  library: version,
  checkedAt: new Date().toISOString(),
})
