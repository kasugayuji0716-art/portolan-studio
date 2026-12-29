import { request } from 'node:http'
import { once } from 'node:events'
import { describe, expect, it, onTestFinished, vi } from 'vitest'
import records from '../src/core/recordings.json'
import { recordingSchema } from '../src/core/proposal'
import { createPlanServer } from '../server/local'
import { briefSchema, planSchema } from '../src/core/schema'

const brief = { name: '岬のアトリエ', request: '灯台を巡るツアー', theme: 'coast' }
const hero = { kind: 'hero', title: '灯台をめぐる。', body: '', items: [] }
const highlights = {
  kind: 'highlights',
  title: '見どころ',
  body: '',
  items: [{ label: '岬', text: '青い空' }],
}
const cta = { ...hero, kind: 'cta', title: 'お申し込み' }
const plan = {
  name: brief.name,
  theme: brief.theme,
  action: '予約する',
  blocks: [hero, highlights, cta],
}
const answer = (value: unknown) => Response.json({ message: { content: JSON.stringify(value) } })

describe('共有スキーマ', () => {
  it('入力の空白を除去してから長さとテーマを検証する', () => {
    expect(briefSchema.parse({ ...brief, name: ' 岬 ' }).name).toBe('岬')
    for (const invalid of [
      { name: ' ' },
      { name: '灯'.repeat(37) },
      { request: '   説明   ' },
      { request: '森'.repeat(501) },
      { theme: 'unknown' },
    ]) {
      expect(briefSchema.safeParse({ ...brief, ...invalid }).success).toBe(false)
    }
  })

  it('先頭・末尾、重複、文字数、項目数、未知の属性を確認する', () => {
    expect(planSchema.parse(plan)).toEqual(plan)
    for (const blocks of [
      [hero],
      [cta, hero],
      [hero, highlights, highlights, cta],
      [hero, { ...highlights, items: [] }, cta],
      [hero, { ...highlights, items: Array(5).fill(highlights.items[0]) }, cta],
      [{ ...hero, items: highlights.items }, cta],
      [hero, { ...cta, title: '字'.repeat(81) }],
      [hero, { ...cta, html: '<b>text</b>' }],
    ]) {
      expect(planSchema.safeParse({ ...plan, blocks }).success).toBe(false)
    }
  })
})

// Only the local HTTP boundary is real. No test needs a model or contacts Ollama.
async function setup(model = 'qwen3:4b', timeoutMs = 1000) {
  const send = vi.fn<typeof fetch>()
  const native = vi.fn<typeof import('../server/apple').runOnDevice>()
  const server = createPlanServer({ send, model, timeoutMs, native })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  onTestFinished(() => {
    server.close()
  })
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('No local test address')
  const port = address.port
  const post = (body = JSON.stringify(brief), headers = {}, path = '/api/plan') =>
    new Promise<{ status: number; data: unknown }>((resolve, reject) => {
      const req = request(
        {
          hostname: '127.0.0.1',
          port,
          method: 'POST',
          path,
          headers: {
            host: 'localhost:5176',
            origin: 'http://localhost:5176',
            'content-type': 'application/json',
            ...headers,
          },
        },
        (response) => {
          let data = ''
          response.setEncoding('utf8').on('data', (chunk) => (data += chunk))
          response.on('end', () => resolve({ status: response.statusCode!, data: JSON.parse(data) }))
        },
      )
      req.on('error', reject)
      req.end(body)
    })
  return {
    send,
    post,
    native,
    onDevice: () => post(JSON.stringify(records[0].brief), {}, '/api/plan/on-device'),
  }
}

