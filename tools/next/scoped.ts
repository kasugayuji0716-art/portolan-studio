import postcss from 'postcss'

// Component examples share the exact event selectors without restyling the surrounding studio.
export function scoped(source: string) {
  const css = postcss.parse(source)
  css.walkRules((rule) => {
    rule.selectors = rule.selectors.map((s) => (s === ':root' ? '.oy-example' : '.oy-example ' + s))
  })
  return css.toString()
}
