import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { requireParent } from '../../middleware/auth.js';
import { AVATARS } from './avatars.js';
import * as s from './children.schemas.js';
import * as children from './children.service.js';

/** Child profiles: /api/v1/children — every route requires a parent token and checks ownership. */
export function childrenRoutes() {
  const r = Router();
  r.use(requireParent);

  r.get('/avatars', (_req, res) => res.json({ avatars: AVATARS }));

  r.get('/', async (req, res) => res.json({ children: await children.listChildren(req.auth.parentId) }));

  r.post('/', validate({ body: s.createChildSchema }), async (req, res) => {
    res.status(201).json({ child: await children.createChild(req.auth.parentId, req.body) });
  });

  r.get('/active', async (req, res) => {
    res.json({ child: await children.getActiveChild(req.auth.parentId, req.auth.sessionId) });
  });

  r.delete('/active', async (req, res) => {
    await children.clearActiveChild(req.auth.sessionId);
    res.status(204).end();
  });

  r.get('/:id', validate({ params: s.childIdParams }), async (req, res) => {
    res.json({ child: await children.getChild(req.auth.parentId, req.valid.params.id) });
  });

  r.patch('/:id', validate({ params: s.childIdParams, body: s.updateChildSchema }), async (req, res) => {
    res.json({ child: await children.updateChild(req.auth.parentId, req.valid.params.id, req.body) });
  });

  r.delete('/:id', validate({ params: s.childIdParams }), async (req, res) => {
    await children.deleteChild(req.auth.parentId, req.valid.params.id);
    res.status(204).end();
  });

  r.post('/:id/activate', validate({ params: s.childIdParams }), async (req, res) => {
    res.json({ child: await children.activateChild(req.auth.parentId, req.auth.sessionId, req.valid.params.id) });
  });

  return r;
}
