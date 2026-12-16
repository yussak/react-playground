import { z } from 'zod'

export const healthOkSchema = z.object({
  status: z.literal('ok'),
  database: z.literal('connected'),
})

export const healthUnavailableSchema = z.object({
  status: z.literal('unavailable'),
  database: z.literal('unavailable'),
})

export const healthResponseSchema = z.discriminatedUnion('status', [
  healthOkSchema,
  healthUnavailableSchema,
])

export type HealthResponse = z.infer<typeof healthResponseSchema>
