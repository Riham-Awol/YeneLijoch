import { prisma } from '../../lib/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import { verifyPassword, verifyAgainstDummy } from '../../lib/password.js';
import { signAccessToken } from '../../lib/jwt.js';
import { createSession, rotateRefreshToken, revokeSession } from '../sessions/session.service.js';
import { permissionsFor, ROLE_LABELS } from './permissions.js';

export const publicAdmin = (u) => ({
  id: u.id,
  fullName: u.fullName,
  email: u.email,
  role: u.role,
  roleLabel: ROLE_LABELS[u.role],
  permissions: permissionsFor(u.role),
  isActive: u.isActive,
  lastLoginAt: u.lastLoginAt,
  createdAt: u.createdAt,
});

const access = (user, session) => signAccessToken('admin', { subject: user.id, sessionId: session.id, role: user.role });

export async function adminLogin(req, { email, password }) {
  const user = await prisma.adminUser.findUnique({ where: { email } });
  const bad = () => new ApiError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect');
  if (!user) {
    await verifyAgainstDummy(password);
    throw bad();
  }
  if (!(await verifyPassword(user.passwordHash, password))) throw bad();
  if (!user.isActive) throw new ApiError(403, 'ACCOUNT_DISABLED', 'This staff account is disabled');

  const { session, refreshToken } = await createSession(req, { subjectType: 'ADMIN', adminUserId: user.id });
  const updated = await prisma.adminUser.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  return { admin: publicAdmin(updated), ...access(updated, session), refreshToken, refreshExpiresAt: session.expiresAt };
}

export async function adminRefresh(req, refreshToken) {
  const { session, refreshToken: next } = await rotateRefreshToken(req, refreshToken, 'ADMIN');
  const user = await prisma.adminUser.findUnique({ where: { id: session.adminUserId } });
  if (!user || !user.isActive) {
    await revokeSession(session.id, 'account_disabled');
    throw new ApiError(401, 'ACCOUNT_DISABLED', 'This staff account is disabled');
  }
  return { admin: publicAdmin(user), ...access(user, session), refreshToken: next, refreshExpiresAt: session.expiresAt };
}
