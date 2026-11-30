import request from 'supertest';
import { prisma } from '../src/lib/prisma.js';
import { hashPassword } from '../src/lib/password.js';
import { clearOutbox } from '../src/lib/mailer.js';

export const CONSENT = process.env.PRIVACY_CONSENT_VERSION || '1.0';
export const GOOD_PASSWORD = 'Selam2026safe';

export async function resetLibrary() {
  await prisma.factSource.deleteMany();
  await prisma.profileSource.deleteMany();
  await prisma.culturalFact.deleteMany();
  await prisma.communityProfile.deleteMany();
  await prisma.communityCategory.deleteMany();
  await prisma.communityLocation.deleteMany();
  await prisma.culturalCommunity.deleteMany();
  await prisma.geographicLocation.deleteMany();
  await prisma.region.deleteMany();
  await prisma.culturalCategory.deleteMany();
  await prisma.culturalSource.deleteMany();
}

export async function resetDb() {
  await prisma.childReward.deleteMany();
  await prisma.learningActivityResult.deleteMany();
  await prisma.quiz.deleteMany();
  await prisma.game.deleteMany();
  await prisma.vocabularyWord.deleteMany();
  await prisma.readingProgress.deleteMany();
  await prisma.storyBookmark.deleteMany();
  await prisma.story.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await resetLibrary();
  await prisma.session.deleteMany();
  await prisma.passwordResetCode.deleteMany();
  await prisma.childProfile.deleteMany();
  await prisma.parent.deleteMany();
  await prisma.adminUser.deleteMany();
  clearOutbox();
}

let n = 0;
export const uniqueEmail = (prefix = 'parent') => `${prefix}.${Date.now()}.${n++}@example.test`;

export async function registerParent(app, overrides = {}) {
  const body = {
    fullName: 'Almaz Bekele',
    email: uniqueEmail(),
    password: GOOD_PASSWORD,
    passwordConfirmation: GOOD_PASSWORD,
    acceptedPrivacyPolicy: true,
    consentVersion: CONSENT,
    ...overrides,
  };
  const res = await request(app).post('/api/v1/auth/register').send(body);
  if (res.status !== 201) throw new Error(`register failed: ${res.status} ${JSON.stringify(res.body)}`);
  return { ...res.body, email: body.email, password: body.password, auth: { Authorization: `Bearer ${res.body.tokens.accessToken}` } };
}

export async function createAdminUser({ role = 'SUPER_ADMIN', email = uniqueEmail('staff'), password = 'StaffPassword123', isActive = true } = {}) {
  const user = await prisma.adminUser.create({ data: { fullName: `${role} User`, email, role, isActive, passwordHash: await hashPassword(password) } });
  return { user, email, password };
}

export const ADMIN_HEADER = { 'X-Requested-With': 'little-ethiopia-admin' };

export async function adminLogin(app, creds) {
  const res = await request(app).post('/api/v1/admin/auth/login').send({ email: creds.email, password: creds.password });
  if (res.status !== 200) throw new Error(`admin login failed: ${res.status} ${JSON.stringify(res.body)}`);
  const cookie = res.headers['set-cookie'].find((c) => c.startsWith('le_admin_rt='));
  return { ...res.body, cookie: cookie.split(';')[0], auth: { Authorization: `Bearer ${res.body.accessToken}` } };
}

import { createApp } from '../src/app.js';
/** App with generous rate limits for functional tests (rate limiting has its own tests). */
export const createTestApp = () =>
  createApp({
    rateLimits: Object.fromEntries(['login', 'register', 'forgotPassword', 'resetPassword', 'refresh', 'adminLogin'].map((k) => [k, { limit: 10_000 }])),
  });

import sharp from 'sharp';
/** A real PNG of the given size (for upload tests). */
export const makePng = (width = 800, height = 500, color = '#1F8A5B') => sharp({ create: { width, height, channels: 3, background: color } }).png().toBuffer();

/** A real 16-bit mono WAV file of the given length. */
export function makeWav(seconds = 1, rate = 8000) {
  const samples = Math.round(seconds * rate);
  const buf = Buffer.alloc(44 + samples * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + samples * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(samples * 2, 40);
  for (let i = 0; i < samples; i++) buf.writeInt16LE(Math.round(Math.sin(i / 10) * 8000), 44 + i * 2);
  return buf;
}

export async function resetStories() {
  await prisma.slideNarration.deleteMany();
  await prisma.readingProgress.deleteMany();
  await prisma.storyBookmark.deleteMany();
  await prisma.story.deleteMany();
  await prisma.mediaAsset.deleteMany();
}
