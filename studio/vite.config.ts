import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
export default defineConfig({
  root: resolve('studio'),
  base: './',
  publicDir: false,
  appType: 'mpa',
  plugins: [react()],
  build: { outDir: resolve('release'), emptyOutDir: true, assetsInlineLimit: 0, sourcemap: false },
  preview: { host: 'localhost', port: 4184, strictPort: true },
})
