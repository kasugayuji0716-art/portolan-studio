import { digest } from './digest'
import { parseFragment, type DefaultTreeAdapterMap } from 'parse5'

type Node = DefaultTreeAdapterMap['node']
type Element = DefaultTreeAdapterMap['element']
const denied = new Set(
  'script style template noscript link form iframe object embed audio video canvas svg math base meta'.split(
    ' ',
  ),
)
const known = new Set(
  'div section article main header nav footer aside h1 h2 h3 h4 p blockquote ol ul li img figure figcaption span strong em a button table thead tbody tr th td dl dd dt details summary time'.split(
    ' ',
  ),
)
function elements(node: Node): Element[] {
  if (!('childNodes' in node)) return []
  return node.childNodes.filter(
    (child): child is Element => 'tagName' in child && !denied.has(child.tagName),
  )
}

// No browser DOM is created. Only element topology and coarse layout measurements
// leave this function. In particular no source text, CSS, classes or URLs survive.
export async function extract(html: string, selector?: string) {
  if (new TextEncoder().encode(html).byteLength > 400000)
    throw Error('HTMLは400 KB以内の部品単位で指定してください。')
  const root = parseFragment(html)
  const match = (el: Element) => {
    if (!selector) return true
    const attr = selector.charAt(0) === '#' ? 'id' : 'class'
    return el.attrs.some((a) => a.name === attr && a.value.split(/\s+/).includes(selector.slice(1)))
  }
  const queue = elements(root)
  let target: Element | undefined
  while (queue.length) {
    const node = queue.shift()!
    if (match(node)) {
      target = node
      break
    }
    queue.push(...elements(node))
  }
  if (!target) throw Error('利用可能な要素がありません。')
  const tags: Record<string, number> = {}
  let nodes = 0
  const columns = new Set<string>()
  function map(node: Element, depth = 0): string {
    if (nodes++ > 300 || depth > 12)
      throw Error('階層か要素数が多すぎます。範囲を一つの部品に絞ってください。')
    const tag = known.has(node.tagName) ? node.tagName : 'group'
    tags[tag] = (tags[tag] ?? 0) + 1
    const tokens = node.attrs.find((a) => a.name === 'class')?.value ?? ''
    for (const hit of tokens.matchAll(
      /(?:row-cols-(?:lg-|md-|sm-)?[1-6]|col-lg-6|flex-lg-row-reverse|text-center)\b/g,
    ))
      columns.add(hit[0])
    const child = elements(node)
    return tag + (child.length ? '(' + child.map((c) => map(c, depth + 1)).join(',') + ')' : '')
  }
  const outline = map(target)
  if (nodes < 2) throw Error('子要素を持つ部品のHTMLを指定してください。')
  const layout = [...columns]
  return { outline, tags, layout, signature: await digest(JSON.stringify([outline, layout])) }
}
