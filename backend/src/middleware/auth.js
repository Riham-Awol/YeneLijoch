import { verifyAccessToken } from '../lib/jwt.js';
import { prisma } from '../lib/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { findActiveSession } from '../modules/sessions/session.service.js';
import { permissionsFor } from '../modules/admin/permissions.js';

function bearer(req) {
  const h = req.get('authorization') || '';
  const [scheme, token] = h.split(' ');
  return scheme?.toLowerCase() === 'bearer' && token ? token : null;
}

async function authenticate(req, kind) {
  const token = bearer(req);
  if (!token) throw ApiError.unauthorized();
  let payload;
  try {
    payload = verifyAccessToken(kind, token);
  } catch (e) {
    if (e.expired) throw new ApiError(401, 'TOKEN_EXPIRED', 'Access token expired');
    throw ApiError.unauthorized('Invalid access token');
  }
  // The session must still be active: logout and password reset take effect immediately.
  const session = await findActiveSession(payload.sid);
  const owner = kind === 'admin' ? session?.adminUserId : session?.parentId;
  if (!session || owner !== payload.sub) throw new ApiError(401, 'SESSION_REVOKED', 'Your session has ended. Please sign in again.');
  return { payload, session };
}

/** Requires a parent access token (mobile app). Sets req.auth = { parentId, sessionId, session }. */
export async function requireParent(req, _res, next) {
  const { payload, session } = await authenticate(req, 'parent');
  req.auth = { parentId: payload.sub, sessionId: session.id, session };
  next();
}

/** Requires an active staff account. Sets req.admin = { id, role, permissions, sessionId }. */
export async function requireAdmin(req, _res, next) {
  const { payload, session } = await authenticate(req, 'admin');
  const user = await prisma.adminUser.findUnique({ where: { id: payload.sub } });
  if (!user || !user.isActive) throw new ApiError(401, 'ACCOUNT_DISABLED', 'This staff account is disabled');
  // Role is read from the database, not the token, so role changes apply immediately.
  req.admin = { id: user.id, role: user.role, permissions: permissionsFor(user.role), sessionId: session.id, user };
  next();
}

/** Use after requireAdmin. Passes if the admin has ALL listed permissions. */
export const requirePermission =
  (...needed) =>
  (req, _res, next) => {
    const have = req.admin?.permissions || [];
    if (!needed.every((p) => have.includes(p))) throw ApiError.forbidden();
    next();
  };
