import { describe, expect, it } from 'vitest'
import { argsFor, canStart, requireConsent } from '../tools/edition/astra'
import { designPrompt, readBrief } from '../tools/edition/design'
import { documentFor, validateBody, validateCss } from '../tools/edition/check'

const request = readBrief('editions/kasane/brief.json')
const photos = request.photos
const valid =
  '<main id="top"><h1>見本</h1><img src="media/kiri.webp" alt="山影"><a href="#top">上へ</a></main>'
const css = ':root{--navy:#16323a}main{color:var(--navy)}@media(max-width:36em){main{padding:1em}}'
describe('利用同意と送信内容', () => {
  it('生成は明示操作だけ。通常枠を確認できないときに開始しない', () => {
    const primary = { usedPercent: 16 }
    const rateLimits = { primary, secondary: null }
    expect(() => requireConsent([])).toThrow()
    expect(() => requireConsent(['--confirm-included-use'])).not.toThrow()
    expect(canStart({ ordinaryUsageAllowed: true, rateLimits })).toBe(true)
    expect(canStart({ ordinaryUsageAllowed: false, rateLimits })).toBe(false)
    expect(canStart({ ordinaryUsageAllowed: null, rateLimits })).toBe(false)
    expect(
      canStart({ ordinaryUsageAllowed: true, rateLimits: { primary: null, secondary: null } }),
    ).toBe(false)
    expect(
      canStart({ ordinaryUsageAllowed: true, rateLimits: { primary, secondary: { usedPercent: 99 } } }),
    ).toBe(false)
    expect(
      canStart({ ordinaryUsageAllowed: true, rateLimits: { ...rateLimits, spendControlReached: true } }),
    ).toBe(false)
  })
  it('指定モデルと一時実行を固定し、画像ファイル・個人設定は渡さない', () => {
    const args = argsFor('schema.json')
    expect(args[args.indexOf('--model') + 1]).toBe('gpt-6.3-astra')
    expect(args).toEqual(
      expect.arrayContaining([
        '--ephemeral',
        '--ignore-user-config',
        'read-only',
        'web_search="disabled"',
        'project_doc_max_bytes=0',
      ]),
    )
    const prompt = designPrompt(request)
    expect(prompt).toContain('azumi')
    expect(prompt).toContain('horizon')
    expect(prompt).not.toContain(photos[0].source)
    expect(prompt).not.toContain(photos[0].by)
    expect(designPrompt({ ...request, name: '月の宿' })).not.toBe(prompt)
  })
})
describe('HTML と CSS の出力境界', () => {
  it('CSS の直下のセレクタは使用できる', () =>
    expect(() => validateCss('.foo>p{margin:0}')).not.toThrow())
  it('名前や説明は文字として出力する', () => {
    const page = documentFor(
      { title: '<text>', description: '" <aside>', decisions: [], body: valid, css },
      photos,
    )
    expect(page.html).toContain('<title>&lt;text&gt;</title>')
    expect(page.html).toContain("connect-src 'none'")
    expect(page.images).toEqual(['media/kiri.webp'])
  })
  it.each([
    '<script>test</script>',
    '<iframe></iframe>',
    '<svg></svg>',
    '<img src="media/fake.webp" alt="">',
    '<img src="https://invalid.example/image" alt="">',
    '<a href="#nothing">詳細</a>',
    '<div id="top"></div>',
    '<button type="button">空</button>',
    '<div data-cycle></div>',
    '<p data-frame>誤り</p>',
    '<span style="color:red">a</span>',
    '<a href="//invalid.example">リンク</a>',
    '<p onclick="test()">装飾</p>',
  ])('不正な追加を拒否する %s', (fragment) => {
    expect(() => validateBody(valid + fragment, photos)).toThrow()
  })
  it.each([
    '@import "styles.css";',
    'body{background:url(a)}',
    '@font-face{font-family:a}',
    'p{background:image-set("a" 1x)}',
    'p{background:u\\72l(a)}',
    'p{background:u/**/rl(a)}',
    'p{background:src("a")}',
  ])('外部素材や未定義の CSS を拒否する %s', (value) => expect(() => validateCss(value)).toThrow())
})
