import { prisma } from '../../lib/prisma.js';
import { env } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';
import { hashPassword, verifyPassword, verifyAgainstDummy } from '../../lib/password.js';
import { hashToken, normalizeCode, randomCode, safeEqualHex } from '../../lib/crypto.js';
import { signAccessToken } from '../../lib/jwt.js';
import { sendMail } from '../../lib/mailer.js';
import { createSession, rotateRefreshToken, revokeAllForParent, revokeSession } from '../sessions/session.service.js';

export const publicParent = (p) => ({
  id: p.id,
  fullName: p.fullName,
  email: p.email,
  preferredLanguage: p.preferredLanguage,
  consentVersion: p.consentVersion,
  consentAcceptedAt: p.consentAcceptedAt,
  createdAt: p.createdAt,
});

function tokenResponse(session, refreshToken) {
  return {
    ...signAccessToken('parent', { subject: session.parentId, sessionId: session.id }),
    refreshToken,
    refreshTokenExpiresAt: session.expiresAt,
    tokenType: 'Bearer',
  };
}

export async function register(req, input) {
  if (input.consentVersion !== env.PRIVACY_CONSENT_VERSION) {
    throw new ApiError(422, 'CONSENT_OUTDATED', 'The privacy notice has been updated. Please review it again.', [
      { field: 'consentVersion', message: `Current version is ${env.PRIVACY_CONSENT_VERSION}` },
    ]);
  }
  const exists = await prisma.parent.findUnique({ where: { email: input.email }, select: { id: true } });
  if (exists) throw new ApiError(409, 'EMAIL_TAKEN', 'An account with this email already exists', [{ field: 'email', message: 'Email is already registered' }]);

  const parent = await prisma.parent.create({
    data: {
      fullName: input.fullName,
      email: input.email,
      passwordHash: await hashPassword(input.password),
      preferredLanguage: input.preferredLanguage,
      consentVersion: input.consentVersion,
      consentAcceptedAt: new Date(),
    },
  });
  const { session, refreshToken } = await createSession(req, { subjectType: 'PARENT', parentId: parent.id });
  return { parent: publicParent(parent), tokens: tokenResponse(session, refreshToken) };
}

const badCredentials = () => new ApiError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect');

export async function login(req, { email, password }) {
  const parent = await prisma.parent.findUnique({ where: { email } });
  if (!parent) {
    await verifyAgainstDummy(password);
    throw badCredentials();
  }
  if (!(await verifyPassword(parent.passwordHash, password))) throw badCredentials();
  const { session, refreshToken } = await createSession(req, { subjectType: 'PARENT', parentId: parent.id });
  return { parent: publicParent(parent), tokens: tokenResponse(session, refreshToken) };
}

export async function refresh(req, refreshToken) {
  const { session, refreshToken: next } = await rotateRefreshToken(req, refreshToken, 'PARENT');
  return { tokens: tokenResponse(session, next) };
}

/** Logs out the current session (bearer token) or the session that owns the given refresh token. */
export async function logout({ sessionId, refreshToken }) {
  if (sessionId) return revokeSession(sessionId, 'logout');
  if (refreshToken) {
    const s = await prisma.session.findUnique({ where: { refreshTokenHash: hashToken(refreshToken) } });
    if (s && s.subjectType === 'PARENT') await revokeSession(s.id, 'logout');
  }
}

export const logoutAll = (parentId) => revokeAllForParent(parentId, 'logout_all');

export async function getMe(parentId) {
  const parent = await prisma.parent.findUnique({ where: { id: parentId } });
  if (!parent) throw ApiError.notFound('Account not found');
  return publicParent(parent);
}

export async function listSessions(parentId, currentSessionId) {
  const sessions = await prisma.session.findMany({
    where: { parentId, revokedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { lastUsedAt: 'desc' },
  });
  return sessions.map((s) => ({
    id: s.id,
    userAgent: s.userAgent,
    createdAt: s.createdAt,
    lastUsedAt: s.lastUsedAt,
    expiresAt: s.expiresAt,
    current: s.id === currentSessionId,
  }));
}

export async function revokeOwnSession(parentId, sessionId) {
  const { count } = await prisma.session.updateMany({
    where: { id: sessionId, parentId, revokedAt: null },
    data: { revokedAt: new Date(), revokedReason: 'revoked_by_user' },
  });
  if (!count) throw ApiError.notFound('Session not found');
}

/* ── Password reset ─────────────────────────────────────────────────────────── */

const MAX_RESET_ATTEMPTS = 5;

/** Always resolves the same way, whether or not the email exists (no account enumeration). */
export async function forgotPassword(email) {
  const parent = await prisma.parent.findUnique({ where: { email } });
  if (!parent) return;

  const code = randomCode();
  await prisma.$transaction([
    prisma.passwordResetCode.updateMany({ where: { parentId: parent.id, usedAt: null }, data: { usedAt: new Date() } }),
    prisma.passwordResetCode.create({
      data: { parentId: parent.id, codeHash: hashToken(`${parent.id}:${code}`), expiresAt: new Date(Date.now() + env.PASSWORD_RESET_TTL_MINUTES * 60_000) },
    }),
  ]);

  await sendMail({
    to: parent.email,
    subject: 'Your Little Ethiopia password reset code',
    text: [
      `Hello ${parent.fullName},`,
      '',
      'Someone (hopefully you) asked to reset the password for your Little Ethiopia parent account.',
      '',
      `Your reset code is: ${code}`,
      '',
      `Enter this code in the app within ${env.PASSWORD_RESET_TTL_MINUTES} minutes. If you did not ask for this, you can ignore this email; your password will not change.`,
      '',
      '— Little Ethiopia',
    ].join('\n'),
  });
}

export async function resetPassword({ email, code, password }) {
  const invalid = () => new ApiError(400, 'INVALID_RESET_CODE', 'This reset code is invalid or has expired', [{ field: 'code', message: 'Invalid or expired code' }]);
  const parent = await prisma.parent.findUnique({ where: { email } });
  if (!parent) throw invalid();

  const record = await prisma.passwordResetCode.findFirst({
    where: { parentId: parent.id, usedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: 'desc' },
  });
  if (!record || record.attempts >= MAX_RESET_ATTEMPTS) throw invalid();

  if (!safeEqualHex(record.codeHash, hashToken(`${parent.id}:${normalizeCode(code)}`))) {
    await prisma.passwordResetCode.update({
      where: { id: record.id },
      data: { attempts: { increment: 1 }, ...(record.attempts + 1 >= MAX_RESET_ATTEMPTS ? { usedAt: new Date() } : {}) },
    });
    throw invalid();
  }

  await prisma.$transaction([
    prisma.parent.update({ where: { id: parent.id }, data: { passwordHash: await hashPassword(password), passwordChangedAt: new Date() } }),
    prisma.passwordResetCode.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
  ]);
  // Sign out everywhere: whoever might have known the old password loses access.
  await revokeAllForParent(parent.id, 'password_reset');
}
