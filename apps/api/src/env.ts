import { existsSync } from 'node:fs'
import { loadEnvFile } from 'node:process'
import { z } from 'zod'

const envFile = new URL('../../../.env', import.meta.url)
if (existsSync(envFile)) {
  loadEnvFile(envFile)
}

const databaseUrlSchema = z.url({ protocol: /^postgres(ql)?$/ })
const databaseVariable =
  process.env.NODE_ENV === 'test' ? 'TEST_DATABASE_URL' : 'DATABASE_URL'

export function getDatabaseUrl() {
  const url = databaseUrlSchema.safeParse(process.env[databaseVariable])
  if (!url.success) {
    throw new Error(
      `${databaseVariable} に PostgreSQL の接続 URL を設定してください。`,
    )
  }
  return url.data
}

export const apiPort = z.coerce
  .number()
  .int()
  .min(1)
  .max(65535)
  .parse(process.env.API_PORT ?? 3001)
