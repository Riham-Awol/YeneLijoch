import { Router } from 'express';
import { env, isProd } from '../../config/env.js';
import { validate } from '../../middleware/validate.js';
import { requireAdmin, requirePermission } from '../../middleware/auth.js';
import { ApiError } from '../../utils/ApiError.js';
import { revokeSession } from '../sessions/session.service.js';
import { prisma } from '../../lib/prisma.js';
import { hashToken } from '../../lib/crypto.js';
import { PERMISSIONS, ROLE_LABELS, ROLE_PERMISSIONS } from './permissions.js';
import * as s from './admin.schemas.js';
import * as adminAuth from './adminAuth.service.js';
import * as adminUsers from './adminUsers.service.js';

export const ADMIN_REFRESH_COOKIE = 'le_admin_rt';
const COOKIE_PATH = '/api/v1/admin/auth';

const cookieOptions = () => ({
  httpOnly: true, // not readable by JavaScript (XSS cannot steal it)
  secure: env.ADMIN_COOKIE_SECURE ?? isProd,
  sameSite: env.ADMIN_COOKIE_SAMESITE,
  path: COOKIE_PATH,
});

/* Cookie-authenticated endpoints also require a custom header. Browsers only send custom headers
   cross-origin after a CORS preflight, which only allow-listed admin origins pass (CSRF protection). */
function requireAdminClientHeader(req, _res, next) {
  if (req.get('x-requested-with') !== 'little-ethiopia-admin') throw ApiError.forbidden('Missing client header');
  next();
}

function sendSession(res, result) {
  res.cookie(ADMIN_REFRESH_COOKIE, result.refreshToken, { ...cookieOptions(), expires: new Date(result.refreshExpiresAt) });
  res.json({ admin: result.admin, accessToken: result.accessToken, accessTokenExpiresIn: result.accessTokenExpiresIn });
}

/** Staff-only API: /api/v1/admin — completely separate from parent auth. */
export function adminRoutes(limiters) {
  const r = Router();
  const P = PERMISSIONS;

  r.post('/auth/login', limiters.adminLogin, validate({ body: s.adminLoginSchema }), async (req, res) => {
    sendSession(res, await adminAuth.adminLogin(req, req.body));
  });

  r.post('/auth/refresh', limiters.refresh, requireAdminClientHeader, async (req, res) => {
    const token = req.cookies?.[ADMIN_REFRESH_COOKIE];
    if (!token) throw new ApiError(401, 'INVALID_REFRESH_TOKEN', 'Please sign in');
    try {
      sendSession(res, await adminAuth.adminRefresh(req, token));
    } catch (e) {
      res.clearCookie(ADMIN_REFRESH_COOKIE, cookieOptions());
      throw e;
    }
  });

  r.post('/auth/logout', requireAdminClientHeader, async (req, res) => {
    const token = req.cookies?.[ADMIN_REFRESH_COOKIE];
    if (token) {
      const session = await prisma.session.findUnique({ where: { refreshTokenHash: hashToken(token) } });
      if (session?.subjectType === 'ADMIN') await revokeSession(session.id, 'logout');
    }
    res.clearCookie(ADMIN_REFRESH_COOKIE, cookieOptions());
    res.status(204).end();
  });

  r.get('/auth/me', requireAdmin, (req, res) => res.json({ admin: adminAuth.publicAdmin(req.admin.user) }));

  r.get('/roles', requireAdmin, (_req, res) => {
    res.json({ roles: Object.entries(ROLE_PERMISSIONS).map(([role, permissions]) => ({ role, label: ROLE_LABELS[role], permissions })) });
  });

  r.get('/users', requireAdmin, requirePermission(P.ADMIN_USERS_READ), async (_req, res) => {
    res.json({ users: await adminUsers.listAdmins() });
  });

  r.post('/users', requireAdmin, requirePermission(P.ADMIN_USERS_MANAGE), validate({ body: s.createAdminSchema }), async (req, res) => {
    res.status(201).json({ user: await adminUsers.createAdmin(req.body) });
  });

  r.patch('/users/:id', requireAdmin, requirePermission(P.ADMIN_USERS_MANAGE), validate({ params: s.adminIdParams, body: s.updateAdminSchema }), async (req, res) => {
    res.json({ user: await adminUsers.updateAdmin(req.admin.id, req.valid.params.id, req.body) });
  });

  return r;
}
