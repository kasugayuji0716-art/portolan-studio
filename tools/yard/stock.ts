import ts from 'typescript'
import { format } from 'prettier'
import { z } from 'zod'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { sha } from '../edition/astra'
import { intake, directionSchema, input, path as work } from './intake'

const symbol = z.string().regex(/^[A-Z][A-Za-z]+$/)
export const recipe = z.strictObject({
  model: z.literal('gpt-6.3-astra'),
  origin: z.enum(['session', 'codex-cli']),
  sourceCommit: z.string().regex(/^[a-f0-9]{40}$/),
  decision: z.string().min(1),
  extras: directionSchema.shape.actions,
  internal: z.array(symbol),
  parts: z.array(z.strictObject({ id: symbol, inside: z.array(symbol), contract: z.string().min(1) })),
  entries: z.tuple([z.literal('Site'), z.literal('Guide')]),
})
type Section = { id: string; inside: string[] }
type Unit = {
  node: ts.FunctionDeclaration
  imports: Map<string, { path: string; spec: string }>
}

// Only parse reviewed local TSX. Unknown statements must never disappear during extraction.
function declarations(files: Record<string, string>) {
  const functions = new Map<string, Unit>()
  for (const [file, text] of Object.entries(files)) {
    const source = ts.createSourceFile(file, text, ts.ScriptTarget.ESNext, true, ts.ScriptKind.TSX)
    const imports: Unit['imports'] = new Map()
    for (const node of source.statements) {
      if (ts.isFunctionDeclaration(node) && node.name && node.body) {
        if (functions.has(node.name.text)) throw Error('宣言が重複 ' + node.name.text)
        functions.set(node.name.text, { node, imports })
      } else if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
        const path = node.moduleSpecifier.text
        const named = node.importClause?.namedBindings
        if (
          !['react', 'lucide-react', './context', './plan', './Site'].includes(path) ||
          node.importClause?.name ||
          !named ||
          !ts.isNamedImports(named)
        )
          throw Error('未対応の import ' + path)
        for (const item of named.elements) {
          if (item.propertyName || imports.has(item.name.text)) throw Error('import 名が曖昧です')
          imports.set(item.name.text, {
            path,
            spec: (node.importClause?.isTypeOnly ? 'type ' : '') + item.getText(),
          })
        }
      } else throw Error('分解の対象外の構文です ' + file)
    }
  }
  return functions
}
export function closure(graph: Record<string, string[]>, start: string) {
  const seen = new Set<string>(),
    active = new Set<string>()
  function visit(id: string) {
    if (active.has(id)) throw Error('依存関係が循環 ' + id)
    if (!Object.hasOwn(graph, id)) throw Error('依存先がありません ' + id)
    if (seen.has(id)) return
    active.add(id)
    for (const next of graph[id]) visit(next)
    active.delete(id)
    seen.add(id)
  }
  visit(start)
  return [...seen]
}
export async function separate(files: Record<string, string>, groups: Section[]) {
  const modules: Record<string, string> = {}
  const graph: Record<string, string[]> = { context: ['plan'], plan: [] }
  const units = declarations(files)
  const owners = new Map<string, string>()
  for (const group of groups)
    for (const key of [group.id, ...group.inside]) {
      symbol.parse(key)
      if (owners.has(key) || !units.has(key)) throw Error('分解先が重複または宣言なし ' + key)
      owners.set(key, group.id)
    }
  for (const key of units.keys()) if (!owners.has(key)) throw Error('未登録の宣言 ' + key)
  for (const { id, inside } of groups) {
    const refs = new Map<string, Set<string>>()
    function link(module: string, spec: string) {
      if (!refs.has(module)) refs.set(module, new Set())
      refs.get(module)!.add(spec)
    }
    const body = [...inside, id].map((name) => {
      const { node, imports } = units.get(name)!
      function walk(n: ts.Node) {
        if (ts.isIdentifier(n)) {
          const target = owners.get(n.text)
          const named = imports.get(n.text)
          if (target && target !== id) {
            if (n.text !== target) throw Error('非公開の宣言を別部品から参照 ' + n.text)
            link('./' + target, target)
          } else if (!target && named) {
            if (named.path === './Site') throw Error('未解決の共有部品 ' + n.text)
            link(named.path, named.spec)
          }
        }
        ts.forEachChild(n, walk)
      }
      walk(node)
      const code = node.getText().replace(/^export\s+/, '')
      return (name === id ? 'export ' : '') + code
    })
    const imports = [...refs].map(([dep, names]) => `import { ${[...names].join(', ')} } from '${dep}'`)
    graph[id] = [...refs.keys()].filter((x) => x.startsWith('./')).map((x) => x.slice(2))
    // Reformat imports only. Code formatting can drop ideographic spaces inside JSX.
    const header = await format(imports.join('\n'), {
      parser: 'typescript',
      singleQuote: true,
      semi: false,
      printWidth: 105,
    })
    modules[id + '.tsx'] = header + '\n' + body.join('\n\n') + '\n'
  }
  for (const key of Object.keys(graph)) closure(graph, key)
  return { modules, graph }
}

