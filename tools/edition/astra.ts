import { spawn, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { model } from '../../src/director/contracts'

export const sha = (content: string | Buffer) => createHash('sha256').update(content).digest('hex')
const environment = () => ({
  HOME: homedir(),
  PATH: process.env.PATH,
  LANG: 'en_US.UTF-8',
  TMPDIR: process.env.TMPDIR,
})

type WindowUsage = { usedPercent: number } | null
export function canStart(
  usage:
    | {
        ordinaryUsageAllowed?: boolean | null
        rateLimits?: {
          primary: WindowUsage
          secondary: WindowUsage
          spendControlReached?: boolean | null
          rateLimitReachedType?: string | null
        }
      }
    | undefined,
) {
  const snapshot = usage?.rateLimits
  if (
    !snapshot ||
    usage?.ordinaryUsageAllowed !== true ||
    snapshot.rateLimitReachedType ||
    snapshot.spendControlReached
  )
    return false
  const windows = [snapshot.primary, snapshot.secondary].filter(
    (w): w is NonNullable<WindowUsage> => !!w,
  )
  return windows.length > 0 && windows.every((w) => w.usedPercent >= 0 && w.usedPercent < 95)
}

// Metadata calls only. Never request a token, start a turn, change plan or enable credits.
async function preflight(cwd: string) {
  const local = (args: string[]) => {
    const result = spawnSync('codex', args, {
      cwd,
      env: environment(),
      timeout: 15000,
      encoding: 'utf8',
    })
    return result.status === 0 ? (result.stdout + result.stderr).trim() : ''
  }
  const version = local(['--version'])
  const login = local(['login', 'status'])
  if (!/^codex-cli [\w.-]+$/.test(version) || !/Logged in (using|with) ChatGPT/i.test(login))
    throw Error('個人用 ChatGPT ログインが必要です。')
  await new Promise<void>((resolve, reject) => {
    const proc = spawn(
      'codex',
      [
        'app-server',
        '--stdio',
        '--disable',
        'plugins',
        '--disable',
        'apps',
        '-c',
        'mcp_servers={}',
        '-c',
        'model_provider="openai"',
      ],
      { cwd, env: environment(), stdio: ['pipe', 'pipe', 'ignore'] },
    )
    const send = (message: unknown) => proc.stdin.write(JSON.stringify(message) + '\n')
    let okModel = false,
      okBudget = false,
      done = false
    const timer = setTimeout(() => finish('モデルと通常枠を確認できません。'), 25000)
    function finish(failure?: string) {
      if (done) return
      done = true
      clearTimeout(timer)
      proc.stdin.end()
      proc.kill()
      if (failure) reject(Error(failure))
      else resolve()
    }
    proc.on('error', () => finish('CLI を起動できません。'))
    proc.stdin.on('error', () => finish('CLI と通信できません。'))
    proc.on('close', () => finish('CLI の事前確認が中断されました。'))
    createInterface({ input: proc.stdout }).on('line', (line) => {
      let message
      try {
        message = JSON.parse(line)
      } catch {
        return
      }
      if (![1, 2, 3].includes(message?.id)) return
      const data = message.result
      if (!data) return finish('CLI の利用可否を確認できません。')
      if (message.id === 1) {
        send({ method: 'initialized' })
        send({ id: 2, method: 'account/rateLimits/read', params: {} })
        send({
          id: 3,
          method: 'model/list',
          params: { includeHidden: true, limit: 100, modelProvider: 'openai' },
        })
      }
      if (message.id === 2) {
        if (!canStart(data)) return finish('通常枠に十分な余裕を確認できません。')
        okBudget = true
      }
      if (message.id === 3) {
        if (!data.data?.some((m: { model: string }) => m.model === model))
          return finish('Astra 6.3 を利用できません。')
        okModel = true
      }
      if (okBudget && okModel) finish()
    })
    send({
      id: 1,
      method: 'initialize',
      params: {
        clientInfo: { name: 'portolan_check', version: '1.0.0' },
        capabilities: { experimentalApi: true },
      },
    })
  })
  return version
}

type Attachment = { name: string; bytes: Buffer }
export function imageArgs(images: Attachment[]) {
  if (images.length > 12 || new Set(images.map((i) => i.name)).size !== images.length)
    throw Error('画像は12点以内・重複なし')
  return images.flatMap(({ name, bytes }) => {
    if (
      !/^[a-zA-Z]+\.jpg$/.test(name) ||
      bytes.length > 400000 ||
      bytes[0] !== 255 ||
      bytes[1] !== 216 ||
      bytes[2] !== 255
    )
      throw Error('画像を確認してください')
    return ['--image', name]
  })
}
export const argsFor = (schema: string, images: Attachment[] = []) => [
  'exec',
  ...imageArgs(images),
  '--ephemeral',
  '--ignore-user-config',
  '--sandbox',
  'read-only',
  '--skip-git-repo-check',
  '--color',
  'never',
  ...[
    'shell_tool',
    'unified_exec',
    'apps',
    'plugins',
    'image_generation',
    'multi_agent',
    'multi_agent_v2',
  ].flatMap((option) => ['--disable', option]),
  '-c',
  'web_search="disabled"',
  '-c',
  'project_doc_max_bytes=0',
  '-c',
  'model_provider="openai"',
  '--output-schema',
  schema,
  '--model',
  model,
  '-',
]

export function requireConsent(args: string[]) {
  if (!args.includes('--confirm-included-use'))
    throw Error('送信する依頼と利用枠を確認して --confirm-included-use を指定してください。')
}
export async function invoke(prompt: string, schema: object, dir: string, images: Attachment[] = []) {
  requireConsent(process.argv)
  if (prompt.length > 60000) throw Error('依頼が長すぎます。')
  const cwd = await mkdtemp(join(tmpdir(), 'portolan-edition-'))
  const args = argsFor('schema.json', images)
  const version = await preflight(cwd)
  for (const { name, bytes } of images)
    await writeFile(join(cwd, name), bytes, { mode: 0o600, flag: 'wx' })
  const schemaText = JSON.stringify(schema, null, 2) + '\n'
  await writeFile(join(cwd, 'schema.json'), schemaText, { mode: 0o600, flag: 'wx' })
  await mkdir(dir, { mode: 0o700 })
  const keep = (file: string, text: string) =>
    writeFile(join(dir, file), text, { mode: 0o600, flag: 'wx' })
  await keep('prompt.txt', prompt)
  await keep('schema.json', schemaText)
  // Count starts, including errors. No automatic generation retry or model substitution.
  const startedAt = new Date().toISOString()
  await keep('started.txt', startedAt)
  console.log(version, model, '通常枠を確認。生成を1回開始しました。')
  const { reply, confirmed } = await new Promise<{ reply: string; confirmed: boolean }>(
    (resolve, reject) => {
      const proc = spawn('codex', args, { cwd, env: environment(), timeout: 600000 })
      let result = '',
        diagnostics = ''
      proc.stdout.setEncoding('utf8').on('data', (chunk) => {
        result += chunk
        if (result.length > 500000) proc.kill()
      })
      proc.stderr.setEncoding('utf8').on('data', (chunk) => {
        diagnostics = (diagnostics + chunk).slice(0, 300000)
      })
      proc.on('error', () => reject(Error('CLI の起動に失敗しました。')))
      proc.stdin.on('error', () => reject(Error('依頼を送信できませんでした。')))
      proc.on('close', (code) => {
        const match = diagnostics.match(/^model:\s*(\S+)/m)?.[1]
        if (match && match !== model) return reject(Error('応答モデルが一致しません。'))
        if (code !== 0 || !result.trim()) {
          const hint = diagnostics.match(
            /unknown feature|model is not supported|invalid schema|usage limit|not logged in|timed out|unexpected argument|invalid value|invalid_request_error|unauthorized|stream disconnected/i,
          )
          reject(Error('CLI が完了しませんでした。' + (hint?.[0] ?? '') + ' (exit ' + code + ')'))
        } else resolve({ reply: result.trim() + '\n', confirmed: match === model })
      })
      proc.stdin.end(prompt)
    },
  )
  const receipt = {
    model,
    cli: version,
    bannerMatchesModel: confirmed,
    startedAt,
    completedAt: new Date().toISOString(),
    promptSha256: sha(prompt),
    schemaSha256: sha(schemaText),
    outputSha256: sha(reply),
    ...(images.length
      ? { images: images.map(({ name, bytes }) => ({ name, sha256: sha(bytes) })) }
      : {}),
  }
  await keep('answer.json', reply)
  await keep('receipt.json', JSON.stringify(receipt, null, 2) + '\n')
  console.log('出力と実行記録を保存しました。', dir)
  return JSON.parse(reply) as unknown
}
export async function verifyReceipt(folder: string, prompt: string, schema: object) {
  const receipt = JSON.parse(await readFile(join(folder, 'receipt.json'), 'utf8'))
  const reply = await readFile(join(folder, 'answer.json'), 'utf8')
  if (
    receipt.model !== model ||
    receipt.promptSha256 !== sha(prompt) ||
    receipt.schemaSha256 !== sha(JSON.stringify(schema, null, 2) + '\n') ||
    receipt.outputSha256 !== sha(reply)
  )
    throw Error('依頼・出力形式・回答の記録が一致しません。')
  return JSON.parse(reply) as unknown
}
