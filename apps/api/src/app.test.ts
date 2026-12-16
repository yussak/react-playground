import { healthResponseSchema } from '@react-playground/shared'
import { describe, expect, it, vi } from 'vitest'
import { createApp } from './app.js'

describe('GET /api/health', () => {
  const listKanbanCards = () => Promise.resolve([])

  it('returns 200 when the database can be queried', async () => {
    const checkDatabase = vi
      .fn<() => Promise<void>>()
      .mockResolvedValue(undefined)
    const response = await createApp(checkDatabase, listKanbanCards).request(
      '/api/health',
    )

    expect(response.status).toBe(200)
    expect(healthResponseSchema.parse(await response.json())).toEqual({
      status: 'ok',
      database: 'connected',
    })
    expect(checkDatabase).toHaveBeenCalledOnce()
  })

  it('returns 503 when the database check fails', async () => {
    const checkDatabase = vi
      .fn<() => Promise<void>>()
      .mockRejectedValue(new Error('db offline'))
    const response = await createApp(checkDatabase, listKanbanCards).request(
      '/api/health',
    )

    expect(response.status).toBe(503)
    expect(healthResponseSchema.parse(await response.json())).toEqual({
      status: 'unavailable',
      database: 'unavailable',
    })
  })
})
