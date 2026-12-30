import { evidenceSchema } from './contracts'
export const sampleURL = 'https://kasugayuji0716-art.github.io/portolan-studio/reference.html'
export const sampleBrief =
  '海辺で撮影を学ぶ灯台写真教室。参考例のように2つの時間を写真と並べ、選ぶ前に撮り方のコツを開けるように。午前は10時、午後は15時、各90分で3,200円。予約へ案内して。'
export async function exampleHTML() {
  const response = await fetch('./reference.html', {
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
  })
  if (!response.ok) throw Error('参考例を取得できません。')
  const snippet = (await response.text())
    .split('<!-- portolan-reference -->')[1]
    ?.split('<!-- end-reference -->')[0]
  if (!snippet) throw Error('参考例の構造を確認してください。')
  return snippet.trim()
}
export async function referenceFromHTML(url: string, html: string) {
  const origin = new URL(url)
  if (origin.protocol !== 'https:' || origin.password || origin.username || origin.search || origin.hash)
    throw Error('認証情報、検索条件、フラグメントを含まない公開 HTTPS URL を指定してください。')
  const { extract } = await import('../../registry/src/extract')
  const data = await extract(html)
  const ours = origin.href === sampleURL
  return evidenceSchema.parse({
    id: 'ref-' + data.signature.slice(0, 16),
    name: ours ? '時間で選ぶ小さな旅' : '追加した参考構造',
    site: ours ? '山の手帖' : origin.host,
    url: origin.href,
    document: origin.href,
    license: ours ? '自作見本' : '提供者が利用許可を確認',
    pattern: ours ? '時間ごとに画像と見出しを並べ、詳細を個別に開く' : '提供された要素構造から再構成',
    selector: '投稿した断片の先頭要素',
    ...data,
  })
}
