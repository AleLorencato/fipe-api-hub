import { Redis } from '@upstash/redis'
import { env } from '../config/env'

export const redis =
  env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN
    ? new Redis({
        url: env.UPSTASH_REDIS_REST_URL,
        token: env.UPSTASH_REDIS_REST_TOKEN,
      })
    : null

export async function checkRedisHealth(): Promise<{
  status: 'up' | 'down' | 'not_configured'
  latencyMs?: number
}> {
  if (!redis) {
    return { status: 'not_configured' }
  }

  const startedAt = Date.now()
  try {
    await redis.ping()
    return { status: 'up', latencyMs: Date.now() - startedAt }
  } catch {
    return { status: 'down', latencyMs: Date.now() - startedAt }
  }
}
