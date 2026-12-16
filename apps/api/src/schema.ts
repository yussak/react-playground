import type { KanbanCard } from '@react-playground/shared'
import { sql } from 'drizzle-orm'
import { check, integer, pgTable, text, uuid } from 'drizzle-orm/pg-core'

export const playgroundHealth = pgTable('playground_health', {
  id: integer().primaryKey(),
})

export const kanbanCards = pgTable(
  'kanban_cards',
  {
    id: uuid().defaultRandom().primaryKey(),
    title: text().notNull(),
    description: text(),
    status: text().$type<KanbanCard['status']>().notNull(),
    position: integer().notNull(),
  },
  (card) => [
    check(
      'kanban_cards_status_check',
      sql`${card.status} in ('todo', 'in_progress', 'done')`,
    ),
    check('kanban_cards_position_check', sql`${card.position} >= 0`),
  ],
)
