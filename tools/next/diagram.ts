import stock from '../../registry/v4/index.json'

// Keep the interactive map portable, and detect stale relationships before publishing a changed pack.
export function diagramIndex() {
  return JSON.stringify({
    groups: stock.categories,
    levels: stock.levels,
    parts: stock.parts.map(({ id, name, level, category, parents, components, usedBy, purpose }) => ({
      id,
      name,
      level,
      category,
      parents,
      components,
      usedBy,
      purpose,
    })),
  }).replaceAll('<', '\\u003c')
}
export function embedDiagram(html: string) {
  if (!/^const kit=.*$/m.test(html)) throw Error('部品図のデータ置き場がありません')
  return html.replace(/^const kit=.*$/m, () => 'const kit=' + diagramIndex())
}
