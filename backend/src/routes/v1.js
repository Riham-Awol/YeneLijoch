import { Router } from 'express';
import healthRoutes from '../modules/health/health.routes.js';
import { authRoutes } from '../modules/auth/auth.routes.js';
import { childrenRoutes } from '../modules/children/children.routes.js';
import { adminRoutes } from '../modules/admin/admin.routes.js';
import { adminLibraryRoutes } from '../modules/library/admin.library.routes.js';
import { libraryRoutes } from '../modules/library/public.library.routes.js';

export function createV1Router({ limiters }) {
  const v1 = Router();
  v1.use('/health', healthRoutes);
  v1.use('/auth', authRoutes(limiters));
  v1.use('/children', childrenRoutes());
  v1.use('/library', libraryRoutes());
  v1.use('/admin/library', adminLibraryRoutes());
  v1.use('/admin', adminRoutes(limiters));
  return v1;
}
