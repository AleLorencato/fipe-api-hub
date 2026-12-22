import Fastify from 'fastify'
import cors from '@fastify/cors'
import helmet from '@fastify/helmet'
import swagger from '@fastify/swagger'
import scalarApiReference from '@scalar/fastify-api-reference'
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
} from 'fastify-type-provider-zod'
import { env } from './config/env'
import { healthRoutes } from './routes/health'

export async function buildApp() {
  const app = Fastify({
    logger:
      env.NODE_ENV === 'development'
        ? { level: 'info' }
        : { level: 'warn' },
  })

  app.setValidatorCompiler(validatorCompiler)
  app.setSerializerCompiler(serializerCompiler)

  await app.register(helmet, {
    contentSecurityPolicy: false,
  })

  await app.register(cors, {
    origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(',').map((o) => o.trim()),
  })

  await app.register(swagger, {
    openapi: {
      info: {
        title: 'FIPE API Hub',
        description: 'API pública de alta performance para consulta da Tabela FIPE e serviços automotivos.',
        version: '1.0.0',
      },
      tags: [
        { name: 'System', description: 'Monitoramento e status da API' },
        { name: 'FIPE', description: 'Marcas, modelos, preços e histórico da Tabela FIPE' },
      ],
    },
    transform: jsonSchemaTransform,
  })

  await app.register(scalarApiReference, {
    routePrefix: '/docs',
    configuration: {
      theme: 'purple',
    },
  })

  await app.register(healthRoutes)

  return app
}
