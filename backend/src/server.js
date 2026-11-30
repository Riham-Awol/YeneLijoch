import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { prisma, checkDatabase } from './lib/prisma.js';
import { createApp } from './app.js';

const app = createApp();

const db = await checkDatabase();
if (db.status === 'up') logger.info(`Connected to MySQL (${db.latencyMs} ms)`);
else logger.warn('MySQL is not reachable yet. /api/v1/health will report "degraded" until it is.');

const server = app.listen(env.PORT, () => {
  logger.info(`Little Ethiopia API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
});

const shutdown = async (signal) => {
  logger.info(`${signal} received, shutting down`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
