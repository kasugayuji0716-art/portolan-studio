import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { parse, type DefaultTreeAdapterMap } from 'parse5'
import { publicUrl } from '../../studio/paths'
import { fileKey } from './browser'
import stock from '../../registry/v4/index.json'

// Check local references in the actual static HTML, including links to a specific component diagram.
// A reference website may be reached by following an anchor, never as a resource at page load.
export async function auditLinks(
  folder: string,
  contents: Record<string, string>,
  read: (file: string) => Promise<string> = (file) => readFile(join(folder, file), 'utf8'),
) {
  const documents = Object.keys(contents).filter((name) => name.endsWith('.html'))
  const anchors = new Map<string, Set<string>>()
  const links: { from: string; path: string; id: string }[] = []
  const errors = new Set<string>()
  const external = new Set<string>()
  for (const from of documents) {
    const html = await read(from)
    const ids = new Set<string>()
    anchors.set(from, ids)
    if (from === 'index.html') {
      for (const page of ['home', 'guide', 'afternoon']) ids.add('preview/' + page)
    }
    if (from === 'architecture.html') {
      for (const p of stock.parts) ids.add('parts/' + p.id)
    }
    const base = new URL(from, publicUrl)
    const visit = (node: DefaultTreeAdapterMap['node']) => {
      if ('attrs' in node) {
        for (const { name, value } of node.attrs) {
          if (name === 'id') {
            if (ids.has(value)) errors.add(from + ' 重複したID ' + value)
            ids.add(value)
          }
          if (name !== 'href' && name !== 'src') continue
          if (value.startsWith('data:image/') && ['link', 'img'].includes(node.tagName)) continue
          const url = new URL(value, base)
          if (!url.href.startsWith(publicUrl)) {
            if (node.tagName === 'a' && url.protocol === 'https:' && url.origin !== base.origin)
              external.add(url.href)
            else errors.add(from + ' 配信範囲外の参照 ' + value)
            continue
          }
          const path = fileKey(url.pathname)
          if (!path || !Object.hasOwn(contents, path)) errors.add(from + ' 未配信の参照 ' + value)
          else links.push({ from, path, id: decodeURIComponent(url.hash.slice(1)) })
        }
      }
      if ('childNodes' in node) node.childNodes.forEach(visit)
    }
    visit(parse(html))
  }
  for (const { from, path, id } of links) {
    if (id && !anchors.get(path)?.has(id))
      errors.add(from + ' リンク先にIDがありません ' + path + '#' + id)
  }
  if (errors.size) throw Error([...errors].join('\n'))
  return { html: documents.length, localReferences: links.length, externalLinks: external.size }
}
