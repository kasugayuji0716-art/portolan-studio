import { readFileSync } from 'node:fs'
import { imageArgs, sha } from '../edition/astra'
import { pages, briefs, type Brand, type Leaf } from '../../works/series/briefs'
import { compatible, type RecordOfLayouts } from '../../registry/v5/composition'
import { catalog, optionsFor, partsFor } from '../../registry/v5/catalog'
import layouts from '../../registry/v5/layouts.json'
import recipes from '../../registry/v5/recipes.json'
import specimens from '../../works/series/specimens.json'
import { verifyV5 } from './supply'
import { examples, promptFor } from './brief'

// Build a subsequent brief from signed-off *structures*. Never rewrite the historical input.
export function candidates(key: Brand, page: Leaf) {
  const route = briefs[key].routes[page]
  const eligible = optionsFor(route.data)
  return {
    goals: route.goals,
    prior: compatible(layouts as RecordOfLayouts, route.data, route.goals),
    options: eligible.map((id) => ({
      id,
      dependencies: partsFor(id),
      prefer: catalog[id].prefer.filter((p) => eligible.some((id) => id === p)),
    })),
  }
}

export async function nextBrief(key: Brand) {
  const { proof } = await verifyV5()
  if (specimens.library !== proof.digest) throw Error('部品見本が古くなっています')
  const byPage = Object.fromEntries(pages.map((page) => [page, candidates(key, page)]))
  const offered = new Set(pages.flatMap((page) => optionsFor(briefs[key].routes[page].data)))
  const possible = specimens.samples.filter((s) => [...offered].some((id) => s.id.split('-')[0] === id))
  const source = examples(key)
  // Prioritize lead sections, then another brand within each role. Respect the image limit.
  const sort = (s: (typeof possible)[number]) => {
    const id = [...offered].find((id) => s.id.split('-')[0] === id)!
    const position = catalog[id].slot === 'lead' ? 0 : catalog[id].slot === 'body' ? 2 : 4
    return position + Number(s.route.startsWith('sites/' + key + '/'))
  }
  const extra = possible.sort((a, b) => sort(a) - sort(b)).slice(0, 12 - source.length)
  const gallery = extra.map((s) => {
    const name = 'Example' + s.id.replace('-', '') + '.jpg'
    const bytes = readFileSync('works/series/specimens/' + s.id + '.jpg')
    if (sha(bytes) !== s.digest) throw Error('採用例が更新されています')
    return { name, bytes }
  })
  const images = [...source, ...gallery]
  imageArgs(images)
  const guidance = {
    library: proof.digest,
    byPage,
    recipes,
    examples: extra.map((sample, i) => ({
      name: gallery[i].name,
      reference: sample.route,
      part: sample.id,
      digest: sample.digest,
    })),
  }
  const text = [
    promptFor(key),
    '今回の依頼では、次の採用済み構成と追加の画面例も参照する。prior は条件を満たした組み合わせの一例。ページの目的に対し流用・変更・新しい順序のどれが適切かを決め、reasonに書く。既存の組版から要素や順序を受け継いでもよい。新たな名前を付け、参考例の原稿や写真は持ち込まない。追加画像はexamplesの順。',
    JSON.stringify(guidance),
  ].join('\n')
  if (text.length > 60000) throw Error('資料が大きすぎます')
  return { text, images, guidance }
}
