import { parseFragment, serialize, type DefaultTreeAdapterTypes as Tree } from 'parse5'
import postcss from 'postcss'
import type { Brief, Design } from './design'

export type Element = Tree.Element
export function elements(root: Tree.ParentNode) {
  const result: Element[] = []
  const visit = (parent: Tree.ParentNode, depth: number) => {
    if (depth > 40) throw Error('HTML の入れ子が深すぎます。')
    for (const node of parent.childNodes) {
      if ('tagName' in node) {
        result.push(node)
        visit(node, depth + 1)
      } else if (node.nodeName !== '#text') throw Error('HTML は要素と文字だけを使ってください。')
    }
  }
  visit(root, 0)
  return result
}
export const attr = (node: Element, key: string) => node.attrs.find((a) => a.name === key)?.value
const tags = new Set(
  'header footer main nav section article aside div span p br h1 h2 h3 h4 em strong small i b sup hr ul ol li dl dt dd time figure figcaption img a button details summary address'.split(
    ' ',
  ),
)
const universal =
  /^(?:id|class|lang|role|hidden|title|tabindex|aria-(?:label|labelledby|describedby|hidden|live|atomic|controls|current|roledescription)|data-(?:cycle|frame|current|menu|step))$/
const own: Record<string, string[]> = {
  img: ['alt', 'src', 'width', 'height', 'loading', 'decoding', 'fetchpriority'],
  a: ['href'],
  button: ['type'],
  time: ['datetime'],
  details: ['open', 'name'],
}
export function validateCss(css: string) {
  if (css.length > 110000 || !css.trim()) throw Error('CSS のサイズが不正です。')
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '')
  if (
    /\\|<|(?:url|src|image(?:-set)?|cross-fade|expression|paint|element|attr)\s*\(|@(?:import|charset|namespace)|(?:https?:|data:|javascript:)/i.test(
      clean,
    )
  )
    throw Error('外部参照・埋め込みを許可していません。')
  const root = postcss.parse(css, { from: undefined })
  root.walkAtRules((a) => {
    if (!['media', 'supports', 'container'].includes(a.name))
      throw Error('CSS の規則が未対応です。' + a.name)
  })
  root.walkDecls((d) => {
    if (!/^[-a-zA-Z][a-zA-Z0-9-]*$/.test(d.prop)) throw Error('不明なCSSプロパティです。')
  })
  return root
}

export function validateBody(body: string, photos: Brief['photos'], partial = false) {
  if (body.length > 140000) throw Error('HTML が大きすぎます。')
  const errors: string[] = []
  const root = parseFragment(body, { onParseError: (e) => errors.push(e.code) })
  if (errors.length) throw Error('HTML の構文を確認してください。' + errors[0])
  const nodes = elements(root)
  const ids = new Set<string>(),
    required = new Set<string>()
  const media = new Set(photos.map((photo) => photo.file))
  const images = new Set<string>()
  const groups = nodes.filter((node) => attr(node, 'data-cycle') !== undefined)
  const grouped = new Set<Element>()
  for (const node of nodes) {
    const tag = node.tagName
    if (!tags.has(tag)) throw Error('禁止要素 ' + tag)
    for (const { name, value } of node.attrs) {
      if (!universal.test(name) && !own[tag]?.includes(name))
        throw Error('禁止属性 ' + tag + '[' + name + ']')
      if (value.length > 400 || /[\0<>]/.test(value)) throw Error('属性の形式が不正です。')
      if (name === 'id') {
        if (!/^[a-z][\w-]*$/i.test(value) || ids.has(value)) throw Error('無効または重複したID ' + value)
        ids.add(value)
      }
      if (name === 'href') {
        if (!/^#[a-z][\w-]*$/i.test(value)) throw Error('ページ内のリンクのみ使用できます。')
        required.add(value.slice(1))
      }
      if (['aria-labelledby', 'aria-describedby', 'aria-controls'].includes(name))
        for (const target of value.trim().split(/\s+/)) required.add(target)
    }
    if (tag === 'img') {
      const src = attr(node, 'src')
      if (
        !src ||
        !/^media\/[a-z0-9-]+\.webp$/.test(src) ||
        !media.has(src) ||
        attr(node, 'alt') === undefined
      )
        throw Error('素材の出典または代替テキストを確認してください。' + src)
      images.add(src)
    }
    if (tag === 'a' && !attr(node, 'href')) throw Error('リンクに行き先がありません。')
    if (
      tag === 'button' &&
      (attr(node, 'type') !== 'button' || !['-1', '1'].includes(attr(node, 'data-step') ?? ''))
    )
      throw Error('切り替え以外のボタンは未対応です。')
    if (attr(node, 'data-step') !== undefined && tag !== 'button')
      throw Error('ボタンを指定してください。')
    if (attr(node, 'data-menu') !== undefined && tag !== 'details')
      throw Error('メニューは details を使ってください。')
  }
  for (const group of groups) {
    const contents = elements(group)
    const frames = contents.filter((n) => attr(n, 'data-frame') !== undefined)
    const steps = contents.map((n) => attr(n, 'data-step')).filter(Boolean)
    if (
      contents.some((n) => groups.includes(n)) ||
      frames.length < 2 ||
      frames.some((n, i) => (attr(n, 'hidden') !== undefined) !== (i !== 0)) ||
      !steps.includes('-1') ||
      !steps.includes('1')
    )
      throw Error('切り替え領域の状態が不正です。')
    for (const n of contents) grouped.add(n)
  }
  if (
    nodes.some(
      (n) =>
        ['data-frame', 'data-step', 'data-current'].some((k) => attr(n, k) !== undefined) &&
        !grouped.has(n),
    )
  )
    throw Error('切り替え対象の外に操作があります。')
  if (!partial) {
    for (const id of required) if (!ids.has(id)) throw Error('対応するIDがありません。' + id)
    if (
      nodes.filter((n) => n.tagName === 'h1').length !== 1 ||
      nodes.filter((n) => n.tagName === 'main').length !== 1
    )
      throw Error('main と h1 は1つずつ必要です。')
    if (!images.size) throw Error('写真がありません。')
  }
  const normalized = serialize(root)
  if (serialize(parseFragment(normalized)) !== normalized) throw Error('HTML の再構成に失敗しました。')
  return { root, normalized, images: [...images], nodes }
}
export const escapeHtml = (s: string) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
export function documentFor(page: Design, photos: Brief['photos']) {
  validateCss(page.css)
  const { normalized, images } = validateBody(page.body, photos)
  if (!page.title.trim() || !page.description.trim()) throw Error('タイトルと紹介文が必要です。')
  const html = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; base-uri 'none'; img-src 'self'; style-src 'self'; font-src 'self'; script-src 'self'; form-action 'none'; connect-src 'none'">
<meta name="referrer" content="no-referrer">
<meta name="robots" content="noindex">
<title>${escapeHtml(page.title)}</title>
<meta name="description" content="${escapeHtml(page.description)}">
<link rel="stylesheet" href="./style.css">
<script src="./reader.js" defer></script>
</head>
<body>${normalized}</body>
</html>
`
  return { html, css: page.css, images }
}
