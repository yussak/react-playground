import { createRoute, OpenAPIHono } from '@hono/zod-openapi'
import {
  healthOkSchema,
  healthUnavailableSchema,
  type KanbanCard,
} from '@react-playground/shared'

const healthRoute = createRoute({
  method: 'get',
  path: '/api/health',
  summary: 'Check the API and database',
  responses: {
    200: {
      description: 'The API can query the migrated PostgreSQL schema.',
      content: { 'application/json': { schema: healthOkSchema } },
    },
    503: {
      description: 'The database check failed.',
      content: { 'application/json': { schema: healthUnavailableSchema } },
    },
  },
})

export function createApp(
  checkDatabase: () => Promise<void>,
  listKanbanCards: () => Promise<KanbanCard[]>,
) {
  const app = new OpenAPIHono()

  app.openapi(healthRoute, async (c) => {
    c.header('Cache-Control', 'no-store')
    try {
      await checkDatabase()
    } catch {
      return c.json({ status: 'unavailable', database: 'unavailable' }, 503)
    }
    return c.json({ status: 'ok', database: 'connected' }, 200)
  })

  app.get('/api/kanban/cards', async (c) => {
    c.header('Cache-Control', 'no-store')
    return c.json(await listKanbanCards())
  })

  app.doc31('/api/openapi.json', {
    openapi: '3.1.0',
    info: { title: 'React Playground API', version: '0.1.0' },
  })

  return app
}
