import { Router } from 'express';
import healthRoutes from '../modules/health/health.routes.js';
import { authRoutes } from '../modules/auth/auth.routes.js';
import { childrenRoutes } from '../modules/children/children.routes.js';
import { adminRoutes } from '../modules/admin/admin.routes.js';
import { adminLibraryRoutes } from '../modules/library/admin.library.routes.js';
import { libraryRoutes } from '../modules/library/public.library.routes.js';
import { mediaRoutes } from '../modules/media/media.routes.js';
import { adminStoryRoutes } from '../modules/stories/stories.admin.routes.js';
import { storyRoutes, readingRoutes } from '../modules/stories/stories.public.routes.js';
import { adminEducationRoutes } from '../modules/education/education.admin.routes.js';
import { educationRoutes } from '../modules/education/education.public.routes.js';

export function createV1Router({ limiters }) {
  const v1 = Router();
  v1.use('/health', healthRoutes);
  v1.use('/auth', authRoutes(limiters));
  v1.use('/children', readingRoutes());
  v1.use('/children', educationRoutes());
  v1.use('/children', childrenRoutes());
  v1.use('/stories', storyRoutes());
  v1.use('/library', libraryRoutes());
  v1.use('/admin/library', adminLibraryRoutes());
  v1.use('/admin/media', mediaRoutes());
  v1.use('/admin/stories', adminStoryRoutes());
  v1.use('/admin/education', adminEducationRoutes());
  v1.use('/admin', adminRoutes(limiters));
  return v1;
}