describe('POST /api/plan', () => {
  it('指定したローカルモデルにだけ依頼を送り、入力の名称と配色を保つ', async () => {
    const fixture = await setup()
    fixture.send.mockResolvedValue(answer({ ...plan, name: '別の名称', theme: 'alpine' }))
    expect(await fixture.post()).toEqual({ status: 200, data: plan })
    const [url, init] = fixture.send.mock.calls[0]!
    expect(url).toBe('http://127.0.0.1:11434/api/chat')
    expect(init?.redirect).toBe('error')
    expect(JSON.parse(String(init?.body))).toMatchObject({
      model: 'qwen3:4b',
      stream: false,
      format: { type: 'object' },
      messages: [
        { role: 'system' },
        { role: 'user', content: JSON.stringify(briefSchema.parse(brief)) },
      ],
    })
  })

  it('Origin・Host 不一致、異なる形式、壊れた入力、過大な入力をモデルの前で拒否する', async () => {
    const fixture = await setup()
    expect((await fixture.post(undefined, { origin: 'http://127.0.0.1:5176' })).status).toBe(403)
    expect(
      (await fixture.post(undefined, { host: 'demo.invalid', origin: 'http://demo.invalid' })).status,
    ).toBe(403)
    expect((await fixture.post(undefined, { 'content-type': 'text/plain' })).status).toBe(415)
    expect((await fixture.post('{')).status).toBe(400)
    expect((await fixture.post(JSON.stringify({ ...brief, model: 'other' }))).status).toBe(400)
    expect((await fixture.post('海'.repeat(3000))).status).toBe(413)
    expect(fixture.send).not.toHaveBeenCalled()
  })

  it('クラウド指定のモデルを拒否する', async () => {
    const fixture = await setup('example:cloud')
    expect((await fixture.post()).status).toBe(503)
    expect(fixture.send).not.toHaveBeenCalled()
  })

  it('上流の障害や不正・過大な構成を代替生成せず、次の試行を受け付ける', async () => {
    const fixture = await setup()
    fixture.send
      .mockRejectedValueOnce(new Error('internal detail'))
      .mockResolvedValueOnce(new Response('model error', { status: 500 }))
      .mockResolvedValueOnce(answer({ ...plan, blocks: [] }))
      .mockResolvedValueOnce(new Response('x'.repeat(65537)))
      .mockResolvedValueOnce(answer(plan))
    const failure = await fixture.post()
    expect(failure.status).toBe(503)
    expect(JSON.stringify(failure.data)).not.toContain('internal detail')
    expect((await fixture.post()).status).toBe(503)
    expect((await fixture.post()).status).toBe(502)
    expect((await fixture.post()).status).toBe(502)
    expect((await fixture.post()).status).toBe(200)
  })

  it('生成中に別のリクエストが来ても上流へ重複送信しない', async () => {
    const fixture = await setup()
    let started!: () => void
    const pending = new Promise<void>((resolve) => {
      started = resolve
    })
    let finish!: (value: Response) => void
    fixture.send.mockImplementation(
      () =>
        new Promise((resolve) => {
          finish = resolve
          started()
        }),
    )
    const first = fixture.post()
    await pending
    const second = await fixture.post()
    finish(answer(plan))
    expect((await first).status).toBe(200)
    expect(second.status).toBe(429)
    expect(fixture.send).toHaveBeenCalledTimes(1)
  })

  it('タイムアウト時は上流を中断して504を返す', async () => {
    const fixture = await setup('qwen3:4b', 50)
    fixture.send.mockImplementation(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(init.signal?.reason))
        }),
    )
    expect((await fixture.post()).status).toBe(504)
  })
})

describe('POST /api/plan/on-device', () => {
  it('実行先をリクエストで変更させず、端末内モデルの検証済み記録を返す', async () => {
    const f = await setup()
    f.native.mockResolvedValue(records[0].proposal)
    const res = await f.onDevice()
    expect(res.status).toBe(200)
    const log = recordingSchema.parse(res.data)
    expect(log.brief).toEqual(records[0].brief)
    expect(log.proposal).toEqual(records[0].proposal)
    expect(f.send).not.toHaveBeenCalled()
    expect((await f.post(undefined, {}, '/api/plan/other')).status).toBe(404)
    expect(
      (await f.post(undefined, { origin: 'http://demo.invalid' }, '/api/plan/on-device')).status,
    ).toBe(403)
    expect(f.native).toHaveBeenCalledOnce()
  })
  it('未導入、未準備、壊れた生成物に対し別モデルで補完しない', async () => {
    const f = await setup()
    f.native
      .mockRejectedValueOnce({ code: 'ENOENT' })
      .mockRejectedValueOnce({ code: 69 })
      .mockResolvedValueOnce({ ...records[0].proposal, action: '不明な命令' })
      .mockRejectedValueOnce(new SyntaxError('private data'))
      .mockRejectedValueOnce(new Error('private data'))
    for (const status of [503, 503, 502, 502, 503]) {
      const result = await f.onDevice()
      expect(result.status).toBe(status)
      expect(JSON.stringify(result)).not.toContain('private data')
    }
    expect(f.send).not.toHaveBeenCalled()
  })
  it('生成エンジンをまたいで同時実行を制限しタイムアウト後に再開できる', async () => {
    const f = await setup('test', 150)
    let signalStarted!: () => void
    const started = new Promise<void>((resolve) => {
      signalStarted = resolve
    })
    f.native
      .mockImplementationOnce(
        (_brief, signal) =>
          new Promise((_resolve, reject) => {
            signalStarted()
            signal.addEventListener('abort', () => reject(signal.reason))
          }),
      )
      .mockResolvedValueOnce(records[0].proposal)
    const first = f.onDevice()
    await started
    expect((await f.post()).status).toBe(429)
    expect((await first).status).toBe(504)
    expect((await f.onDevice()).status).toBe(200)
  })
})
