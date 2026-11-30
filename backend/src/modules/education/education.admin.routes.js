import { Router } from 'express';
import { requireAdmin } from '../../middleware/auth.js';
import { vocabularyAdminRoutes } from './vocabulary.admin.routes.js';
import { quizAdminRoutes, gameAdminRoutes } from './activities.admin.routes.js';

/** /api/v1/admin/education/* — vocabulary, quizzes and games. */
export function adminEducationRoutes() {
  const r = Router();
  r.use(requireAdmin);
  r.use('/vocabulary', vocabularyAdminRoutes());
  r.use('/quizzes', quizAdminRoutes());
  r.use('/games', gameAdminRoutes());
  return r;
}
