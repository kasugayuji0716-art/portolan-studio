import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { stock as base, version, palettes, vocabulary } from './catalog'
const read = async (name: string) =>
  JSON.parse(await readFile('registry/source/' + name + '.json', 'utf8'))
const sources = await read('references')
const stock = [...base]
for (const { recipe, source } of await read('additions')) {
  if (stock.some((r) => r.id === recipe.id || JSON.stringify(r.tree) === JSON.stringify(recipe.tree)))
    throw Error('Duplicate component')
  if (source) {
    const existing = sources.find((s: { id: string }) => s.id === source.id)
    if (recipe.basis !== source.id || (existing && JSON.stringify(existing) !== JSON.stringify(source)))
      throw Error('Reference conflict')
    if (!existing) sources.push(source)
  }
  stock.push(recipe)
}
const photos = await read('photographs')
const sha = (bytes: Buffer | string) => createHash('sha256').update(bytes).digest('hex')
for (const photo of photos) {
  if (!/^[a-z]+$/.test(photo.id)) throw Error('Invalid photo ID')
  const bytes = await readFile('public/photographs/' + photo.id + '.jpg')
  photo.hash = sha(bytes)
  photo.bytes = bytes.length
}
for (const recipe of stock) {
  if (recipe.basis && !sources.find((ref: { id: string }) => ref.id === recipe.basis))
    throw Error('Unknown reference')
}
const css = await readFile('registry/v1/surface.css', 'utf8')
const catalog = {
  version,
  contract: 'portolan.layout/1',
  surface: sha(css),
  vocabulary,
  palettes,
  photos,
  sources,
  stock,
}
const json = JSON.stringify(catalog, null, 2) + '\n'
await writeFile('registry/v1/library.json', json)
console.log('Portolan Library', version, sha(json), 'CSS', catalog.surface)
