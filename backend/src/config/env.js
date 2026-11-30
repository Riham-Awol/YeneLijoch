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

  // ── Media storage (Phase 4) ──
  MEDIA_DRIVER: z.enum(['local', 'cloudinary']).default('local'),
  UPLOAD_DIR: z.string().default('uploads'),
  /** Public base URL of this API (used for local media URLs), e.g. http://10.0.2.2:4000 for the Android emulator. */
  PUBLIC_BASE_URL: z.string().url().default('http://localhost:4000'),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  CLOUDINARY_FOLDER: z.string().default('little-ethiopia'),
  MAX_IMAGE_MB: z.coerce.number().min(1).max(50).default(15),
  MAX_AUDIO_MB: z.coerce.number().min(1).max(100).default(30),
}).superRefine((v, ctx) => {
  if (v.JWT_ACCESS_SECRET === v.JWT_ADMIN_ACCESS_SECRET) {
    ctx.addIssue({ code: 'custom', path: ['JWT_ADMIN_ACCESS_SECRET'], message: 'must be different from JWT_ACCESS_SECRET' });
  }
  if (v.NODE_ENV === 'production' && !v.SMTP_HOST) {
    ctx.addIssue({ code: 'custom', path: ['SMTP_HOST'], message: 'is required in production so password reset emails can be sent' });
  }
  if (v.MEDIA_DRIVER === 'cloudinary' && !(v.CLOUDINARY_CLOUD_NAME && v.CLOUDINARY_API_KEY && v.CLOUDINARY_API_SECRET)) {
    ctx.addIssue({ code: 'custom', path: ['CLOUDINARY_CLOUD_NAME'], message: 'CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET are required when MEDIA_DRIVER=cloudinary' });
  }
  if (v.NODE_ENV === 'production' && v.MEDIA_DRIVER === 'local') {
    ctx.addIssue({ code: 'custom', path: ['MEDIA_DRIVER'], message: 'must be cloudinary in production (Render disks are temporary)' });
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
