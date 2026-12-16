import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { App } from './App'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('App', () => {
  it('shows the API and database connection status', async () => {
    const fetchHealth = vi
      .fn<typeof fetch>()
      .mockResolvedValue(Response.json({ status: 'ok', database: 'connected' }))
    vi.stubGlobal('fetch', fetchHealth)

    render(<App />, { wrapper: MemoryRouter })

    const status = within(screen.getByRole('status'))
    expect(await status.findByText('接続済み')).toBeInTheDocument()
    expect(status.getByText('応答あり')).toBeInTheDocument()
    const [url, options] = fetchHealth.mock.calls[0]
    expect(url).toBe('/api/health')
    expect(options?.signal).toBeInstanceOf(AbortSignal)
  })

  it('reports a database failure while the API is responding', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(
          Response.json(
            { status: 'unavailable', database: 'unavailable' },
            { status: 503 },
          ),
        ),
    )

    render(<App />, { wrapper: MemoryRouter })

    const status = within(screen.getByRole('status'))
    expect(await status.findByText('接続エラー')).toBeInTheDocument()
    expect(status.getByText('応答あり')).toBeInTheDocument()
  })
})
