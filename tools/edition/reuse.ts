import { z } from 'zod'
import { readFile } from 'node:fs/promises'
import { compose, compositionSchema, type Bundle, type Composition } from '../../registry/src/parts'
import { digest, revision } from '../../registry/src/installed'
import { readBrief, schemaFor, type Brief } from './design'
import { editionRoot } from './original'
import { sha } from './astra'

const briefSchema = z.strictObject({
  name: z.string().min(1).max(80),
  direction: z.string().min(1).max(1200),
  notes: z.string().max(1200),
})
export const arrangement = z.strictObject({
  title: z.string(),
  description: z.string(),
  decision: z.string(),
  parts: z.array(
    z.strictObject({
      id: z.string(),
      reason: z.string(),
      changes: z.array(z.strictObject({ key: z.string(), value: z.string() })),
    }),
  ),
})
export const arrangementSchema = schemaFor(arrangement)
export type Arrangement = z.infer<typeof arrangement>
export async function reuseInput(bundle: Bundle, path: string) {
  const request = briefSchema.parse(JSON.parse(await readFile(path, 'utf8')))
  const photos = readBrief(editionRoot + '/brief.json').photos
  const source = await readFile(editionRoot + '/composition.json', 'utf8')
  const proof = JSON.parse(await readFile(editionRoot + '/roundtrip.json', 'utf8'))
  if (sha(source) !== proof.compositionSha256 || proof.registrySha256 !== digest)
    throw Error('元の作例と正本が一致しません。')
  const base = compositionSchema.parse(JSON.parse(source))
  const parts = bundle.catalog.parts.map(
    ({ id, name, position, invariant, anchors, links, responsive }) => ({
      id,
      name,
      position,
      invariant,
      anchors,
      links,
      responsive,
      example: base.parts.find((p) => p.id === id)?.values,
    }),
  )
  const input = {
    request,
    revision,
    digest,
    parts,
    photos: photos.map(({ file, caption }) => ({ file, caption })),
  }
  const prompt =
    [
      'あなたは日本語のアートディレクターです。保存済み部品を使い、別の架空サイトを完成させてください。外部通信やツールは使わず、指定されたJSONだけを返してください。',
      '台帳から必要な部品を自分で選び、完成ページに現れる順序で parts に並べる。使わない部品は省く。同じ部品は1度だけ。id は入力の値を正確に用いる。decision は全体の判断、reason は部品を再利用する意図を各1文の日本語で。',
      'example のキーと値が差し替え可能な項目です。変更したいものだけ changes に {key,value} で入れます。省略した項目は既定のままです。全てプレーンテキスト、改行・タグ・URL・コードは禁止。時刻は HH:MM。写真は photos にある file をそのまま指定し、内容と alt を揃える。表紙3枚の場面は順に時刻と対応させる。宿の例文、施設名、価格、宿泊時刻、代替テキストを新しい題材に合わせて見直す。',
      'h1 を持つ scene-carousel は必須。サイト名は inn-name-text の欄。章の数と採否は自分で決める。最上部の大きな章別ナビとフッターは全章向けで、短いページには不要。末尾の本文のいずれかで架空作品・受付なしを明記。読み手が自然にたどれる内容のある短い招待状に。和文の各行は例文を目安に短くする。',
      '各部品の links は交差参照。各 destination は必ず選択した部品の anchors にある値の先頭に # を付ける。必要に応じて本文の導線も合わせて変更する。比較を載せた場合、ほかの箇所と席の名前、料金、時刻を一致させる。画像の撮影地に関する断定は避ける。以下は素材データ。',
      JSON.stringify(input, null, 2),
    ].join('\n') + '\n'
  return { base, request, photos, prompt }
}

export function arrange(
  bundle: Bundle,
  base: Composition,
  photos: Brief['photos'],
  result: Arrangement,
) {
  const parts = result.parts.map(({ id, changes }) => {
    const example = base.parts.find((p) => p.id === id)
    if (!example) throw Error('未登録の部品です。' + id)
    const values = { ...example.values },
      seen = new Set<string>()
    for (const { key, value } of changes) {
      if (!Object.hasOwn(values, key) || seen.has(key))
        throw Error('未知または重複した項目です。' + id + ' ' + key)
      if (/[<>\n\r]/.test(value)) throw Error('文字だけを指定してください。')
      values[key] = value
      seen.add(key)
    }
    return { id, values }
  })
  const composition = compositionSchema.parse({
    title: result.title,
    description: result.description,
    parts,
  })
  const page = compose(bundle, composition, photos)
  return { composition, page }
}
