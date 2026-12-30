import { build } from 'esbuild'
import { join, resolve } from 'node:path'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { renderToString } from 'react-dom/server'
import { Campaign, type CampaignView } from '../../works/afternoon/CourseCompare'
import { sha } from '../edition/astra'
import { data, render } from './compile'
import { approveProposal, getJson } from './proposal'

export const featureFile = 'works/afternoon/answer.json'
export async function feature(
  out: string,
  reply = getJson(featureFile),
  base = 'registry/v3',
  component = 'works/afternoon',
  Page = Campaign,
) {
  const { story, match, blocks } = approveProposal(reply)
  const view: CampaignView = {
    site: data(),
    base: '../',
    guide: true,
    proposal: { story, match, blocks },
  }
  const result = await build({
    stdin: {
      contents: `import {hydrateRoot} from 'react-dom/client'
      import {Campaign} from './CourseCompare'
      const state=JSON.parse(document.getElementById('payload').textContent)
      hydrateRoot(document.getElementById('event'),<Campaign {...state}/>)`,
      loader: 'tsx',
      resolveDir: resolve(component),
    },
    jsx: 'automatic',
    bundle: true,
    format: 'esm',
    target: 'es2022',
    write: false,
    minify: true,
    legalComments: 'inline',
    define: { 'process.env.NODE_ENV': '"production"' },
  })
  const js = result.outputFiles[0].text
  const css =
    (await readFile(join(base, 'yard.css'), 'utf8')) +
    '\n' +
    (await readFile(join(component, 'compare.css'), 'utf8'))
  const names = {
    js: 'reader-' + sha(js).slice(0, 10) + '.js',
    css: 'design-' + sha(css).slice(0, 10) + '.css',
  }
  await mkdir(join(out, 'afternoon'), { recursive: true })
  await writeFile(join(out, names.js), js)
  await writeFile(join(out, names.css), css)
  await writeFile(
    join(out, 'afternoon/index.html'),
    render(view, renderToString(<Page {...view} />), names, story.title),
  )
  return names
}
