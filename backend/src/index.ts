import "dotenv/config";
import "dotenv/config";
import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import cookie from '@fastify/cookie';
import { config } from './config.js';
import { prisma } from './db.js';
import { authRoutes } from './routes/auth.routes.js';
import { roundRoutes } from './routes/round.routes.js';

const fastify = Fastify({ logger: true });

async function main() {
  await fastify.register(cors, {
    origin: true,
    credentials: true,
  });

  await fastify.register(cookie);
  await fastify.register(authRoutes);
  await fastify.register(roundRoutes);

  fastify.get('/api/health', async () => ({ status: 'ok' }));

  const shutdown = async () => {
    await fastify.close();
    await prisma.$disconnect();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  try {
    await fastify.listen({ port: config.PORT, host: '0.0.0.0' });
    console.log(`Server running on port ${config.PORT}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

main();
