import { z } from 'zod'
import { readFileSync } from 'node:fs'
import { clients, commissions, type Commission } from '../../works/commissions/clients'
import { facts } from '../../works/commissions/terms'
import { availablePhotos, modules, compatible } from '../../registry/v6/catalog'
import { inherited, portable } from '../../registry/v5/relations'
import { model, review } from '../../registry/v6/contract'
import pin from '../../registry/v4.lock.json'
import { writeFileSync } from 'node:fs'

export function request(id: Commission) {
  return {
    assignment:
      '依頼主の事情、訪問者の判断、裏付けとなる条件を先に読む。1ページで伝える主張、見出し、根拠を指す0始まりの番号、掲載順、実写、採用しない案、スマホでの扱い、確認操作を決める。架空の実績を作らない。登録済み部品で表せなければ不足仕様を別途提案し、自動登録はしない。',
    client: clients[id],
    facts: facts[id],
    photos: availablePhotos[id],
    base: pin.revision,
    controls: inherited.filter((p) => portable.includes(p.id)),
    blocks: compatible[id].map((k) => ({ id: k, ...modules[k] })),
    schema: z.toJSONSchema(model),
  }
}
function document() {
  return (
    [
      '# 架空の制作依頼とサイト設計',
      '春日裕次に制作を依頼する事業者と、そのサイトを訪れる人を別々に設計しました。事業者、人物、発言、時刻表、価格、採用条件はすべて創作です。成果指標は公開後の評価案です。実在の顧客調査や改善実績を示すものではありません。',
      '依頼の原稿は [clients.ts](../works/commissions/clients.ts)、業務条件は [terms.ts](../works/commissions/terms.ts)、そこから決めた構成は [plans.json](../works/commissions/plans.json) に分けています。今回の設計と実装は Astra 6.3 の制作セッションで作成しました。過去の CLI 回答は使い回していません。',
      ...commissions.flatMap((id) => {
        const c = clients[id],
          a = c.audience,
          p = review(id)
        return [
          '## ' + c.name + '　' + c.scope,
          '### 依頼主と事業',
          '**' + c.person + '**　' + c.role,
          c.work,
          c.economics,
          c.incident,
          '> ' + c.request,
          '**事業の目的**　' + c.priority,
          '### 訪問者が判断する場面',
          a.person,
          a.moment,
          '**他の選択肢**　' + a.alternative,
          '**迷う理由**　' + a.obstacle,
          '**決めたいこと**　' + a.decision,
          '### 訴求と裏付け',
          '**' + c.line + '**',
          ...c.questions.map((q, i) => i + 1 + '. **' + q.question + '**　' + q.evidence),
          '**守る条件**　' + c.boundary,
          '**制作前の追加確認**　' + c.verify,
          '### サイトへの翻訳',
          '**「' + p.headline.join('') + '」**　' + p.lead,
          p.choice,
          p.omit,
          p.treatment,
          p.mobile,
          ...p.blocks.map(
            (b, i) =>
              i +
              1 +
              '. **' +
              modules[b.part].name +
              '** （問い ' +
              b.evidence.map((j) => j + 1).join('・') +
              '）　' +
              b.reason,
          ),
          '### 確かめ方',
          '**試作の合格条件**　' + c.outcome,
          '**操作例**　' + p.trial,
          '**事業で追う数字**　' + c.metric,
          '**読み違えを防ぐために**　' + c.caution,
        ]
      }),
    ].join('\n\n') + '\n'
  )
}
const [arg, file] = process.argv.slice(2)
if (arg === '--doc') writeFileSync('docs/clients.md', document())
else if (arg === '--check') {
  if (readFileSync('docs/clients.md', 'utf8') !== document())
    throw Error('依頼書を更新してください。npm run brief -- --doc')
  console.log('依頼、構成、参照先、資料を照合しました。')
} else {
  const id = commissions.find((i) => i === arg)
  if (!id) throw Error('指定例 npm run brief -- tomachi')
  const data = file ? review(id, JSON.parse(readFileSync(file, 'utf8'))) : request(id)
  console.log(JSON.stringify(data, null, 2))
}
