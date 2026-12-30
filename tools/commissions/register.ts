import { writeFile } from 'node:fs/promises'
import { json } from '../yard/stock'
import { commissionIndex } from './stock'
const index = await commissionIndex()
await writeFile('registry/v6/index.json', json(index))
console.log(
  '制作依頼、採用した部品、撮影した画面を登録',
  index.records.length,
  index.sections.length,
  Object.keys(index.files).length,
)
