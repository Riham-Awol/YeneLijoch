import { Router } from 'express';
import { checkDatabase } from '../../lib/prisma.js';
import { env } from '../../config/env.js';

const router = Router();

/** GET /api/v1/health — service and dependency status. Exposes no credentials or hostnames. */
router.get('/', async (_req, res) => {
  const database = await checkDatabase();
  const healthy = database.status === 'up';
  res.status(healthy ? 200 : 503).json({
    status: healthy ? 'ok' : 'degraded',
    service: 'little-ethiopia-api',
    version: env.APP_VERSION,
    environment: env.NODE_ENV,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    checks: { database },
  });
});

export default router;
