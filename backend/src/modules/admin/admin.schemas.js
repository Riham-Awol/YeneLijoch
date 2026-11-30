import { z } from 'zod';
import { emailSchema } from '../auth/auth.schemas.js';
import { ADMIN_ROLES } from './permissions.js';

/** Staff passwords are longer than parent passwords: 12–128 chars, letters and numbers. */
export const adminPasswordSchema = z
  .string({ error: 'Password is required' })
  .min(12, 'Staff passwords must be at least 12 characters')
  .max(128)
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/[0-9]/, 'Password must contain a number');

export const adminLoginSchema = z.object({ email: emailSchema, password: z.string({ error: 'Password is required' }).min(1, 'Password is required').max(128) });

export const createAdminSchema = z.object({
  fullName: z.string({ error: 'Full name is required' }).trim().min(2).max(120),
  email: emailSchema,
  role: z.enum(ADMIN_ROLES, { error: 'Choose a valid role' }),
  password: adminPasswordSchema,
});

export const updateAdminSchema = z
  .object({ role: z.enum(ADMIN_ROLES).optional(), isActive: z.boolean().optional() })
  .refine((v) => v.role !== undefined || v.isActive !== undefined, { message: 'Nothing to update' });

export const adminIdParams = z.object({ id: z.uuid('Invalid staff id') });
