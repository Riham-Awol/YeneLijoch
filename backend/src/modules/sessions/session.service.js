import { prisma } from '../../lib/prisma.js';
import { hashToken, randomToken } from '../../lib/crypto.js';
import { env } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;

const ttlMs = (subjectType) => (subjectType === 'ADMIN' ? env.ADMIN_SESSION_TTL_HOURS * HOUR : env.REFRESH_TOKEN_TTL_DAYS * DAY);

const clientInfo = (req) => ({
  userAgent: req.get('user-agent')?.slice(0, 255) || null,
  ipAddress: req.ip?.slice(0, 45) || null,
});

/** Creates a session and returns { session, refreshToken }. The raw refresh token is never stored. */
export async function createSession(req, { subjectType, parentId = null, adminUserId = null }) {
  const refreshToken = randomToken();
  const session = await prisma.session.create({
    data: {
      subjectType,
      parentId,
      adminUserId,
      refreshTokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + ttlMs(subjectType)),
      ...clientInfo(req),
    },
  });
  return { session, refreshToken };
}

/**
 * Rotates a refresh token. Every refresh issues a new token and invalidates the old one.
 * Presenting an already-rotated token again means it was copied (stolen): the whole session is revoked.
 */
export async function rotateRefreshToken(req, refreshToken, subjectType) {
  const presented = hashToken(String(refreshToken));
  const invalid = () => new ApiError(401, 'INVALID_REFRESH_TOKEN', 'Your session has ended. Please sign in again.');

  const session = await prisma.session.findUnique({ where: { refreshTokenHash: presented } });
  if (!session) {
    const reused = await prisma.session.findUnique({ where: { previousRefreshTokenHash: presented } });
    if (reused && !reused.revokedAt) {
      await revokeSession(reused.id, 'refresh_token_reuse');
      req.log?.warn({ sessionId: reused.id }, 'Refresh token reuse detected; session revoked');
    }
    throw invalid();
  }
  if (session.subjectType !== subjectType || session.revokedAt || session.expiresAt <= new Date()) throw invalid();

  const next = randomToken();
  // Conditional update: if two requests race with the same token, only one wins.
  const { count } = await prisma.session.updateMany({
    where: { id: session.id, refreshTokenHash: presented, revokedAt: null },
    data: {
      previousRefreshTokenHash: presented,
      refreshTokenHash: hashToken(next),
      lastUsedAt: new Date(),
      ...clientInfo(req),
    },
  });
  if (count !== 1) throw invalid();
  return { session, refreshToken: next };
}

export const revokeSession = (id, reason = 'logout') =>
  prisma.session.updateMany({ where: { id, revokedAt: null }, data: { revokedAt: new Date(), revokedReason: reason } });

export const revokeAllForParent = (parentId, reason) =>
  prisma.session.updateMany({ where: { parentId, revokedAt: null }, data: { revokedAt: new Date(), revokedReason: reason } });

export const revokeAllForAdmin = (adminUserId, reason) =>
  prisma.session.updateMany({ where: { adminUserId, revokedAt: null }, data: { revokedAt: new Date(), revokedReason: reason } });

/** Loads a session usable for authenticated requests, or null. */
export async function findActiveSession(id) {
  const session = await prisma.session.findUnique({ where: { id } });
  if (!session || session.revokedAt || session.expiresAt <= new Date()) return null;
  return session;
}

export const touchSession = (id) =>
  prisma.session.update({ where: { id }, data: { lastUsedAt: new Date() } }).catch(() => {});
