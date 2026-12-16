import type { KanbanCard } from '@react-playground/shared'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

const columns = [
  { status: 'todo', label: '未着手' },
  { status: 'in_progress', label: '進行中' },
  { status: 'done', label: '完了' },
] as const

type CardLoad =
  | { status: 'loading' }
  | { status: 'ready'; cards: KanbanCard[] }
  | { status: 'error' }

export function Kanban() {
  const [cardLoad, setCardLoad] = useState<CardLoad>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()

    async function loadCards() {
      try {
        const response = await fetch('/api/kanban/cards', {
          signal: controller.signal,
        })
        if (!response.ok) throw new Error('Failed to load Kanban cards')
        const cards: unknown = await response.json()
        if (!Array.isArray(cards)) throw new Error('Unexpected Kanban response')

        if (!controller.signal.aborted) {
          setCardLoad({ status: 'ready', cards: cards as KanbanCard[] })
        }
      } catch {
        if (!controller.signal.aborted) setCardLoad({ status: 'error' })
      }
    }

    void loadCards()
    return () => controller.abort()
  }, [])

  const cards = cardLoad.status === 'ready' ? cardLoad.cards : []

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
        {cardLoad.status === 'loading' && (
          <p role="status" className="mb-4 text-sm text-slate-300">
            カードを読み込み中
          </p>
        )}
        {cardLoad.status === 'error' && (
          <p role="alert" className="mb-4 text-sm text-rose-300">
            カードを取得できませんでした。ページを再読み込みしてください。
          </p>
        )}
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
                {cardLoad.status === 'ready' && columnCards.length === 0 && (
                  <p className="text-sm text-slate-300">カードはありません</p>
                )}
              </section>
            )
          })}
        </div>
      </div>
    </main>
  )
}
