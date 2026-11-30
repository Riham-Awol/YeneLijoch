import { Router } from 'express';
import { requireAdmin } from '../../middleware/auth.js';
import { regionRoutes, locationRoutes, categoryRoutes, communityRoutes, sourceRoutes } from './structural.js';
import { profileRoutes, factRoutes } from './editorial.js';

/** /api/v1/admin/library/* — staff management of the cultural library. */
export function adminLibraryRoutes() {
  const r = Router();
  r.use(requireAdmin);
  r.use('/regions', regionRoutes());
  r.use('/locations', locationRoutes());
  r.use('/categories', categoryRoutes());
  r.use('/communities', communityRoutes());
  r.use('/sources', sourceRoutes());
  r.use('/profiles', profileRoutes());
  r.use('/facts', factRoutes());
  return r;
}
