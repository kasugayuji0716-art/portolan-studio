// Only server components may read the validated, build-time input. No filesystem API enters the page.
import 'server-only'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { SiteData } from '../../../registry/v3/context'
import type { Proposal } from '../../../registry/v3.1/choices'
export const { site, proposal } = JSON.parse(
  readFileSync(join(process.cwd(), 'generated/inputs.json'), 'utf8'),
) as { site: SiteData; proposal: Proposal }
