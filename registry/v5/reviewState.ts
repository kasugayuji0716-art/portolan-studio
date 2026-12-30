import { briefs } from '../../works/series/briefs'

export const issues = [
  {
    id: 1,
    name: '見出し',
    body: '白い波と文字が重なっています。見出しを濃い海の上へ移せますか？',
    after: '見出しを海の暗い部分に移動し、太さを上げました。',
  },
  {
    id: 2,
    name: '日付',
    body: '出発日が月だけになっています。7月12日から15日までの日付を入れてください。',
    after: '日付を「07.12 — 07.15」に変更しました。',
  },
] as const
export type State = { checked: number[]; approved: boolean }
export const empty: State = { checked: [], approved: false }
export type Action =
  | { type: 'mark'; id: number; version: number }
  | { type: 'approve'; version: number }
  | { type: 'restart' }
export function validState(data: unknown): State {
  if (!data || typeof data !== 'object' || !('checked' in data) || !Array.isArray(data.checked))
    return empty
  const checked = issues.map((i) => i.id).filter((id) => (data.checked as unknown[]).includes(id))
  return {
    checked,
    approved: checked.length === issues.length && 'approved' in data && data.approved === true,
  }
}
export function review(state: State, action: Action): State {
  if (action.type === 'restart') return empty
  if (state.approved || action.version !== 2) return state
  if (action.type === 'approve')
    return issues.every((i) => state.checked.includes(i.id)) ? { ...state, approved: true } : state
  if (!issues.some((i) => i.id === action.id)) return state
  return {
    ...state,
    checked: state.checked.includes(action.id)
      ? state.checked.filter((i) => i !== action.id)
      : [...state.checked, action.id],
  }
}
export function report(state: State) {
  if (!validState(state).approved) throw Error('承認前に書き出せません')
  return [
    'Cuepin　架空の校正デモ',
    'SEASIDE 旅行ポスター / 修正版 v2',
    '承認済み　2 / 2',
    '',
    ...issues.map((i) => '0' + i.id + ' ' + i.name + '　確認済み\n' + i.body + '\n' + i.after),
    '',
    '体験用の記録です。外部への送信や実際の承認は行っていません。',
  ].join('\n')
}
export function estimate(count: number, annual: boolean) {
  if (!Number.isInteger(count) || count < 1 || count > 30) throw Error('編集者は1〜30名です')
  const r = briefs.cuepin.rates!
  const extra = Math.max(0, count - r.included)
  const monthly = count === 1 ? r.solo : r.studio + extra * r.seat
  return {
    plan: count === 1 ? 'ソロ' : 'スタジオ',
    extra,
    monthly,
    amount: monthly * (annual ? r.months : 1),
    saving: monthly * (12 - r.months),
  }
}
