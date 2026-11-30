import pino from 'pino';
import { env, isProd, isTest } from './env.js';

/* Never log secrets: tokens, cookies and passwords are redacted everywhere. */
export const logger = pino({
  level: isTest ? 'silent' : env.LOG_LEVEL,
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'res.headers["set-cookie"]',
      '*.password',
      '*.passwordConfirmation',
      '*.newPassword',
      '*.refreshToken',
      '*.token',
      '*.code',
    ],
    censor: '[REDACTED]',
  },
  transport: !isProd && !isTest ? { target: 'pino-pretty', options: { colorize: true, translateTime: 'SYS:HH:MM:ss' } } : undefined,
});
