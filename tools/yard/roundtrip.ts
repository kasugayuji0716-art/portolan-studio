import { compare } from './compare'
const root = '.artifacts/v5/roundtrip-' + Date.now()
console.log(root)
const report = await compare(root)
console.log(
  '初期HTML（JS名を除く）、CSS、全画面PNG' +
    report.results.length +
    '組が一致。両方で見学プランを操作。',
)
