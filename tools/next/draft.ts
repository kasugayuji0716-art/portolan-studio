import { execFileSync } from 'node:child_process'
import { cp, mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { join, basename, resolve } from 'node:path'
import { prepareEvent } from './event'
import { approveProposal } from '../yard/proposal'
import { json } from '../yard/stock'
import { tree } from '../yard/seal'
import { supply } from '../yard/edition'
import { verifyLibrary, remote } from './supply'
import stock from '../../registry/v4/index.json'

// Review builds use the same Next routes and component tree in a separate directory.
// No proposal ever becomes TSX or modifies the approved site or its sample data.
export async function writeDraft(answer: unknown, github = false) {
  const { story } = approveProposal(answer)
  const v4 = await verifyLibrary(github ? remote : undefined)
  await mkdir('.artifacts/v6', { recursive: true })
  const path = await mkdtemp('.artifacts/v6/commission-')
  const tag = basename(path)
  const { receipt } = await supply(github ? 'github' : 'local', path)
  const project = join(path, 'studio')
  for (const file of [
    'app/open-yard',
    'app/global-not-found.tsx',
    'Ready.tsx',
    'tsconfig.json',
    'next.config.ts',
  ]) {
    await cp('studio/' + file, join(project, file), { recursive: true })
  }
  for (const key of Object.keys(stock.files)) {
    await cp('registry/v4/' + key, join(path, 'registry/v4', key))
  }
  await writeFile(
    join(project, 'paths.ts'),
    "export const basePath='/" +
      tag +
      "'\nexport const home=basePath+'/'\nexport const library=home+'open-yard/'\n",
  )
  await prepareEvent(project, 'works/open-yard', answer)
  execFileSync(process.execPath, [resolve('node_modules/next/dist/bin/next'), 'build'], {
    cwd: project,
    stdio: 'inherit',
    env: {
      PATH: process.env.PATH,
      HOME: process.env.HOME,
      TMPDIR: process.env.TMPDIR,
      LANG: 'en_US.UTF-8',
      NEXT_TELEMETRY_DISABLED: '1',
      PORTOLAN_WORKSPACE: resolve('.'),
      NODE_ENV: 'production',
    },
  })
  const output = join('out', tag)
  await cp(join(project, 'out'), output, { recursive: true, force: false, errorOnExist: true })
  await writeFile(
    join(path, 'review.json'),
    json({ title: story.title, v4, receipt, files: await tree(output) }),
  )
  console.log(
    '審査用の特集',
    output + '/open-yard/afternoon/',
    'http://localhost:5178/' + tag + '/open-yard/afternoon/',
  )
  return output
}
