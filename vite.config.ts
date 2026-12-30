import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command }) => ({
  base: './',
  plugins: [
    react(),
    {
      name: 'serve-verbatim-catalog',
      configureServer(server) {
        // Vite normally converts CSS to a JS module, which changes its digest.
        server.middlewares.use((req, res, next) => {
          if (req.url !== '/registry/v1/surface.css' && req.url !== '/registry/v1/library.json')
            return next()
          res.setHeader('Content-Type', req.url.endsWith('.css') ? 'text/css' : 'application/json')
          res.end(readFileSync('.' + req.url))
        })
      },
    },
  ],
  server: {
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.artifacts/**'] },
    proxy:
      command === 'serve'
        ? { '/api/director': { target: 'http://127.0.0.1:4319', changeOrigin: false } }
        : undefined,
  },
  preview: { proxy: {} },
  build: { assetsInlineLimit: 0 },
}))
