import ts from 'typescript'
import { readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join, normalize } from 'node:path'
import { categories, levels, design, type Category } from '../../registry/v4/design'
import { closure } from '../yard/stock'
import { sha } from '../edition/astra'
import { digest, revision } from '../yard/library'
import { supplementDigest, supplementRevision } from '../yard/edition'
import v3 from '../../registry/v3/index.json'
import v31 from '../../registry/v3.1/index.json'

export const root = 'registry/v4'
const entries = ['Site', 'Guide', 'Campaign'] as const
export const read = (file: string) => readFileSync(join(root, file), 'utf8')
const domain = { '../v3/context': 'context', '../v3/plan': 'plan', '../v3.1/choices': 'choices' }
type Module = {
  file: string
  components: string[]
  services: string[]
  props: { name: string; type: string; optional: boolean }[]
}

// Only index named components that the page actually renders. Never import a proposed code string.
export function inspect(file: string, source: string): Module {
  const unit = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const id = basename(file, '.tsx')
  const tags = new Set<string>()
  function collect(node: ts.Node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node))
      tags.add(node.tagName.getText())
    ts.forEachChild(node, collect)
  }
  collect(unit)
  const components: string[] = [],
    services: string[] = [],
    props: Module['props'] = []
  let found = false
  for (const node of unit.statements) {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const target = node.moduleSpecifier.text
      if (['react', 'lucide-react'].includes(target)) continue
      const absolute = normalize(join(dirname(file), target))
      if (Object.hasOwn(domain, absolute)) {
        const names = node.importClause?.namedBindings
        if (
          !node.importClause?.isTypeOnly &&
          names &&
          ts.isNamedImports(names) &&
          names.elements.some((i) => !i.isTypeOnly)
        )
          services.push(domain[absolute as keyof typeof domain])
        continue
      }
      const child = basename(absolute)
      const names = node.importClause?.namedBindings
      if (
        !tags.has(child) ||
        !names ||
        !ts.isNamedImports(names) ||
        names.elements.length !== 1 ||
        names.elements[0].name.text !== child ||
        !Object.hasOwn(categories, dirname(absolute))
      )
        throw Error('未使用または未登録の依存先 ' + file + ' / ' + target)
      components.push(child)
    }
    if (
      ts.isFunctionDeclaration(node) &&
      node.name?.text === id &&
      node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
    ) {
      found = true
      const type = node.parameters[0]?.type
      if (type && ts.isTypeLiteralNode(type)) {
        for (const field of type.members) {
          if (!ts.isPropertySignature(field) || !field.type) throw Error('未対応のプロパティ ' + file)
          props.push({
            name: field.name.getText(),
            type: field.type.getText().replace(/\s+/g, ' '),
            optional: !!field.questionToken,
          })
        }
      } else if (node.parameters.length && !file.startsWith('pages/'))
        throw Error('部品には型の明記が必要です ' + file)
    }
  }
  if (!found) throw Error('ファイル名に対応する公開部品がありません ' + file)
  return { file, components, services, props }
}

export function catalog() {
  const modules: Record<string, Module> = {}
  const files: Record<string, string> = { 'design.ts': sha(read('design.ts')) }
  for (const group of [...Object.keys(categories), 'pages']) {
    for (const name of readdirSync(join(root, group)).sort()) {
      const id = basename(name, '.tsx')
      if (!/^[A-Z][a-zA-Z]+\.tsx$/.test(name) || Object.hasOwn(modules, id))
        throw Error('部品の重複またはファイル名の違反 ' + name)
      const file = group + '/' + name,
        content = read(file)
      files[file] = sha(content)
      modules[id] = inspect(file, content)
      if (group === 'pages' ? !entries.some((e) => e === id) : !Object.hasOwn(design, id))
        throw Error('設計記録がありません ' + id)
    }
  }
  const graph = Object.fromEntries(Object.entries(modules).map(([id, m]) => [id, m.components]))
  const routes = entries.map((entry) => ({
    entry,
    includes: closure(graph, entry).filter((id) => id !== entry),
  }))
  const parts = Object.entries(design).map(([id, [name, level, origin, purpose, rule]]) => {
    const mod = modules[id]
    if (!mod) throw Error('未実装の部品 ' + id)
    const ancestors = Object.keys(design).filter((p) => graph[p].includes(id))
    const usedBy = routes.filter((r) => r.includes.includes(id)).map((r) => r.entry)
    if (!usedBy.length) throw Error('ページに接続されていない部品 ' + id)
    const previous = [...v3.parts, v31.part].find((p) => p.id === origin)
    if (!previous) throw Error('分解元が不明 ' + id)
    const usesContext = closure(graph, id).some((child) => modules[child].services.includes('context'))
    return {
      id,
      name,
      category: dirname(mod.file) as Category,
      level,
      origin,
      source: previous.source,
      purpose,
      rule,
      ...mod,
      parents: ancestors,
      usedBy,
      usesContext,
    }
  })
  return {
    version: '4.0.0',
    model: 'gpt-6.3-astra',
    origin: 'session',
    base: { revision, digest, supplementRevision, supplementDigest },
    categories,
    levels,
    parts,
    routes,
    files,
  }
}
export type Catalog = ReturnType<typeof catalog>
