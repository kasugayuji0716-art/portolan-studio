import { createServer, type IncomingMessage } from 'node:http'
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, readFile, writeFile, lstat } from 'node:fs/promises'
import { setTimeout as pause } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { homedir, tmpdir } from 'node:os'
import {
  model,
  verifySource,
  type Library,
  type RequestData,
  inspectLibrary,
  librarySchema,
  requestSchema,
} from '../src/director/contracts'
import { acceptAnswer, makePrompt } from '../src/director/protocol'
import { digest } from '../registry/src/digest'
import { libraryDigest, checkStock } from '../src/director/registry'

type Runner = (prompt: string, req: RequestData, signal: AbortSignal) => Promise<string>
export type Mode = 'file' | 'codex'
const mailbox = resolve('.artifacts/astra')
const max = 90000
export const fileRunner: Runner = async (prompt, req, signal) => {
  const folder = resolve(mailbox, req.ticket)
  await mkdir(mailbox, { recursive: true, mode: 0o700 })
  await mkdir(folder, { mode: 0o700 })
  await writeFile(resolve(folder, 'brief.txt'), prompt, { flag: 'wx', mode: 0o600 })
  console.log('Portolan · ' + req.ticket + ' · .artifacts/astra/<ticket>/brief.txt → answer.json')
  while (!signal.aborted) {
    await pause(400, undefined, { signal })
    const answer = resolve(folder, 'answer.json')
    try {
      const info = await lstat(answer)
      if (!info.isFile()) throw Error('通常のファイルを指定してください。')
      if (info.size > max) throw Error('Too large')
      if (info.size > 0 && Date.now() - info.mtimeMs > 160) return await readFile(answer, 'utf8')
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
    }
  }
  throw signal.reason
}
export const codexArgs = [
  'exec',
  '--ephemeral',
  '--ignore-user-config',
  '--sandbox',
  'read-only',
  '--skip-git-repo-check',
  '--color',
  'never',
  ...['shell_tool', 'unified_exec', 'apps', 'plugins', 'image_generation', 'multi_agent'].flatMap(
    (flag) => ['--disable', flag],
  ),
  '--model',
  model,
  '-',
]
// Available only on explicit local opt-in. No shell expansion, project context or
// API keys are forwarded. The CLI must already be signed in and have model access.
export const codexRunner: Runner = async (prompt, _request, signal) => {
  const cwd = await mkdtemp(resolve(tmpdir(), 'portolan-astra-'))
  return new Promise((ok, fail) => {
    const child = execFile(
      'codex',
      codexArgs,
      {
        cwd,
        signal,
        encoding: 'utf8',
        maxBuffer: 384000,
        timeout: 150000,
        env: {
          HOME: homedir(),
          LANG: 'en_US.UTF-8',
          PATH: process.env.PATH,
          TMPDIR: process.env.TMPDIR,
        },
      },
      (error, stdout) => {
        if (error) fail(error)
        else ok(stdout.trim())
      },
    )
    child.stdin?.on('error', fail)
    child.stdin?.end(prompt)
  })
}

class InvalidRequest extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
  }
}
async function body(req: IncomingMessage) {
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] ?? ''))
    throw new InvalidRequest(415, 'JSONを指定してください。')
  const parts: Buffer[] = []
  let size = 0
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length
    if (size > 512000) throw new InvalidRequest(413, '依頼が大きすぎます。')
    parts.push(chunk)
  }
  try {
    return requestSchema.parse(JSON.parse(Buffer.concat(parts).toString('utf8')))
  } catch {
    throw new InvalidRequest(400, '依頼の形式が正しくありません。')
  }
}

export function createDirectorServer(
  lib: Library,
  mode: Mode = 'file',
  run: Runner = mode === 'file' ? fileRunner : codexRunner,
  timeout = mode === 'file' ? 600000 : 155000,
) {
  let active = false
  return createServer({ requestTimeout: 15000, headersTimeout: 5000 }, async (req, res) => {
    function end(status: number, response: unknown) {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify(response))
    }
    const { host, origin } = req.headers
    try {
      if (
        !host ||
        !['localhost:5176', '127.0.0.1:5176'].includes(host) ||
        (origin && origin !== 'http://' + host)
      )
        throw new InvalidRequest(403, '開発画面から利用してください。')
      if (req.url === '/api/director/status' && req.method === 'GET') return end(200, { mode, model })
      if (req.url !== '/api/director/plan') throw new InvalidRequest(404, 'パスが違います。')
      if (req.method !== 'POST') throw new InvalidRequest(405, 'POSTで送信してください。')
      if (!origin || req.headers['x-portolan-consent'] !== mode)
        throw new InvalidRequest(403, '接続方法を確認してください。')
      const input = await body(req)
      try {
        await Promise.all(input.stock.map((s) => checkStock(s, lib)))
        const ref = input.source
        if (ref) {
          verifySource(ref, lib)
          if ((await digest(JSON.stringify([ref.outline, ref.layout]))) !== ref.signature) throw Error()
        }
      } catch {
        throw new InvalidRequest(400, '部品または出典の照合に失敗しました。')
      }
      if (active) throw new InvalidRequest(429, '別の依頼を処理しています。')
      const client = new AbortController()
      res.once('close', () => client.abort())
      const signal = AbortSignal.any([client.signal, AbortSignal.timeout(timeout)])
      active = true
      try {
        const raw = await run(makePrompt(input, lib), input, signal)
        signal.throwIfAborted()
        const result = acceptAnswer(raw, input, lib)
        end(200, { ticket: input.ticket, directive: result.directive })
      } catch (error) {
        if (signal.aborted) throw new InvalidRequest(504, '応答待ちが時間切れになりました。')
        const code = (error as NodeJS.ErrnoException).code
        if (code !== undefined)
          throw new InvalidRequest(503, 'Astra 6.3 の実行環境と利用権を確認してください。')
        throw new InvalidRequest(
          502,
          error instanceof Error ? error.message.slice(0, 200) : '応答を検査できません。',
        )
      } finally {
        active = false
      }
    } catch (error) {
      req.resume()
      const e = error instanceof InvalidRequest ? error : new InvalidRequest(500, '接続に失敗しました。')
      if (!res.destroyed) end(e.status, { error: e.message })
    }
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const raw = await readFile('registry/v1/library.json', 'utf8')
  if ((await digest(raw)) !== libraryDigest) throw Error('正本がロックした版と異なります。')
  const lib = inspectLibrary(librarySchema.parse(JSON.parse(raw)))
  const mode = process.argv.includes('--codex') ? 'codex' : 'file'
  createDirectorServer(lib, mode).listen(4319, '127.0.0.1', () =>
    console.log('Portolan · ' + mode + ' · 127.0.0.1:4319'),
  )
}
