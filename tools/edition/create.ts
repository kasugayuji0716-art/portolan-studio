import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { readBrief, design, designSchema, designPrompt } from './design'
import { invoke } from './astra'
const options = process.argv.slice(2)
const args = options.filter((x) => !x.startsWith('--'))
const request = readBrief(args[0] || 'editions/kasane/brief.json')
const prompt = designPrompt(request)
if (!options.includes('--generate')) process.stdout.write(prompt)
else {
  const id = args[1] || new Date().toISOString().replace(/\D/g, '')
  if (!/^[a-z0-9-]{1,60}$/.test(id)) throw Error('保存名を小文字の英数字とハイフンで指定してください。')
  await mkdir('.artifacts/editions', { recursive: true, mode: 0o700 })
  const dir = join('.artifacts/editions', id)
  const result = design.parse(await invoke(prompt, designSchema, dir))
  console.log('構造化出力を確認。HTML / CSS 文字数', result.body.length, result.css.length)
}
