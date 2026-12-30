// The external v4 library provides the small controls. These are the local extensions.
import type { Commission } from '../../works/commissions/clients'
import { home, partUrl } from '../../studio/paths'
type Entry = {
  name: string
  role: 'lead' | 'proof' | 'action'
  category: 'media' | 'cards' | 'info' | 'sections'
  photoCount: number
  need: string
  anchor: string
  condition: string
  parts: string[]
  requires?: string
}
export const modules = {
  DuskCover: {
    photoCount: 2,
    name: '時刻を添える写真扉',
    role: 'lead',
    category: 'media',
    need: '景色と到着の条件を一緒に伝える',
    anchor: 'top',
    condition: '横長と縦長で被写体の位置を指定。旅程の入口を付ける。',
    parts: ['IconButton'],
  },
  ArrivalStory: {
    photoCount: 1,
    name: '夜から朝の時刻表',
    role: 'proof',
    category: 'info',
    need: '現地での過ごし方を時刻で追える',
    anchor: 'stay',
    condition: '実際に選べる送迎便を一つ使い、翌日との境を示す。',
    parts: ['FactList', 'Disclosure'],
  },
  StayPlanner: {
    photoCount: 0,
    name: '送迎と宿泊費の確認',
    role: 'action',
    category: 'sections',
    need: '一緒に行く人に旅程を渡せる',
    anchor: 'plan',
    condition: '送迎のない便では理由を伝えて保存を止める。',
    parts: ['ChoiceGroup', 'FactList', 'DownloadButton'],
    requires: 'ArrivalStory',
  },
  TradeCover: {
    photoCount: 3,
    name: '取引条件と商品写真',
    role: 'lead',
    category: 'media',
    need: '初回と追加の下限を同じ強さで示す',
    anchor: 'top',
    condition: '同じ商品を補充できる範囲を明記。商品選択と単価を同期。',
    parts: ['IconButton'],
  },
  CupRange: {
    photoCount: 3,
    name: '用途別の品番カード',
    role: 'proof',
    category: 'cards',
    need: '提供量に合う型を写真で選べる',
    anchor: 'range',
    condition: '型番と提供量を全品同じ位置に。見積もりと同じ品番を使う。',
    parts: ['ActionButton', 'Disclosure'],
  },
  SupplyQuote: {
    photoCount: 0,
    name: '初回と補充の見積もり',
    role: 'action',
    category: 'sections',
    need: '同じ型の初期費用と維持費を比較する',
    anchor: 'quote',
    condition: '数量・単価・送料の明細を表示。取引区分ごとに数量を保持。',
    parts: ['ChoiceGroup', 'IconButton', 'DownloadButton'],
    requires: 'CupRange',
  },
  ShiftCover: {
    photoCount: 1,
    name: '現場写真と募集条件',
    role: 'lead',
    category: 'media',
    need: '募集職種と研修の期間を伝える',
    anchor: 'top',
    condition: '写真の作業が新人の担当かを明記。実際の育成内容へ誘導。',
    parts: [],
  },
  FirstNinety: {
    photoCount: 2,
    name: '研修期間の切り替え',
    role: 'proof',
    category: 'info',
    need: '期間ごとの仕事と労働条件を確かめる',
    anchor: 'days',
    condition: '期間に対応した持ち場と質問を表示。常に勤務条件を読める。',
    parts: ['ChoiceGroup', 'FactList'],
  },
  TourPrep: {
    photoCount: 0,
    name: '見学日の質問メモ',
    role: 'action',
    category: 'sections',
    need: '当日に質問したいことを持ち帰る',
    anchor: 'visit',
    condition: '見学と応募の違いを明記。質問が空の状態では書き出さない。',
    parts: ['ChoiceGroup', 'DownloadButton'],
    requires: 'FirstNinety',
  },
} as const satisfies Record<string, Entry>
export type Section = keyof typeof modules
export const entries = Object.keys(modules) as Section[]
export const compatible: Record<Commission, readonly Section[]> = {
  tomachi: ['DuskCover', 'ArrivalStory', 'StayPlanner'],
  kasane: ['TradeCover', 'CupRange', 'SupplyQuote'],
  misakino: ['ShiftCover', 'FirstNinety', 'TourPrep'],
}
export const availablePhotos: Record<Commission, string[]> = {
  tomachi: ['grove', 'gable'],
  kasane: ['bisque', 'steep', 'pale'],
  misakino: ['forge-cover', 'forge', 'forge-detail'],
}
export const studioPath = (id: Commission) => (id === 'tomachi' ? home : home + 'brief/' + id + '/')
export const outputPath = (id: Commission) => home + 'work/' + id + '/'
export const previewFile = (id: Commission, size: 'desktop' | 'mobile' | 'action') =>
  home + 'commissions/' + id + '-' + size + '.jpg'
export const moduleFile = (id: Section) => home + 'commissions/' + id + '.jpg'
export const stockLink = (id: string) =>
  entries.some((k) => k === id) ? home + 'library/section/' + id + '/' : partUrl(id)
