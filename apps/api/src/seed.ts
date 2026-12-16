import type { KanbanCard } from '@react-playground/shared'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { getDatabaseUrl } from './env.js'
import { kanbanCards } from './schema.js'

const cards: KanbanCard[] = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    title: '通知の表示を考える',
    description: null,
    status: 'todo',
    position: 1,
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    title: '検索条件を考える',
    description: 'キーワードとステータスで絞り込む。',
    status: 'todo',
    position: 0,
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    title: 'UIの動作を確認する',
    description: '画面幅を変えて表示を確認する。',
    status: 'in_progress',
    position: 0,
  },
  {
    id: '00000000-0000-4000-8000-000000000004',
    title: '練習テーマを決める',
    description: null,
    status: 'done',
    position: 0,
  },
]

const pool = new Pool({ connectionString: getDatabaseUrl() })

try {
  const inserted = await drizzle(pool)
    .insert(kanbanCards)
    .values(cards)
    .onConflictDoNothing({ target: kanbanCards.id })
    .returning({ id: kanbanCards.id })
  console.log(`Inserted ${inserted.length} Kanban cards`)
} finally {
  await pool.end()
}
