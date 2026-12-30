import { original, editionRoot } from './original'
import { emit } from './output'
const { page, draft, reader, request } = await original()
await emit('out/draft', draft, request, editionRoot, reader)
await emit('out/kasane', page, request, editionRoot, reader)
console.log('生成直後の出力と調整後の出力を保存しました。')
