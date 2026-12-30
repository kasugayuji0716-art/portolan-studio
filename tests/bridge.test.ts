import { afterEach, expect, it, vi } from 'vitest'
import { request as http, type Server } from 'node:http'
import { once } from 'node:events'
import { setTimeout as wait } from 'node:timers/promises'
import { createDirectorServer, codexArgs } from '../server/astra'
import { model, type RequestData } from '../src/director/contracts'
import { lib, record, request, makeStock, result } from './helpers'
type Run = NonNullable<Parameters<typeof createDirectorServer>[2]>
const open: Server[] = []
const response: Run = async (_prompt, input) =>
  JSON.stringify({ ticket: input.ticket, directive: record('cape') })
afterEach(async () => {
  for (const s of open.splice(0)) {
    s.closeAllConnections()
    await new Promise<void>((resolve) => s.close(() => resolve()))
  }
})
async function start(run: Run = response, timeout = 4000, mode: 'codex' | 'file' = 'file') {
  const server = createDirectorServer(lib, mode, run, timeout)
  open.push(server)
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const addr = server.address()
  if (!addr || typeof addr === 'string') throw Error()
  const port = addr.port
  return (
    payload: RequestData | string = request(),
    headers: Record<string, string> = {},
    method = 'POST',
    path = '/api/director/plan',
  ) =>
    new Promise<{ status: number; data: Record<string, unknown> }>((ok, fail) => {
      const req = http(
        {
          hostname: '127.0.0.1',
          port,
          path,
          method,
          headers: {
            host: 'localhost:5176',
            origin: 'http://localhost:5176',
            'content-type': 'application/json',
            'x-portolan-consent': mode,
            ...headers,
          },
        },
        (res) => {
          let raw = ''
          res.on('data', (chunk) => (raw += chunk))
          res.on('end', () => ok({ status: res.statusCode!, data: JSON.parse(raw) }))
        },
      )
      req.on('error', fail)
      req.end(
        method === 'GET' ? undefined : typeof payload === 'string' ? payload : JSON.stringify(payload),
      )
    })
}
it('pins one exact model with isolated, opt-in CLI arguments', () => {
  expect(codexArgs[codexArgs.indexOf('--model') + 1]).toBe('gpt-6.3-astra')
  expect(codexArgs).toEqual(
    expect.arrayContaining([
      '--ephemeral',
      '--ignore-user-config',
      'read-only',
      '--disable',
      'shell_tool',
      'apps',
    ]),
  )
  expect(codexArgs.at(-1)).toBe('-')
})
it('reports connection details and validates a file response', async () => {
  const run = vi.fn(response)
  const send = await start(run)
  const status = await send('', {}, 'GET', '/api/director/status')
  expect(status.data).toEqual({ mode: 'file', model })
  const payload = request()
  const ok = await send(payload)
  expect(ok.status).toEqual(200)
  expect(ok.data.ticket).toEqual(payload.ticket)
  expect(run).toHaveBeenCalledOnce()
  expect(run.mock.calls[0][0]).toContain(payload.brief)
})
it('checks method, origin, body limits, known fields and receipt before calling a runner', async () => {
  const run = vi.fn(response)
  const send = await start(run)
  const bad = await makeStock(result('family').created[0])
  bad.proof = '0'.repeat(64)
  const checks = [
    [await send('', {}, 'GET'), 405],
    [await send('', {}, 'GET', '/elsewhere'), 404],
    [await send('', { origin: 'https://test.invalid' }), 403],
    [await send('', { host: 'test.invalid' }), 403],
    [await send('', { 'content-type': 'text/plain' }), 415],
    [await send('not-json'), 400],
    [await send('a'.repeat(512001)), 413],
    [await send({ ...request(), stock: [bad] }), 400],
    [await send({ ...request(), ticket: 'invalid' }), 400],
    [await send('', { 'x-portolan-consent': 'codex' }), 403],
  ] as const
  for (const [r, code] of checks) expect(r.status).toBe(code)
  expect(run).not.toHaveBeenCalled()
})
it('requires separate consent for a simulated Codex invocation and never substitutes a model', async () => {
  const run = vi.fn(response)
  const send = await start(run, 5000, 'codex')
  expect((await send(request(), { 'x-portolan-consent': 'file' })).status).toBe(403)
  expect(run).not.toHaveBeenCalled()
  expect((await send()).status).toBe(200)
  const rejected = await start(async (...args) => (await response(...args)).replace(model, 'unknown'))
  expect((await rejected()).status).toBe(502)
})
it('rejects a stale ticket and non-JSON response', async () => {
  const wrong = await start(async () =>
    JSON.stringify({ ticket: crypto.randomUUID(), directive: record('coffee') }),
  )
  expect((await wrong()).status).toBe(502)
  const invalid = await start(async () => '<html>')
  expect((await invalid()).status).toBe(502)
})
it('limits concurrent work, releases after timeout and accepts retry', async () => {
  let notify: () => void
  const entered = new Promise<void>((resolve) => (notify = resolve))
  let first = true
  const send = await start(async (prompt, input, signal) => {
    if (first) {
      first = false
      notify()
      await wait(3000, undefined, { signal })
    }
    return response(prompt, input, signal)
  }, 150)
  const firstJob = send()
  await entered
  expect((await send()).status).toBe(429)
  expect((await firstJob).status).toBe(504)
  expect((await send()).status).toBe(200)
})
