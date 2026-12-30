import { mkdir, copyFile, readFile } from 'node:fs/promises'
import { catalogRelease, verifyLibrary } from '../src/director/registry'
import { digest } from '../registry/src/digest'

if (!/^[a-f0-9]{40}$/.test(catalogRelease))
  throw Error('Set the immutable catalog release before building.')
const assets = ['library.json', 'surface.css']
const [manifest, style] = await Promise.all(
  assets.map((name) => readFile('registry/v1/' + name, 'utf8')),
)
const library = await verifyLibrary(manifest, style, 'snapshot')
for (const photo of library.photos) {
  const bytes = await readFile('dist/photographs/' + photo.id + '.jpg')
  if (bytes.length !== photo.bytes || (await digest(Uint8Array.from(bytes).buffer)) !== photo.hash)
    throw Error('Photograph mismatch: ' + photo.id)
}
await mkdir('dist/registry/v1', { recursive: true })
for (const asset of assets) await copyFile('registry/v1/' + asset, 'dist/registry/v1/' + asset)
console.log(
  'Verified library ' + library.hash.slice(0, 12) + ' and ' + library.photos.length + ' photos.',
)
