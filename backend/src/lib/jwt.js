import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const ISSUER = 'little-ethiopia-api';
export const AUDIENCE = { parent: 'little-ethiopia-mobile', admin: 'little-ethiopia-admin' };

/* Parents and staff use different secrets AND audiences, so a parent token can never be used on admin routes. */
const secretFor = (kind) => (kind === 'admin' ? env.JWT_ADMIN_ACCESS_SECRET : env.JWT_ACCESS_SECRET);
const ttlFor = (kind) => (kind === 'admin' ? env.ADMIN_ACCESS_TOKEN_TTL_SECONDS : env.ACCESS_TOKEN_TTL_SECONDS);

export function signAccessToken(kind, { subject, sessionId, role }) {
  const expiresIn = ttlFor(kind);
  const token = jwt.sign({ sid: sessionId, typ: kind, ...(role ? { role } : {}) }, secretFor(kind), {
    algorithm: 'HS256',
    subject,
    issuer: ISSUER,
    audience: AUDIENCE[kind],
    expiresIn,
  });
  return { accessToken: token, accessTokenExpiresIn: expiresIn };
}

/** Returns the payload, or throws { expired: boolean }. */
export function verifyAccessToken(kind, token) {
  try {
    const payload = jwt.verify(token, secretFor(kind), { algorithms: ['HS256'], issuer: ISSUER, audience: AUDIENCE[kind] });
    if (payload.typ !== kind || !payload.sid || !payload.sub) throw new Error('wrong token type');
    return payload;
  } catch (e) {
    const err = new Error('invalid token');
    err.expired = e?.name === 'TokenExpiredError';
    throw err;
  }
}