export const versionRoot = 'registry/v3'
export const json = (value: unknown) => JSON.stringify(value, null, 2) + '\n'
export const read = (name: string) => readFileSync(join(work, name), 'utf8')
export const digests = (files: Record<string, string>) =>
  Object.fromEntries(
    Object.keys(files)
      .sort()
      .map((file) => [file, sha(files[file])]),
  )
export function inputsHash() {
  const names = ['inputs', 'media', 'fonts', 'production'].flatMap((name) =>
    readdirSync(join(work, name))
      .filter((key) => !key.startsWith('.'))
      .map((key) => name + '/' + key),
  )
  return sha(
    json([...names, 'mark.svg'].sort().map((name) => [name, sha(readFileSync(join(work, name)))])),
  )
}
export async function extract() {
  const design = recipe.parse(input('division'))
  const { plan, stock, request } = intake()
  const proof = JSON.parse(read('evidence/approved-layout.json')) as {
    results: { issues: string[]; page: string; width: number }[]
  }
  const passed = new Set(
    proof.results.filter((row) => !row.issues.length).map((row) => row.page + row.width),
  )
  for (const route of ['index', 'guide'])
    for (const width of [1440, 1024, 768, 390, 320]) {
      if (!passed.has(route + width)) throw Error('検査記録が不足しています。')
    }
  const extras = [...design.internal, ...design.entries].map((id) => ({ id, inside: [] }))
  const { modules, graph } = await separate(
    { 'Site.tsx': read('production/Site.tsx'), 'Guide.tsx': read('production/Guide.tsx') },
    [...design.parts, ...extras],
  )
  for (const name of ['plan.ts', 'context.tsx', 'yard.css']) modules[name] = read('production/' + name)
  const pages = Object.fromEntries(design.entries.map((name) => [name, closure(graph, name)]))
  const actions = [...plan.actions, ...design.extras]
  const origins = new Set([...stock.parts.map((p) => p.id), ...request.references.map((r) => r.id)])
  if (actions.length !== design.parts.length) throw Error('部品の判断数と抽出数が異なります。')
  const parts = design.parts.map(({ id, inside, contract }) => {
    const action = actions.find((a) => a.block === id)
    const usedBy = design.entries.filter((name) => pages[name].includes(id))
    if (!action || !usedBy.length || action.source.some((s) => !origins.has(s)))
      throw Error('部品の根拠または使用箇所が不明 ' + id)
    return {
      id,
      name: action.name,
      from: action.from,
      source: action.source,
      reason: action.reason,
      contract,
      file: id + '.tsx',
      inside,
      needs: graph[id],
      usedBy,
    }
  })
  const index = {
    version: '3.0.0',
    sourceCommit: design.sourceCommit,
    model: design.model,
    origin: design.origin,
    decision: design.decision,
    workSha256: inputsHash(),
    parts,
    entries: pages,
    dependencies: graph,
    files: digests(modules),
  }
  return { index, modules: { ...modules, 'index.json': json(index) } as Record<string, string> }
}
