import { readFile } from 'node:fs/promises'
import { describe, expect, it } from 'vitest'
import { install } from '../registry/src/installed'
import { collection } from '../tools/edition/collection'
import { arrange } from '../tools/edition/reuse'
import proof from '../editions/yoinagi/proof.json'
import result from '../editions/yoinagi/run/answer.json'

describe('CLI 連携の保存例', () => {
  it('固定版の実装を取得し、別の架空依頼の指示を再適用できる', async () => {
    const data = await collection()
    expect(data.changed).toBe(proof.changed)
    expect(data.composition.parts.map((p) => p.id)).toEqual(proof.parts)
    expect(data.yoinagi.css).toEqual(data.kasane.css)
    expect(data.yoinagi.body).not.toMatch(/汐重ね|宿泊|客室|68,000/)
    expect(data.yoinagi.body).toContain('宵凪会')
  })
  it('未登録の部品や差し替えの重複を受け入れない', async () => {
    const { bundle, base, request } = await collection()
    const response = structuredClone(result)
    response.parts[0].changes.push(response.parts[0].changes[0])
    expect(() => arrange(bundle, base, request.photos, response)).toThrow(/重複/)
    response.parts[0].id = 'bogus'
    expect(() => arrange(bundle, base, request.photos, response)).toThrow(/未登録/)
  })
  it.each(['index.json', 'style.css', 'parts/scene-carousel.html'])(
    '受け取った %s が異なれば停止する',
    async (file) => {
      await expect(
        install(async (f) => (await readFile('registry/v2/' + f, 'utf8')) + (file === f ? 'x' : '')),
      ).rejects.toThrow(/不一致/)
    },
  )
})
