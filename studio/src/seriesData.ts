import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Portfolio } from '../../registry/v5/contract'
import type { Brand } from '../../works/series/briefs'
export function getCase(key: Brand): Portfolio {
  return JSON.parse(readFileSync(join(process.cwd(), 'generated', 'series', key + '.json'), 'utf8'))
}
