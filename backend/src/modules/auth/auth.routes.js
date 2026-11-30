import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { requireParent } from '../../middleware/auth.js';
import { ApiError } from '../../utils/ApiError.js';
import { env } from '../../config/env.js';
import * as s from './auth.schemas.js';
import * as auth from './auth.service.js';

/** Parent authentication for the mobile app: /api/v1/auth */
export function authRoutes(limiters) {
  const r = Router();

  r.get('/consent', (_req, res) => res.json({ consentVersion: env.PRIVACY_CONSENT_VERSION }));

  r.post('/register', limiters.register, validate({ body: s.registerSchema }), async (req, res) => {
    res.status(201).json(await auth.register(req, req.body));
  });

  r.post('/login', limiters.login, validate({ body: s.loginSchema }), async (req, res) => {
    res.json(await auth.login(req, req.body));
  });

  r.post('/refresh', limiters.refresh, validate({ body: s.refreshSchema }), async (req, res) => {
    res.json(await auth.refresh(req, req.body.refreshToken));
  });

  // Works with a valid access token, or with just the refresh token (e.g. when the access token already expired).
  r.post('/logout', validate({ body: s.logoutSchema }), async (req, res) => {
    let sessionId;
    if (req.get('authorization')) {
      try {
        await requireParent(req, res, () => {});
        sessionId = req.auth.sessionId;
      } catch {
        /* fall back to refresh token */
      }
    }
    if (!sessionId && !req.body.refreshToken) throw ApiError.badRequest('Provide a refresh token or a valid access token');
    await auth.logout({ sessionId, refreshToken: req.body.refreshToken });
    res.status(204).end();
  });

  r.post('/logout-all', requireParent, async (req, res) => {
    await auth.logoutAll(req.auth.parentId);
    res.status(204).end();
  });

  r.get('/me', requireParent, async (req, res) => res.json({ parent: await auth.getMe(req.auth.parentId) }));

  r.get('/sessions', requireParent, async (req, res) => {
    res.json({ sessions: await auth.listSessions(req.auth.parentId, req.auth.sessionId) });
  });

  r.delete('/sessions/:id', requireParent, validate({ params: s.sessionIdParams }), async (req, res) => {
    await auth.revokeOwnSession(req.auth.parentId, req.valid.params.id);
    res.status(204).end();
  });

  r.post('/forgot-password', limiters.forgotPassword, validate({ body: s.forgotPasswordSchema }), async (req, res) => {
    await auth.forgotPassword(req.body.email);
    res.status(202).json({ message: 'If an account exists for this email, a reset code has been sent.' });
  });

  r.post('/reset-password', limiters.resetPassword, validate({ body: s.resetPasswordSchema }), async (req, res) => {
    await auth.resetPassword(req.body);
    res.json({ message: 'Your password has been changed. Please sign in again.' });
  });

  return r;
}
