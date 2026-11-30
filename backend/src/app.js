import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { randomUUID } from 'node:crypto';
import { pinoHttp } from 'pino-http';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { createV1Router } from './routes/v1.js';
import { createRateLimiters } from './middleware/rateLimit.js';
import { uploadRoot } from './modules/media/storage.js';
import { requestContext } from './lib/requestContext.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

/** @param {{ rateLimits?: object }} [options] rate limit overrides (used by tests) */
export function createApp(options = {}) {
  const app = express();
  app.disable('x-powered-by');
  if (env.TRUST_PROXY) app.set('trust proxy', 1); // Render / reverse proxy

  app.use(
    pinoHttp({
      logger,
      genReqId: (req, res) => {
        const id = req.headers['x-request-id']?.toString().slice(0, 64) || randomUUID();
        res.setHeader('X-Request-Id', id);
        return id;
      },
      customLogLevel: (_req, res, err) => (err || res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info'),
    }),
  );
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(
    cors({
      origin(origin, cb) {
        // Mobile apps and server-to-server calls send no Origin header.
        if (!origin || env.CORS_ORIGINS.includes(origin)) return cb(null, true);
        return cb(null, false);
      },
      credentials: true,
    }),
  );
  app.use(requestContext);
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());

  // Local media (development). In production media is served by Cloudinary.
  if (env.MEDIA_DRIVER === 'local') {
    app.use('/media', express.static(uploadRoot(), { immutable: true, maxAge: '30d', fallthrough: false, index: false, dotfiles: 'deny' }));
  }

  app.get('/', (_req, res) => res.json({ service: 'little-ethiopia-api', docs: '/api/v1/health' }));
  app.use('/api/v1', createV1Router({ limiters: createRateLimiters(options.rateLimits) }));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
