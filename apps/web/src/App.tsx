import {
  healthResponseSchema,
  type HealthResponse,
} from '@react-playground/shared'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

const connectionLabels = {
  pending: { api: '確認中', database: '確認中' },
  ok: { api: '応答あり', database: '接続済み' },
  unavailable: { api: '応答あり', database: '接続エラー' },
  error: { api: '通信エラー', database: '未確認' },
}

export function App() {
  const [status, setStatus] = useState<
    HealthResponse['status'] | 'pending' | 'error'
  >('pending')

  useEffect(() => {
    const controller = new AbortController()

    async function checkHealth() {
      try {
        const response = await fetch('/api/health', {
          signal: controller.signal,
        })
        const health = healthResponseSchema.parse(await response.json())
        if (response.status !== (health.status === 'ok' ? 200 : 503)) {
          throw new Error('Unexpected health response status')
        }
        if (!controller.signal.aborted) setStatus(health.status)
      } catch {
        if (!controller.signal.aborted) setStatus('error')
      }
    }

    void checkHealth()
    return () => controller.abort()
  }, [])

  const { api, database } = connectionLabels[status]

  return (
    <div className="min-h-screen bg-slate-950 px-6 py-20 text-slate-100 sm:py-28">
      <main className="mx-auto max-w-xl">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          React Playground
        </h1>
        <section
          aria-labelledby="status-heading"
          className="mt-8 rounded-xl border border-slate-700 bg-slate-900 p-6"
        >
          <h2 id="status-heading" className="text-lg font-semibold">
            接続状況
          </h2>
          <div role="status" aria-atomic="true" className="mt-3">
            <dl className="divide-y divide-slate-700">
              <div className="flex flex-wrap justify-between gap-x-4 py-3">
                <dt className="text-slate-300">API</dt>
                <dd className="font-medium">{api}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-4 py-3">
                <dt className="text-slate-300">PostgreSQL</dt>
                <dd className="font-medium">{database}</dd>
              </div>
            </dl>
          </div>
        </section>
        <Link
          to="/kanban"
          className="mt-6 inline-block rounded-sm text-sky-300 underline underline-offset-4 hover:text-sky-200 focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          カンバン
        </Link>
      </main>
    </div>
  )
}
