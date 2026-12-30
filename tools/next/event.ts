import { cp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { data } from '../yard/compile'
import { approveProposal } from '../yard/proposal'
import { json } from '../yard/stock'
import { scoped } from './scoped'

export async function prepareEvent(project: string, source: string, answer: unknown, examples = false) {
  const { story, match, blocks } = approveProposal(answer)
  const folder = join(project, 'public/open-yard')
  const generated = join(project, 'generated')
  await mkdir(folder, { recursive: true })
  await mkdir(generated, { recursive: true })
  for (const file of ['mark.svg', 'fonts', 'media'])
    await cp(join(source, file), join(folder, file), { recursive: true })
  await cp('registry/v3/yard.css', join(folder, 'yard.css'))
  await cp('registry/v3.1/compare.css', join(folder, 'compare.css'))
  if (examples) {
    const css =
      (await readFile('registry/v3/yard.css', 'utf8')) +
      '\n' +
      (await readFile('registry/v3.1/compare.css', 'utf8'))
    await writeFile(join(folder, 'samples.css'), scoped(css))
  }
  await writeFile(
    join(generated, 'inputs.json'),
    json({ site: data(), proposal: { story, match, blocks } }),
  )
}
