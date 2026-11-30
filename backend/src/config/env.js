import { config as loadDotenv } from 'dotenv';
import { z } from 'zod';

loadDotenv({ quiet: true });

const bool = (def) =>
  z
    .enum(['true', 'false', '1', '0'])
    .default(def)
    .transform((v) => v === 'true' || v === '1');

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  APP_VERSION: z.string().default('0.3.0'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  DATABASE_URL: z
    .string({ error: 'DATABASE_URL is required' })
    .regex(/^mysql:\/\//, 'DATABASE_URL must be a mysql:// connection string'),
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:5173')
    .transform((v) => v.split(',').map((s) => s.trim()).filter(Boolean)),
  TRUST_PROXY: bool('false'),

  // ── Authentication (Phase 2) ──
  JWT_ACCESS_SECRET: z.string({ error: 'JWT_ACCESS_SECRET is required' }).min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
  JWT_ADMIN_ACCESS_SECRET: z.string({ error: 'JWT_ADMIN_ACCESS_SECRET is required' }).min(32, 'JWT_ADMIN_ACCESS_SECRET must be at least 32 characters'),
  TOKEN_HASH_SECRET: z.string({ error: 'TOKEN_HASH_SECRET is required' }).min(32, 'TOKEN_HASH_SECRET must be at least 32 characters'),
  ACCESS_TOKEN_TTL_SECONDS: z.coerce.number().int().min(60).max(3600).default(900),
  ADMIN_ACCESS_TOKEN_TTL_SECONDS: z.coerce.number().int().min(60).max(3600).default(900),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(30),
  ADMIN_SESSION_TTL_HOURS: z.coerce.number().int().min(1).max(72).default(12),
  PASSWORD_RESET_TTL_MINUTES: z.coerce.number().int().min(5).max(120).default(30),
  PRIVACY_CONSENT_VERSION: z.string().min(1).max(20).default('1.0'),
  MAX_CHILD_PROFILES: z.coerce.number().int().min(1).max(20).default(8),

  ADMIN_COOKIE_SECURE: z.enum(['true', 'false', '1', '0']).optional().transform((v) => (v === undefined ? undefined : v === 'true' || v === '1')),
  ADMIN_COOKIE_SAMESITE: z.enum(['strict', 'lax', 'none']).default('strict'),

  // ── Email (password reset) ──
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().default(587),
  SMTP_SECURE: bool('false'),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  MAIL_FROM: z.string().default('Little Ethiopia <no-reply@littleethiopia.app>'),
}).superRefine((v, ctx) => {
  if (v.JWT_ACCESS_SECRET === v.JWT_ADMIN_ACCESS_SECRET) {
    ctx.addIssue({ code: 'custom', path: ['JWT_ADMIN_ACCESS_SECRET'], message: 'must be different from JWT_ACCESS_SECRET' });
  }
  if (v.NODE_ENV === 'production' && !v.SMTP_HOST) {
    ctx.addIssue({ code: 'custom', path: ['SMTP_HOST'], message: 'is required in production so password reset emails can be sent' });
  }
  if (v.ADMIN_COOKIE_SAMESITE === 'none' && v.ADMIN_COOKIE_SECURE === false) {
    ctx.addIssue({ code: 'custom', path: ['ADMIN_COOKIE_SECURE'], message: 'must be true when ADMIN_COOKIE_SAMESITE=none' });
  }
});

export function loadEnv(source = process.env) {
  const parsed = schema.safeParse(source);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Invalid environment configuration:\n${issues}`);
  }
  return Object.freeze(parsed.data);
}

export const env = loadEnv();
export const isProd = env.NODE_ENV === 'production';
export const isTest = env.NODE_ENV === 'test';
