import { prisma } from '../../lib/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import { hashPassword } from '../../lib/password.js';
import { revokeAllForAdmin } from '../sessions/session.service.js';
import { publicAdmin } from './adminAuth.service.js';

export async function listAdmins() {
  const users = await prisma.adminUser.findMany({ orderBy: [{ isActive: 'desc' }, { createdAt: 'asc' }] });
  return users.map(publicAdmin);
}

export async function createAdmin({ fullName, email, role, password }) {
  const exists = await prisma.adminUser.findUnique({ where: { email }, select: { id: true } });
  if (exists) throw new ApiError(409, 'EMAIL_TAKEN', 'A staff account with this email already exists', [{ field: 'email', message: 'Email is already registered' }]);
  const user = await prisma.adminUser.create({ data: { fullName, email, role, passwordHash: await hashPassword(password) } });
  return publicAdmin(user);
}

/** Changes role / active flag. Guards against locking everyone out. */
export async function updateAdmin(actorId, id, changes) {
  const target = await prisma.adminUser.findUnique({ where: { id } });
  if (!target) throw ApiError.notFound('Staff account not found');
  if (id === actorId) throw ApiError.forbidden('You cannot change your own role or status');

  const losesSuper = target.role === 'SUPER_ADMIN' && target.isActive && ((changes.role && changes.role !== 'SUPER_ADMIN') || changes.isActive === false);
  if (losesSuper) {
    const supers = await prisma.adminUser.count({ where: { role: 'SUPER_ADMIN', isActive: true } });
    if (supers <= 1) throw new ApiError(409, 'LAST_SUPER_ADMIN', 'At least one active Super Administrator is required');
  }

  const user = await prisma.adminUser.update({ where: { id }, data: changes });
  if (changes.isActive === false) await revokeAllForAdmin(id, 'account_disabled');
  return publicAdmin(user);
}
