import { env } from './config/env'
import { buildApp } from './app'
import { prisma } from './lib/prisma'

async function start() {
  const app = await buildApp()

  const shutdown = async (signal: string) => {
    app.log.info(`Recebido ${signal}, encerrando servidor...`)
    await app.close()
    await prisma.$disconnect()
    process.exit(0)
  }

  process.on('SIGINT', () => void shutdown('SIGINT'))
  process.on('SIGTERM', () => void shutdown('SIGTERM'))

  try {
    await app.listen({
      host: '0.0.0.0',
      port: env.PORT,
    })
    console.log(`🚀 FIPE API Hub rodando em http://localhost:${env.PORT}`)
    console.log(`📚 Documentação disponível em http://localhost:${env.PORT}/docs`)
  } catch (error) {
    app.log.error(error)
    await prisma.$disconnect()
    process.exit(1)
  }
}

void start()
