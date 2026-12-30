import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { join, extname } from 'node:path'
import { home } from '../../studio/paths'
import { mime, fileKey } from './browser'

const port = Number(process.env.PORTOLAN_PREVIEW_PORT ?? 4184)
const server = createServer(async (req, res) => {
  const send = (status: number, body: Buffer | string = '') => {
    res.writeHead(status)
    res.end(req.method === 'HEAD' ? undefined : body)
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(405)
  try {
    const path = new URL(req.url ?? '/', 'http://localhost').pathname
    if (path === '/' || path === home.slice(0, -1)) {
      res.setHeader('location', home)
      return send(302)
    }
    if (path.startsWith(home) && !path.endsWith('/') && !extname(path)) {
      res.setHeader('location', path + '/')
      return send(302)
    }
    const key = fileKey(path)
    if (!key || !mime[extname(key)] || !/^([!$\w-]+\/)*[!$\w.-]+$/.test(key)) return send(404)
    const body = await readFile(join('release', key))
    res.setHeader('cache-control', 'no-store')
    res.setHeader('content-type', mime[extname(key)])
    res.setHeader('x-content-type-options', 'nosniff')
    return send(200, body)
  } catch {
    res.setHeader('content-type', mime['.html'])
    return send(404, await readFile('release/404.html').catch(() => 'Not Found'))
  }
})
server.listen(port, 'localhost', () => console.log('Local preview http://localhost:' + port + home))
