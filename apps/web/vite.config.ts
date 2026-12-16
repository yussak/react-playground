import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

export default defineConfig(({ mode }) => {
  const root = fileURLToPath(new URL('../..', import.meta.url))
  const { API_PORT = '3001', WEB_PORT = '3000' } = loadEnv(mode, root, [
    'API_PORT',
    'WEB_PORT',
  ])

  return {
    plugins: [react(), tailwindcss()],
    envDir: root,
    cacheDir: mode === 'e2e' ? 'node_modules/.vite-e2e' : undefined,
    server: {
      host: '0.0.0.0',
      port: Number(WEB_PORT),
      strictPort: true,
      proxy: { '/api': `http://127.0.0.1:${API_PORT}` },
    },
    test: { environment: 'jsdom' },
  }
})
