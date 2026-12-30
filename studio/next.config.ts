import type { NextConfig } from 'next'
import { resolve } from 'node:path'
import { basePath } from './paths'

const workspace = process.env.PORTOLAN_WORKSPACE ?? resolve(process.cwd(), '..')
const config: NextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  devIndicators: false,
  turbopack: { root: workspace },
  outputFileTracingRoot: workspace,
  poweredByHeader: false,
  experimental: { globalNotFound: true },
}
export default config
