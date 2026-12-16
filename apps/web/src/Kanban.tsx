import { Link } from 'react-router'

const columns = [
  { status: 'todo', label: '未着手' },
  { status: 'in_progress', label: '進行中' },
  { status: 'done', label: '完了' },
] as const

type Card = {
  id: string
  title: string
  description: string | null
  status: (typeof columns)[number]['status']
  position: number
}

const cards: Card[] = [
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

export function Kanban() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <Link
            to="/"
            className="rounded-sm text-sm text-sky-300 underline underline-offset-4 hover:text-sky-200 focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            React Playground
          </Link>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight">
            カンバン
          </h1>
        </header>
        <div className="grid gap-4 md:grid-cols-3">
          {columns.map(({ status, label }) => {
            const columnCards = cards
              .filter((card) => card.status === status)
              .sort((left, right) => left.position - right.position)
            const headingId = `kanban-column-${status}`

            return (
              <section
                key={status}
                aria-labelledby={headingId}
                className="rounded-xl border border-slate-700 bg-slate-900 p-4"
              >
                <h2 id={headingId} className="font-semibold">
                  {label}
                </h2>
                <ol className="mt-4 space-y-3">
                  {columnCards.map((card) => (
                    <li
                      key={card.id}
                      className="rounded-lg border border-slate-700 bg-slate-950 p-3"
                    >
                      <h3 className="font-medium">{card.title}</h3>
                      {card.description && (
                        <p className="mt-1 text-sm text-slate-300">
                          {card.description}
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              </section>
            )
          })}
        </div>
      </div>
    </main>
  )
}
