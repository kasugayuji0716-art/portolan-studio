import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { sha } from '../edition/astra'
import { produce } from './compile'
import { checkLayouts } from './layout'
import { rebuild } from './rebuild'
import { json, inputsHash } from './stock'

export async function compare(root: string) {
  const inputs = [join(root, 'draft'), join(root, 'assembled')]
  const pairs = await Promise.all([produce(inputs[0]), rebuild(inputs[1])])
  const html: Record<string, string> = {}
  for (const route of ['index.html', 'guide/index.html']) {
    const views = await Promise.all(
      inputs.map(async (folder, i) => {
        const text = await readFile(join(folder, route), 'utf8')
        const link = 'src="' + (route === 'index.html' ? './' : '../') + pairs[i].js + '"'
        if (!text.includes(link)) throw Error('実行スクリプト名が見つかりません。')
        return text.replace(link, 'src="[reader].js"')
      }),
    )
    if (views[0] !== views[1]) throw Error(route + ' 初期HTMLの差異')
    html[route] = sha(views[0])
  }
  if (pairs[0].css !== pairs[1].css) throw Error('CSSの差異')
  const layout = await checkLayouts(inputs, join(root, 'screens'))
  if (layout.results.some((r) => r.issues.length)) throw Error('検査で問題があります。')
  const proof = {
    workSha256: inputsHash(),
    registrySha256: sha(await readFile('registry/v3/index.json')),
    htmlWithoutBundleName: html,
    resources: pairs,
    ...layout,
  }
  await writeFile(join(root, 'report.json'), json(proof))
  return proof
}
