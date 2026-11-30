import { rateLimit, ipKeyGenerator } from 'express-rate-limit';

const MIN = 60 * 1000;

const message = (code = 'RATE_LIMITED') => ({
  error: { code, message: 'Too many attempts. Please wait a few minutes and try again.' },
});

const emailKey = (req) => `${ipKeyGenerator(req.ip || '')}|${String(req.body?.email || '').trim().toLowerCase()}`;

const DEFAULTS = {
  login: { windowMs: 15 * MIN, limit: 10, keyGenerator: emailKey },
  register: { windowMs: 60 * MIN, limit: 20 },
  forgotPassword: { windowMs: 60 * MIN, limit: 5, keyGenerator: emailKey },
  resetPassword: { windowMs: 15 * MIN, limit: 10, keyGenerator: emailKey },
  refresh: { windowMs: 15 * MIN, limit: 120 },
  adminLogin: { windowMs: 15 * MIN, limit: 5, keyGenerator: emailKey },
};

/** One set of limiters per app instance (in-memory store). `overrides` lets tests tighten or loosen limits. */
export function createRateLimiters(overrides = {}) {
  const out = {};
  for (const [name, cfg] of Object.entries(DEFAULTS)) {
    out[name] = rateLimit({
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      message: message(),
      ...cfg,
      ...(overrides[name] || {}),
    });
  }
  return out;
}
