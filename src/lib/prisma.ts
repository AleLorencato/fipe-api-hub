import { PrismaClient } from '@prisma/client'
import { env } from '../config/env'

export const prisma = new PrismaClient({
  log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
})

export async function checkDatabaseHealth(): Promise<{ status: 'up' | 'down'; latencyMs: number }> {
  const startedAt = Date.now()
  try {
    await prisma.$queryRaw`SELECT 1`
    return { status: 'up', latencyMs: Date.now() - startedAt }
  } catch {
    return { status: 'down', latencyMs: Date.now() - startedAt }
  }
}
