import { readFile } from 'node:fs/promises'
import { clients, commissions } from '../../works/commissions/clients'
import { recruiting } from '../../works/commissions/terms'
import { modules, studioPath, outputPath, stockLink } from '../../registry/v6/catalog'
import { review } from '../../registry/v6/contract'
import { estimate, itinerary, visit, yen } from '../../registry/v6/rules'

function examples() {
  const stay = (arrive: string) => {
    const result = itinerary('2027-04-23', arrive, 'soup')
    return [
      arrive + '着',
      result
        ? result.train.depart +
          'にお迎え。夕食込みで2人分 ' +
          yen(result.total) +
          ' の旅程を保存できます。'
        : '送迎の対象外です。乗れる便を案内し、旅程の保存を止めます。',
    ]
  }
  const price = (n: number) => {
    const q = estimate('K-01', 'initial', n)
    return [
      '初回 ' + n + '客',
      '商品計 ' + yen(q.subtotal) + ' ＋ 送料 ' + yen(q.shipping) + '。合計 ' + yen(q.total) + ' です。',
    ]
  }
  const tour = (n: number) => {
    const result = visit(
      recruiting.visits[1],
      recruiting.periods.slice(0, n).map((p) => p.ask),
    )
    return [
      '質問 ' + n + '件',
      result
        ? '4月21日と選んだ質問をメモに保存できます。予約や応募は行いません。'
        : '質問を一つ以上選ぶまで、メモの保存を止めます。',
    ]
  }
  return {
    tomachi: {
      client: '金曜の空室を埋めたい。駅から迎えに行けるのは一晩一便。',
      visitor: '二人とも、仕事帰りの電車で間に合うだろうか。',
      condition: 'どの便なら宿まで迎えに来てもらえる？',
      fn: 'itinerary',
      test: [stay('21:18'), stay('20:42')],
    },
    kasane: {
      client: '開店用のカップを仕入れて、欠けた分も同じ型で補充してほしい。',
      visitor: '一客だけ割れたときも、また12客買うのだろうか。',
      condition: 'K-01の合計は、送料無料の境目でどう変わる？',
      fn: 'estimate',
      test: [price(12), price(13)],
    },
    misakino: {
      client: '採用後の行き違いを防ぐため、普段の仕事を先に見せたい。',
      visitor: '未経験で入ったら、最初に何を任されるのだろう。',
      condition: '見学前に気になることを持ち帰れる？',
      fn: 'visit',
      test: [tour(0), tour(1)],
    },
  }
}
export function diagramData() {
  const values = examples()
  return commissions.map((id) => {
    const plan = review(id)
    const last = plan.blocks.at(-1)!.part
    return {
      id,
      name: clients[id].name,
      company: clients[id].sector,
      ...values[id],
      approach: plan.choice,
      title: plan.headline.join(''),
      sections: plan.blocks.map((b) => [modules[b.part].name, b.part]),
      module: last,
      controls: modules[last].parts,
      link: outputPath(id) + '#' + modules[last].anchor,
      studio: studioPath(id),
      part: stockLink(last),
    }
  })
}
export async function approach() {
  const shell = await readFile('studio/docs/approach.html', 'utf8')
  return shell.replace(
    /\/\*PORTOLAN_CASES\*\/\s*\[\]/,
    JSON.stringify(diagramData()).replaceAll('<', '\\u003c'),
  )
}
