import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { env } from '../config/env.js';

/** 256-bit URL-safe random token (refresh tokens). */
export const randomToken = (bytes = 32) => randomBytes(bytes).toString('base64url');

/** HMAC-SHA256 of a token/code. Only hashes are stored, so a database leak does not reveal usable tokens. */
export const hashToken = (value) => createHmac('sha256', env.TOKEN_HASH_SECRET).update(value).digest('hex');

export function safeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  return timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
}

// No 0/O/1/I/L to avoid confusion when typing the code from an email.
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

/** 8-character password reset code, e.g. "K7P29XQM" (~39 bits). Short-lived and attempt-limited. */
export function randomCode(length = 8) {
  let out = '';
  for (let i = 0; i < length; i++) out += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return out;
}

export const normalizeCode = (code) => String(code).toUpperCase().replace(/[^A-Z0-9]/g, '');
