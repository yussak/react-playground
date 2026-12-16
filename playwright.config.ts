import { defineConfig } from '@playwright/test'

const webPort = 3100
const apiPort = 3101
const baseURL = `http://127.0.0.1:${webPort}`
const apiEnv = { API_PORT: String(apiPort), NODE_ENV: 'test' }

export default defineConfig({
  testDir: './e2e',
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL, browserName: 'chromium', trace: 'retain-on-failure' },
  webServer: [
    {
      name: 'api',
      command: 'npm run db:migrate:test && npm run db:seed && npm run dev:api',
      url: `http://127.0.0.1:${apiPort}/api/health`,
      env: apiEnv,
      timeout: 60_000,
    },
    {
      name: 'web',
      command: `npm run dev --workspace @react-playground/web -- --mode e2e --host 127.0.0.1 --port ${webPort}`,
      url: baseURL,
      env: { API_PORT: String(apiPort) },
    },
  ],
})
