import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command }) => ({
  base: './',
  plugins: [react()],
  server: {
    proxy:
      command === 'serve'
        ? { '/api/plan': { target: 'http://127.0.0.1:4319', changeOrigin: false } }
        : undefined,
  },
  preview: { proxy: {} },
  build: { assetsInlineLimit: 0 },
}))
