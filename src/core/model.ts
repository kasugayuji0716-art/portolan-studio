export const kinds = ['hero', 'highlights', 'schedule', 'pricing', 'access', 'faq', 'cta'] as const
export type Kind = (typeof kinds)[number]
export const themes = ['coast', 'alpine', 'dusk'] as const
export type Theme = (typeof themes)[number]
export interface Block {
  kind: Kind
  title: string
  body: string
  items: { label: string; text: string }[]
}
export interface Plan {
  name: string
  theme: Theme
  action: string
  blocks: Block[]
}
export interface Brief {
  name: string
  request: string
  theme: Theme
}
