import { writeFile } from 'node:fs/promises'
import { catalog, root } from './catalog'
import { json } from '../yard/stock'
import { sha } from '../edition/astra'
const index = catalog()
const serialized = json(index)
await writeFile(root + '/index.json', serialized)
console.log(
  '部品',
  index.parts.length,
  '分類',
  Object.keys(index.categories).length,
  'ページ別',
  index.routes.map((p) => [p.entry, p.includes.length]),
  '台帳',
  sha(serialized),
)
