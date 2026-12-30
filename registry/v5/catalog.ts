// Bind to the capabilities of a page, never to a list of six hard-coded page names.
type Position = 'lead' | 'body' | 'exit'
type Definition = {
  name: string
  need: string
  slot: Position
  serves: string[]
  expression: string
  weight: 1 | 2 | 3
  condition: string
  variants: readonly [string, ...string[]]
  children: string[]
  prefer: string[]
  avoid: string[]
}
function part(
  name: string,
  need: string,
  slot: Position,
  serves: string[],
  expression: string,
  weight: 1 | 2 | 3,
  condition: string,
  variants: Definition['variants'],
  children: string[],
  prefer: string[] = [],
  avoid: string[] = [],
): Definition {
  return { name, need, slot, serves, expression, weight, condition, variants, children, prefer, avoid }
}
export const catalog = {
  Panorama: part(
    '全景から入る作品扉',
    'series',
    'lead',
    ['introduce'],
    '画面いっぱいの一枚と送り操作',
    3,
    '写真の上に案件名と通し番号。横長や空のある写真向き。選んだ作品の詳細へ。',
    ['bleed', 'margin'],
    ['SlideCounter', 'IconButton', 'ActionLink'],
    ['IndexGrid', 'Manifesto'],
    ['PhotoEssay'],
  ),
  StillLife: part(
    '余白のある写真扉',
    'series',
    'lead',
    ['introduce'],
    '組み写真・余白・二行の言葉',
    3,
    '文字と写真を別の領域に置く。縦長写真向き。一覧へ進む。',
    ['offset', 'paired'],
    ['ActionLink'],
    ['Manifesto', 'IndexGrid'],
    ['PhotoEssay'],
  ),
  Launch: part(
    '操作できる製品扉',
    'teaser',
    'lead',
    ['introduce'],
    '短い約束と指摘を読めるポスター',
    3,
    '主操作は校正体験。ポスターの2つのピンをタップ可能。',
    ['side', 'center'],
    ['PinBoard', 'ActionLink'],
    ['Method'],
  ),
  Desk: part(
    '校正ワークスペース',
    'proof',
    'lead',
    ['review'],
    '2版とコメント、承認、書き出し',
    3,
    '確認は修正版だけ。2件確認済みで承認、承認後に保存。',
    ['canvas', 'columns'],
    ['PinBoard', 'ChoiceGroup', 'ActionButton', 'DownloadButton'],
    ['Method', 'Door'],
  ),
  ObjectView: part(
    '作品の肖像',
    'item',
    'lead',
    ['subject'],
    '単品の写真と短い読み解き',
    3,
    '作品ごとに画像と作品名を差し替える。',
    ['wide', 'portrait'],
    ['ActionLink'],
    ['Specifications', 'Manifesto'],
    ['PhotoEssay'],
  ),
  Chapter: part(
    '章の扉',
    'heading',
    'lead',
    ['orient'],
    '和文と欧文の短い表題',
    3,
    '最初の画面で次の判断材料が見える程度に短く。',
    ['center', 'left'],
    [],
    ['Estimator', 'PhotoEssay', 'Manifesto'],
  ),
  IndexGrid: part(
    '用途で選べる索引',
    'index',
    'body',
    ['browse'],
    '写真の反復と切り替え',
    2,
    '4件を2用途で絞り込める。各項目から詳細へ。',
    ['stagger', 'grid', 'list'],
    ['ChoiceGroup', 'ActionLink'],
    ['PhotoEssay', 'Door', 'Manifesto'],
  ),
  PhotoEssay: part(
    '写真と読み物',
    'journal',
    'body',
    ['explain'],
    '本文と写真の対',
    2,
    '写真は扉に使ったものを連続させない。詳細では各作品の部分写真を引く。',
    ['reverse', 'forward'],
    [],
    ['Questions', 'Specifications', 'Door'],
  ),
  Manifesto: part(
    '言葉の間',
    'journal',
    'body',
    ['explain'],
    '行間を広くした散文',
    1,
    '強い写真の後に静かなまとまりをつくる。',
    ['indent', 'center'],
    [],
    ['IndexGrid', 'Questions', 'Specifications'],
  ),
  Specifications: part(
    '素材と寸法',
    'specifics',
    'body',
    ['facts'],
    '部分写真と事実を整列',
    2,
    '原票から名称、数値、素材を引く。部分写真は他と重複させない。',
    ['inline', 'rail'],
    ['FactList'],
    ['NextWork'],
    ['PhotoEssay'],
  ),
  Method: part(
    '操作の道筋',
    'process',
    'body',
    ['steps'],
    '番号と動作の組',
    1,
    '指摘、修正、承認を同じ順に見せる。',
    ['rows', 'columns'],
    [],
    ['Questions', 'Door'],
  ),
  Estimator: part(
    '料金の試算',
    'rate',
    'body',
    ['estimate'],
    '人数・期間と集計値',
    2,
    '年額は月額10か月分。編集者は1〜30名。',
    ['split', 'bar'],
    ['ChoiceGroup', 'IconButton'],
    ['PlanTable'],
  ),
  PlanTable: part(
    'プランの比較',
    'rate',
    'body',
    ['compare'],
    '条件を揃えた二列',
    1,
    '料金の試算結果に続ける。',
    ['rows', 'cards'],
    ['FactList'],
    ['Questions'],
  ),
  Questions: part(
    'よくある質問',
    'questions',
    'body',
    ['answer'],
    '開閉する項目',
    1,
    '本文と主操作の後。補足だけを隠す。',
    ['split', 'stack'],
    ['Disclosure'],
    ['Door'],
  ),
  NextWork: part(
    '次の作品',
    'item',
    'exit',
    ['continue'],
    '次の一枚へのリンク',
    1,
    '現在の作品を飛ばし、末尾では先頭に戻る。',
    ['photo', 'type'],
    ['ActionLink'],
  ),
  Door: part(
    '次の行き先',
    'switch',
    'exit',
    ['continue'],
    'ページをまたぐ案内',
    1,
    '隣のページへの実在するリンク。',
    ['band', 'line'],
    ['ActionLink'],
  ),
} satisfies Record<string, Definition>
export type PartId = keyof typeof catalog
export const ids = Object.keys(catalog) as [PartId, ...PartId[]]
export type Section = (typeof catalog)[PartId]
export function optionsFor(data: string[]) {
  return ids.filter((id) => data.includes(catalog[id].need))
}
export const children: Record<string, string[]> = {
  PinBoard: ['IconButton'],
  DownloadButton: ['ActionButton'],
}
export const partsFor = (id: PartId) => [
  ...new Set(catalog[id].children.flatMap((c) => [c, ...(children[c] ?? [])])),
]
export const signatureAtoms = [
  'number',
  'label',
  'total',
  'rule',
  'square',
  'disc',
  'slash',
  'brand',
  'bracket',
  'cross',
] as const
export const colorways = {
  graphite: { paper: '#f7f7f4', ink: '#1d201e', accent: '#3b5747', soft: '#e6e8e3' },
  silver: { paper: '#faf9f7', ink: '#232323', accent: '#565048', soft: '#ece9e3' },
  oxide: { paper: '#f9f5ed', ink: '#3f2c20', accent: '#94482b', soft: '#eee5d8' },
  clay: { paper: '#f8f2e9', ink: '#412f29', accent: '#843b2b', soft: '#ede0cc' },
  lapis: { paper: '#f7f8ff', ink: '#17193d', accent: '#4137db', soft: '#e8e7ff' },
  ocean: { paper: '#f5f9ff', ink: '#101a38', accent: '#174beb', soft: '#e0ebff' },
}
export const palettes = {
  sen: ['graphite', 'silver'],
  tohaku: ['oxide', 'clay'],
  cuepin: ['lapis', 'ocean'],
} as const
export const editions = ['sen', 'tohaku', 'cuepin'] as const
