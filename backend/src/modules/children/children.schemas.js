import { z } from 'zod';
import { AVATAR_KEYS } from './avatars.js';
import { LANGUAGES } from '../auth/auth.schemas.js';

export const MIN_AGE = 2;
export const MAX_AGE = 12;

const nickname = z
  .string({ error: 'Nickname is required' })
  .trim()
  .min(1, 'Nickname is required')
  .max(30, 'Nickname must be at most 30 characters')
  // Letters from any script (Latin, Ge'ez…), marks, digits, spaces, apostrophes and hyphens.
  .regex(/^[\p{L}\p{M}\p{N}' -]+$/u, 'Nickname can only contain letters, numbers, spaces, apostrophes and hyphens');

const dateOfBirth = z.iso.date('Use the format YYYY-MM-DD');
const age = z.coerce.number({ error: 'Age must be a number' }).int().min(MIN_AGE, `Age must be at least ${MIN_AGE}`).max(MAX_AGE, `Age must be at most ${MAX_AGE}`);
const avatarKey = z.enum(AVATAR_KEYS, { error: 'Choose one of the available avatars' });
const preferredLanguage = z.enum(LANGUAGES);
const narrationMode = z.enum(['AUTO', 'ON_TAP', 'OFF']);

export const createChildSchema = z
  .object({
    nickname,
    dateOfBirth: dateOfBirth.optional(),
    age: age.optional(),
    avatarKey,
    preferredLanguage: preferredLanguage.default('en'),
    narrationMode: narrationMode.default('AUTO'),
  })
  .refine((v) => (v.dateOfBirth ? 1 : 0) + (v.age !== undefined ? 1 : 0) === 1, {
    path: ['age'],
    message: 'Provide either a date of birth or an age',
  });

export const updateChildSchema = z
  .object({
    nickname: nickname.optional(),
    dateOfBirth: dateOfBirth.optional(),
    age: age.optional(),
    avatarKey: avatarKey.optional(),
    preferredLanguage: preferredLanguage.optional(),
    narrationMode: narrationMode.optional(),
  })
  .refine((v) => !(v.dateOfBirth && v.age !== undefined), { path: ['age'], message: 'Provide either a date of birth or an age, not both' })
  .refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });

export const childIdParams = z.object({ id: z.uuid('Invalid profile id') });
