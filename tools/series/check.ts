import { verifyV5, register } from './supply'
import { keys, pages } from '../../works/series/briefs'
if (process.argv.includes('--register-reviewed')) await register()
const { data, proof } = await verifyV5(process.argv.includes('--github'))
console.log(proof)
for (const key of keys) {
  const { design, log, review } = data[key]
  console.log(key, log.startedAt, review.adopt, design.brand.signature.id)
  for (const page of pages) console.log(page, design[page].blocks.map((b) => b.part).join(' / '))
}
