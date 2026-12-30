import { readFile, cp, mkdir } from 'node:fs/promises'
import samples from '../../works/series/specimens.json'
import { ids } from '../../registry/v5/catalog'
import { sha } from '../edition/astra'
import photos from '../../works/series/photography.json'
import { join } from 'node:path'
import { keys } from '../../works/series/briefs'

const fonts = [
  'notosansjp.woff2',
  'shipporimincho.woff2',
  'librecaslondisplay.ttf',
  'manrope.ttf',
  'plusjakartasans.ttf',
]
const licenses = fonts.map((f) => f.slice(0, f.lastIndexOf('.')) + '.txt')
const styleFiles = ['core.css', 'proof.css', 'objects.css']
export const screenKeys = keys.flatMap((key) =>
  ['A', 'B'].flatMap((label) => [390, 1440].map((width) => key + '-' + label + '-' + width + '.jpg')),
)
const used = photos.filter((p) => Object.hasOwn(samples.photos, p.id))
const sampleIds = new Set<string>([
  ...ids,
  'PinBoard',
  'ObjectView-tohaku',
  ...keys.map((k) => 'ChoiceGroup-' + k),
])
export const recordedFiles = [
  ...samples.samples.map((s) => {
    if (!sampleIds.has(s.id)) throw Error('未登録の部品見本')
    return 'specimens/' + s.id + '.jpg'
  }),
  ...used.map((p) => 'media/' + p.id + '.webp'),
  ...fonts.concat(licenses).map((f) => 'fonts/' + f),
  ...screenKeys.map((s) => 'screens/' + s),
]
export const seriesFiles = [...styleFiles, ...recordedFiles].map((name) => 'series/' + name)
export async function copySeries(publicFolder: string) {
  const root = join(publicFolder, 'series')
  await mkdir(root, { recursive: true })
  for (const [name, digest] of [
    ...samples.samples.map((s) => ['specimens/' + s.id + '.jpg', s.digest]),
    ...used.map((p) => ['media/' + p.id + '.webp', samples.photos[p.id as keyof typeof samples.photos]]),
  ]) {
    if (sha(await readFile('works/series/' + name)) !== digest) throw Error('見本の照合失敗 ' + name)
  }
  for (const name of recordedFiles) await cp('works/series/' + name, join(root, name))
  for (const name of styleFiles) await cp('registry/v5/styles/' + name, join(root, name))
  const rights = [
    '',
    '--- SENKEI / TOHAKU / Cuepin ---',
    'Fictional projects. The photographs illustrate design concepts. No endorsement or authorship of the pictured buildings or items is implied.',
    'Pexels License https://www.pexels.com/license/',
    '',
    ...used.map((p) => p.by + ' / ' + p.id + '\n' + p.source + '\n'),
  ]
  for (const s of licenses)
    rights.push(
      '--- ' + s.slice(0, -4) + ' ---',
      'https://github.com/google/fonts/tree/main/ofl/' + s.slice(0, -4),
      await readFile(join(root, 'fonts', s), 'utf8'),
    )
  return rights.join('\n')
}
