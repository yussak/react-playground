import { integer, pgTable } from 'drizzle-orm/pg-core'

export const playgroundHealth = pgTable('playground_health', {
  id: integer().primaryKey(),
})
