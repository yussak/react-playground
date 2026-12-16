import { serve } from '@hono/node-server'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { createApp } from './app.js'
import { apiPort, getDatabaseUrl } from './env.js'
import { kanbanCards, playgroundHealth } from './schema.js'

const pool = new Pool({
  connectionString: getDatabaseUrl(),
  connectionTimeoutMillis: 2_000,
  statement_timeout: 2_000,
})
pool.on('error', (error) =>
  console.error('PostgreSQL pool error:', error.message),
)

const db = drizzle(pool)
const app = createApp(
  async () => {
    await db.select({ id: playgroundHealth.id }).from(playgroundHealth).limit(1)
  },
  () =>
    db
      .select()
      .from(kanbanCards)
      .orderBy(kanbanCards.position, kanbanCards.id)
      .execute(),
)

serve(
  { fetch: app.fetch, hostname: '127.0.0.1', port: apiPort },
  ({ port }) => {
    console.log(`API listening on http://127.0.0.1:${port}`)
  },
)
