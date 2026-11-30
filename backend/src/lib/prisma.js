import { PrismaClient } from '@prisma/client';
import { isProd } from '../config/env.js';

/* One PrismaClient per process (re-used across hot reloads in development). */
const globalRef = globalThis;
export const prisma =
  globalRef.__littleEthiopiaPrisma ?? new PrismaClient({ log: isProd ? ['error'] : ['warn', 'error'] });
if (!isProd) globalRef.__littleEthiopiaPrisma = prisma;

/** Runs a trivial query and reports latency. Never throws. */
export async function checkDatabase() {
  const started = performance.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    return { status: 'up', latencyMs: Math.round(performance.now() - started) };
  } catch {
    return { status: 'down', latencyMs: Math.round(performance.now() - started) };
  }
}
