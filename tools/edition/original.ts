import { readFile } from 'node:fs/promises'
import { format } from 'prettier'
import { readBrief, design, designPrompt, designSchema } from './design'
import { verifyReceipt } from './astra'
import { validateBody } from './check'
export const editionRoot = 'editions/kasane'
export async function original() {
  const request = readBrief(editionRoot + '/brief.json')
  const draft = design.parse(
    await verifyReceipt(editionRoot + '/run', designPrompt(request), designSchema),
  )
  const refinement = await readFile(editionRoot + '/refinement.css', 'utf8')
  const reader = await readFile('tools/edition/runtime/reader.js', 'utf8')
  const body = validateBody(draft.body, request.photos).normalized
  const css = await format(draft.css + '\n' + refinement, {
    parser: 'css',
    singleQuote: true,
    printWidth: 105,
  })
  return { request, reader, draft, page: { ...draft, body, css } }
}
