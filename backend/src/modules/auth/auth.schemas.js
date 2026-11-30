import { z } from 'zod';

export const LANGUAGES = ['en', 'am', 'om'];

export const emailSchema = z
  .string({ error: 'Email is required' })
  .trim()
  .toLowerCase()
  .max(254, 'Email is too long')
  .pipe(z.email('Enter a valid email address'));

/** Parent password policy: 10–128 characters with at least one letter and one number. */
export const passwordSchema = z
  .string({ error: 'Password is required' })
  .min(10, 'Password must be at least 10 characters')
  .max(128, 'Password must be at most 128 characters')
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/[0-9]/, 'Password must contain a number');

const withConfirmation = (schema) =>
  schema.refine((v) => v.password === v.passwordConfirmation, { path: ['passwordConfirmation'], message: 'Passwords do not match' });

export const registerSchema = withConfirmation(
  z.object({
    fullName: z.string({ error: 'Full name is required' }).trim().min(2, 'Full name is too short').max(120, 'Full name is too long'),
    email: emailSchema,
    password: passwordSchema,
    passwordConfirmation: z.string({ error: 'Please confirm your password' }),
    acceptedPrivacyPolicy: z.literal(true, { error: 'You must accept the privacy notice and give parental consent' }),
    consentVersion: z.string({ error: 'consentVersion is required' }).min(1).max(20),
    preferredLanguage: z.enum(LANGUAGES).default('en'),
  }),
).refine((v) => v.password.toLowerCase() !== v.email, { path: ['password'], message: 'Password must not be your email' });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string({ error: 'Password is required' }).min(1, 'Password is required').max(128),
});

export const refreshSchema = z.object({ refreshToken: z.string({ error: 'refreshToken is required' }).min(20).max(200) });

export const logoutSchema = z.object({ refreshToken: z.string().min(20).max(200).optional() });

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const resetPasswordSchema = withConfirmation(
  z.object({
    email: emailSchema,
    code: z.string({ error: 'Reset code is required' }).trim().min(6).max(20),
    password: passwordSchema,
    passwordConfirmation: z.string({ error: 'Please confirm your password' }),
  }),
);

export const sessionIdParams = z.object({ id: z.uuid('Invalid session id') });
