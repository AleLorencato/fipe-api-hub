import { FastifyInstance } from 'fastify'
import { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { checkDatabaseHealth } from '../lib/prisma'
import { checkRedisHealth } from '../lib/redis'

const healthResponseSchema = z.object({
  status: z.enum(['ok', 'degraded']),
  uptimeSeconds: z.number(),
  timestamp: z.string(),
  services: z.object({
    database: z.object({
      status: z.enum(['up', 'down']),
      latencyMs: z.number(),
    }),
    redis: z.object({
      status: z.enum(['up', 'down', 'not_configured']),
      latencyMs: z.number().optional(),
    }),
  }),
})

export async function healthRoutes(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().get(
    '/health',
    {
      schema: {
        tags: ['System'],
        summary: 'Verifica a saúde da API, PostgreSQL e Upstash Redis',
        response: {
          200: healthResponseSchema,
          503: healthResponseSchema,
        },
      },
    },
    async (_request, reply) => {
      const [database, redis] = await Promise.all([
        checkDatabaseHealth(),
        checkRedisHealth(),
      ])

      const isHealthy = database.status === 'up' && redis.status !== 'down'

      return reply.status(isHealthy ? 200 : 503).send({
        status: isHealthy ? 'ok' : 'degraded',
        uptimeSeconds: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
        services: {
          database,
          redis,
        },
      })
    }
  )
}
