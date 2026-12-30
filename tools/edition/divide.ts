import { mkdir } from 'node:fs/promises'
import { original } from './original'
import { boundariesPrompt, boundarySchema, boundaryPlan, validatePlan } from './boundaries'
import { invoke } from './astra'
const { page, request } = await original()
const prompt = boundariesPrompt(page, request)
if (!process.argv.includes('--generate')) process.stdout.write(prompt)
else {
  await mkdir('.artifacts/editions', { recursive: true, mode: 0o700 })
  const folder = '.artifacts/editions/divide-' + Date.now()
  const result = boundaryPlan.parse(await invoke(prompt, boundarySchema, folder))
  const list = validatePlan(page.body, result)
  console.log(
    '分解案を検査しました。',
    list.map(({ item }) => item.name),
  )
}
