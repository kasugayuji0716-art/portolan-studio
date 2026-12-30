import { briefs, keys, type Brand, type Leaf } from '../../works/series/briefs'
import { home } from '../../studio/paths'
export const assets = home + 'series/'
export const baseOf = (brand: Brand) => home + 'sites/' + brand + '/'
export const recordOf = (brand: Brand) => home + 'design/' + brand + '/'
export const hrefFor = (brand: Brand, leaf: Leaf, id?: string) => {
  const path = briefs[brand].routes[leaf].path
  return baseOf(brand) + (path ? path + '/' : '') + (id ? id + '/' : '')
}
export function addresses() {
  return keys.flatMap((brand) => {
    const b = briefs[brand]
    const base = { brand, leaf: 'home' as const, path: [] as string[], id: '' }
    return [
      base,
      { ...base, leaf: 'more' as const, path: [b.routes.more.path] },
      ...(b.items.length ? b.items.map((i) => i.id) : ['']).map((id) => ({
        ...base,
        leaf: 'detail' as const,
        id,
        path: [b.routes.detail.path, ...(id ? [id] : [])],
      })),
    ]
  })
}
export const outputPaths = () =>
  addresses().map((p) => hrefFor(p.brand, p.leaf, p.id).slice(home.length))
export const counter = (n: number) => String(n).padStart(2, '0')
