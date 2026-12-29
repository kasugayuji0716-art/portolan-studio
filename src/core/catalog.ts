import type { Brief, Kind, Theme } from './model'

export const samples: Brief[] = [
  {
    name: '岬のアトリエ',
    request:
      '親子で参加できる灯台の見学ツアー。見どころ、当日の流れ、参加料金を紹介し、予約につなげたい。',
    theme: 'coast',
  },
  {
    name: '木立珈琲舎',
    request:
      '初心者向けに森のコーヒー焙煎体験を案内。参加料金は3,500円。見どころとよくある質問、アクセスを載せて申し込みを募りたい。',
    theme: 'alpine',
  },
  {
    name: '凪の帆船クラブ',
    request:
      'ふたりで楽しむ夕暮れの帆船クルーズ。17時出航。集合場所と当日の流れ、よくある質問を伝えて問い合わせを増やしたい。',
    theme: 'dusk',
  },
]
export const scenery: Record<Theme, { label: string; caption: string }> = {
  coast: { label: '海辺', caption: 'COASTAL JOURNEY' },
  alpine: { label: '森', caption: 'FOREST JOURNEY' },
  dusk: { label: '夕暮れ', caption: 'SUNSET JOURNEY' },
}
export const library: Record<Kind, { name: string; description: string; eyebrow: string }> = {
  hero: {
    name: 'ヒーロー',
    description: '大きな見出しとキービジュアルで体験の魅力を伝えます。',
    eyebrow: 'Welcome',
  },
  highlights: {
    name: '見どころ',
    description: '特徴をアイコン付きのカードで比較できます。',
    eyebrow: 'Highlights',
  },
  schedule: {
    name: '当日の流れ',
    description: '開始時刻や体験の内容を順番に案内します。',
    eyebrow: 'Schedule',
  },
  pricing: {
    name: '参加料金',
    description: '参加者ごとの費用やプランの違いを一覧にします。',
    eyebrow: 'Pricing',
  },
  access: { name: 'アクセス', description: '集合場所や交通手段を案内します。', eyebrow: 'Access' },
  faq: { name: 'よくある質問', description: '回答を開閉できるアコーディオンです。', eyebrow: 'FAQ' },
  cta: {
    name: '申込・予約',
    description: 'ページ内のボタンから移動する最終案内です。',
    eyebrow: 'Contact',
  },
}
export const repo = 'https://github.com/kasugayuji0716-art/portolan-studio'
