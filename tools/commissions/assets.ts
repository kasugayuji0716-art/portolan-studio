import { cp, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import photos from '../../works/series/photography.json'
import { commissions } from '../../works/commissions/clients'
import { review } from '../../registry/v6/contract'
import { entries } from '../../registry/v6/catalog'
export const previewImages = [
  ...commissions.flatMap((key) => ['desktop', 'mobile', 'action'].map((s) => key + '-' + s + '.jpg')),
  ...entries.map((p) => p + '.jpg'),
]
const styles = ['base', ...commissions].map((id) => id + '.css')
export const deliverables = ['pale.webp', ...styles, ...previewImages].map(
  (file) => 'commissions/' + file,
)
export async function copyCommissions(root: string) {
  for (const id of commissions) review(id)
  const dest = join(root, 'commissions')
  await mkdir(dest, { recursive: true })
  for (const file of previewImages) await cp('works/commissions/screens/' + file, join(dest, file))
  for (const name of styles) await cp('registry/v6/styles/' + name, join(dest, name))
  await cp('works/series/media/pale.webp', join(dest, 'pale.webp'))
  const p = photos.find((p) => p.id === 'pale')!
  return (
    '\n--- Tomachi / Kasane / Misakino ---\nFictional commissions. Additional uses of the photographs credited above and the following image.\nPexels License https://www.pexels.com/license/\n' +
    p.by +
    ' / ' +
    p.id +
    '\n' +
    p.source +
    '\n'
  )
}
