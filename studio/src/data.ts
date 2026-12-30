import record from '../../works/trace.json'
import original from '../../works/open-yard/inputs/request.json'
import direction from '../../works/open-yard/inputs/direction.json'
import first from '../../registry/v3/index.json'
import extra from '../../registry/v3.1/index.json'
import extension from '../../works/afternoon/request.json'
import proof from '../../works/open-yard/evidence/roundtrip.json'
import moreProof from '../../works/afternoon/roundtrip.json'

export { record, original, direction, extension }
export const pages = [
  {
    id: 'home',
    name: 'イベント本体',
    url: './open-yard/',
    alt: '実写の鍛造風景と開催日を大きく見せるトップページ',
    brief: '初めての人が、歩いて間に合う工房を選んで、予定をスマホに残せるようにしたい。',
    title: '移動時間まで含めて判定',
    action:
      '金工が終わるのは10:40。次の工房まで徒歩12分なら、10:45の回には間に合いません。不足する7分と次の候補を伝える部品を作りました。',
    tip: '土曜の金工10:00、ガラス10:45の順に選び、代わりに提案される11:30の回を追加してください。',
    try: '見学時間を選んでみる',
    href: './open-yard/#program',
    job: 'draft',
    part: 'VisitCard',
  },
  {
    id: 'guide',
    name: '午前コース',
    url: './open-yard/guide/',
    alt: '鉄とガラス、午前に二つの仕事を見学するコース',
    brief: '初参加だと、どこから回ればよいか迷う。おすすめの二軒をそのまま予定に入れたい。',
    title: '二軒まとめて予定に追加',
    action:
      '同じ火を使う金工とガラスを一つのコースに。予定の保存や工房の詳細は本体と共有し、一軒でも間に合わなければ元の予定を保ちます。',
    tip: '「このコースをプランに追加」で、徒歩12分と到着後の余裕38分を確認できます。',
    try: '午前コースを試す',
    href: './open-yard/guide/',
    job: 'registry',
    part: 'MorningWalk',
  },
  {
    id: 'afternoon',
    name: '午後の特集',
    url: './open-yard/afternoon/',
    alt: 'ひとつ見て、ひとつ作る。午後の90分で巡れる工房を比較する特集',
    brief: '土曜の午後に90分。1人1,000円までで、見学と体験を一つずつ楽しめる組み合わせを知りたい。',
    title: '条件に合う二軒を比較',
    action:
      '午前の案内は一つの固定コース。Astraは既存の5部品を使い、予算・空き時間・移動を照合して候補を並べる部品を加えました。',
    tip: '徒歩が短い順ならガラスと木工が最初です。開始が早い順に切り替えると、陶芸と木工が先頭になります。',
    try: '3通りのコースを比べる',
    href: './open-yard/afternoon/',
    job: 'campaign',
    part: 'CourseCompare',
  },
]
export const rows = [...proof.results, ...moreProof.results]
export const repo = 'https://github.com/kasugayuji0716-art/portolan-studio'
export const source = (path: string) => repo + '/blob/main/' + path
export const images = import.meta.glob<string>('../images/*.jpg', {
  eager: true,
  query: '?url',
  import: 'default',
})
export const imageUrl = (id: string) => images['../images/' + id + '.jpg']
export type Part = {
  id: string
  name: string
  from: string
  source: string[]
  reason: string
  contract: string
  file: string
  inside: string[]
  needs: string[]
  usedBy: string[]
}
export const parts: Part[] = [
  ...first.parts.map((p) => ({
    ...p,
    usedBy: [...p.usedBy, ...(extra.uses.includes(p.id) ? ['Campaign'] : [])],
  })),
  extra.part,
]
export const code = (id: string) => {
  const plus = id === 'CourseCompare' || id === 'choices'
  const rev = plus ? record.registry.supplement.revision : record.registry.base.revision
  return (
    repo +
    '/blob/' +
    rev +
    '/registry/' +
    (plus ? 'v3.1/' : 'v3/') +
    id +
    (['plan', 'choices'].includes(id) ? '.ts' : '.tsx')
  )
}
export const entryNames: Record<string, string> = {
  Site: 'イベント本体',
  Guide: '午前コース',
  Campaign: '午後の特集',
}
export const assetUrl = (page: string, mobile: boolean) =>
  imageUrl(page + (mobile ? '-mobile' : '-desktop'))
