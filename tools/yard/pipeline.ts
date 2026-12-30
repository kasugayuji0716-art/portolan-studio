import { join } from 'node:path'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { Queue } from './queue'
import { getJson, approveProposal } from './proposal'
import { input, intake, missing, readProgram } from './intake'
import { visits, canAdd, alternative, clock } from '../../registry/v3/plan'
import { options } from '../../registry/v3.1/choices'
import { json, extract } from './stock'
import { supply, writeEdition } from './edition'
import { produce } from './compile'
import { feature } from './feature'
import { featureCheck } from './feature-check'
import { checkLayouts, sizes } from './layout'
import { seal, attest } from './seal'
import { sha } from '../edition/astra'

const root = '.artifacts/v5/run-' + Date.now()
const mode = process.argv.includes('--github') ? 'github' : 'local'
await mkdir(root, { recursive: true })
console.log(root)
const draft = join(root, 'draft'),
  output = join(root, 'site')
const evidence = { matched: 0, confirmed: 0, alternatives: 0, pairs: 0, cssBefore: 0, cssAfter: 0 }
let library: Awaited<ReturnType<typeof supply>>
const queue = new Queue([
  {
    id: 'brief',
    label: '依頼と参考先',
    requires: [],
    run: async () => {
      const { request } = intake()
      return request.references.length + 'ページを観察。要求と出典の対応を照合。'
    },
  },
  {
    id: 'design',
    label: 'Astra の構成案',
    requires: ['brief'],
    run: async () => {
      const { plan } = intake()
      return (
        plan.model +
        ' の保存済み判断を検査。' +
        plan.actions.length +
        '件の主要部品と' +
        plan.copy.length +
        '工房のコピー。'
      )
    },
  },
  {
    id: 'facts',
    label: '徒歩時間の確認',
    requires: ['brief'],
    run: async (n) => {
      const table = readProgram(input('operations'), n === 1 ? undefined : input('confirmation'))
      const gaps = missing(table)
      if (gaps.length) throw Error('未確認の経路 ' + gaps.join(', '))
      evidence.confirmed = table.walks['forge:glass']!
      return (
        '往復とも片道' +
        evidence.confirmed +
        '分の回答を反映。' +
        Object.keys(table.walks).length +
        '区間を確認。'
      )
    },
  },
  {
    id: 'draft',
    label: '完成サイトの組み立て',
    requires: ['design', 'facts'],
    run: async () => {
      const { ops } = intake(),
        all = visits(ops)
      const picked = all.find((v) => v.id === '0-forge-1000')!,
        requested = all.find((v) => v.id === '0-glass-1045')!
      const result = canAdd([picked], requested, ops)
      const next = alternative([picked], requested, all, ops)
      if (result?.minutes !== 7 || !next || clock(next.start) !== '11:30')
        throw Error('代替時刻の検査に失敗')
      evidence.alternatives = next.start
      await produce(draft)
      return all.length + '回を掲載。' + result.label + '。代わりに' + clock(next.start) + 'を提案。'
    },
  },
  {
    id: 'layout',
    label: 'Chrome で画面検査',
    requires: ['draft'],
    run: async (n) => {
      // Reproduce the first actual defect in a throw-away local build.
      const path = n === 1 ? join(root, 'before') : draft
      if (n === 1) {
        const initial = await produce(path)
        const original = await readFile(join(path, initial.css), 'utf8')
        const previous = original.replace(
          '.oy-lead-tools > a {\n  min-height: 48px;',
          '.oy-lead-tools > a {',
        )
        if (original === previous) throw Error('修正箇所が見つかりません。')
        await writeFile(join(path, initial.css), previous)
      }
      const table = await checkLayouts(
        [path],
        join(root, 'layout-' + n),
        n === 1 ? sizes.filter((o) => o.width === 768) : sizes,
      )
      const measured = table.results.find((r) => r.width === 768 && r.page === 'index')!.leadTarget!
      if (n === 1) evidence.cssBefore = measured
      else evidence.cssAfter = measured
      const issues = table.results.flatMap((r) => r.issues)
      if (issues.length) throw Error(issues.join(' / '))
      return '最小高を48pxに修正。' + table.results.length + '画面を検査。'
    },
  },
  {
    id: 'registry',
    label: '部品の抽出と照合',
    requires: ['layout'],
    run: async () => {
      const { modules, index } = await extract()
      library = await supply(mode, root)
      for (const [name, contents] of Object.entries(modules))
        attest(contents, await readFile(join(library.folder, name), 'utf8'))
      return (
        index.parts.length + '部品を抽出。' + library.receipt.base.files + 'ファイルで固定版と一致。'
      )
    },
  },
  {
    id: 'campaign',
    label: '午後の特集を追加',
    requires: ['registry', 'facts'],
    run: async () => {
      const spec = approveProposal(getJson('works/afternoon/answer.json'))
      const { ops } = intake()
      const matching = options(visits(ops), ops, spec.match)
      evidence.matched = matching.length
      if (matching.length !== 3) throw Error('追加依頼に対する件数が異なります。')
      await feature(draft)
      await writeEdition(output, library)
      return (
        library.receipt.supplement.reused.length +
        '部品を共用。比較部品を1件追加し、' +
        matching.length +
        '通りを抽出。'
      )
    },
  },
  {
    id: 'compare',
    label: '再構成と操作の比較',
    requires: ['campaign'],
    run: async () => {
      const pages = await checkLayouts([draft, output], join(root, 'compare'))
      const extra = await featureCheck([draft, output], join(root, 'compare'))
      const rows = [...pages.results, ...extra.results]
      await writeFile(join(root, 'screens.json'), json(rows))
      if (rows.length !== 15 || rows.some((row) => row.issues.length || row.compared[0] !== row.png))
        throw Error('表示と操作の検証に失敗')
      evidence.pairs = rows.length
      return '分解前と再構成後の全画面PNG ' + rows.length + '組が一致。追加・代替・競合を検査。'
    },
  },
  {
    id: 'package',
    label: '書き出し候補の固定',
    requires: ['compare'],
    run: async () => {
      const result = await seal(output)
      return Object.keys(result.files).length + 'ファイルの内容を固定。公開には承認が必要。'
    },
  },
])
const run = async (from?: string) => {
  await queue.run(from)
  const jobs = queue.summary()
  const error = queue.events.filter((e) => e.state === 'failed').at(-1)
  if (jobs.some((j) => j.state === 'failed')) console.log('停止', error?.id, error?.note)
  return error
}
const first = await run()
if (first?.id !== 'facts' || first.note !== '未確認の経路 forge:glass')
  throw Error('期待した要確認箇所と異なります。')
const second = await run('facts')
if (second?.id !== 'layout' || !second.note.includes('43.78') || evidence.cssBefore >= 44)
  throw Error('初回の問題を再現できませんでした。')
await run('layout')
queue.assertComplete()
const trace = {
  mode,
  kind: 'verification-replay',
  jobs: queue.summary(),
  events: queue.events,
  evidence,
  registry: library!.receipt,
}
const result = await seal(output)
await writeFile(join(root, 'trace.json'), json(trace))
await writeFile(join(root, 'output.json'), json(result))
console.log('検査完了', evidence, '審査対象', sha(json(result)))
