import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';
import { getOutbox } from '../src/lib/mailer.js';
import { resetDb, registerParent, uniqueEmail, GOOD_PASSWORD, CONSENT, createAdminUser, adminLogin, createTestApp } from './helpers.js';

const app = createTestApp();
const api = () => request(app);

beforeEach(resetDb);

describe('parent registration', () => {
  it('creates an account, returns tokens and never returns the password hash', async () => {
    const r = await registerParent(app, { email: 'Mixed.Case@Example.TEST' });
    expect(r.parent).toMatchObject({ fullName: 'Almaz Bekele', email: 'mixed.case@example.test', consentVersion: CONSENT });
    expect(r.parent.passwordHash).toBeUndefined();
    expect(r.tokens).toMatchObject({ tokenType: 'Bearer', accessTokenExpiresIn: 900 });
    expect(r.tokens.refreshToken.length).toBeGreaterThan(30);

    const row = await prisma.parent.findUnique({ where: { email: 'mixed.case@example.test' } });
    expect(row.passwordHash).toMatch(/^\$argon2id\$/);
    expect(row.passwordHash).not.toContain(GOOD_PASSWORD);
    expect(row.consentAcceptedAt).toBeInstanceOf(Date);
    // refresh tokens are stored hashed only
    const session = await prisma.session.findFirst({ where: { parentId: row.id } });
    expect(session.refreshTokenHash).not.toBe(r.tokens.refreshToken);
  });

  it('rejects duplicate emails regardless of case', async () => {
    const email = uniqueEmail();
    await registerParent(app, { email });
    const res = await api().post('/api/v1/auth/register').send({
      fullName: 'X Y', email: email.toUpperCase(), password: GOOD_PASSWORD, passwordConfirmation: GOOD_PASSWORD, acceptedPrivacyPolicy: true, consentVersion: CONSENT,
    });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_TAKEN');
  });

  it.each([
    ['weak password', { password: 'short1', passwordConfirmation: 'short1' }, 'password'],
    ['password without number', { password: 'onlyletters', passwordConfirmation: 'onlyletters' }, 'password'],
    ['mismatched confirmation', { passwordConfirmation: 'Different123' }, 'passwordConfirmation'],
    ['missing consent', { acceptedPrivacyPolicy: false }, 'acceptedPrivacyPolicy'],
    ['invalid email', { email: 'not-an-email' }, 'email'],
    ['missing name', { fullName: '' }, 'fullName'],
    ['unsupported language', { preferredLanguage: 'fr' }, 'preferredLanguage'],
  ])('rejects %s', async (_label, override, field) => {
    const res = await api().post('/api/v1/auth/register').send({
      fullName: 'Almaz', email: uniqueEmail(), password: GOOD_PASSWORD, passwordConfirmation: GOOD_PASSWORD, acceptedPrivacyPolicy: true, consentVersion: CONSENT, ...override,
    });
    expect(res.status).toBe(422);
    expect(res.body.error.details.map((d) => d.field)).toContain(field);
  });

  it('requires the current privacy notice version', async () => {
    const res = await api().post('/api/v1/auth/register').send({
      fullName: 'Almaz', email: uniqueEmail(), password: GOOD_PASSWORD, passwordConfirmation: GOOD_PASSWORD, acceptedPrivacyPolicy: true, consentVersion: '0.1',
    });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('CONSENT_OUTDATED');
    expect((await api().get('/api/v1/auth/consent')).body.consentVersion).toBe(CONSENT);
  });
});

describe('login and access tokens', () => {
  it('logs in with correct credentials and reads /me', async () => {
    const { email } = await registerParent(app);
    const res = await api().post('/api/v1/auth/login').send({ email, password: GOOD_PASSWORD });
    expect(res.status).toBe(200);
    const me = await api().get('/api/v1/auth/me').set('Authorization', `Bearer ${res.body.tokens.accessToken}`);
    expect(me.status).toBe(200);
    expect(me.body.parent.email).toBe(email);
  });

  it('gives the same error for wrong password and unknown email', async () => {
    const { email } = await registerParent(app);
    const wrong = await api().post('/api/v1/auth/login').send({ email, password: 'Wrong-password-1' });
    const unknown = await api().post('/api/v1/auth/login').send({ email: 'nobody@example.test', password: 'Wrong-password-1' });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body.error).toMatchObject({ code: 'INVALID_CREDENTIALS' });
    expect(unknown.body.error.message).toBe(wrong.body.error.message);
  });

  it('rejects missing, malformed, expired and wrong-audience tokens', async () => {
    const parent = await registerParent(app);
    expect((await api().get('/api/v1/auth/me')).status).toBe(401);
    expect((await api().get('/api/v1/auth/me').set('Authorization', 'Bearer nonsense')).status).toBe(401);

    const decoded = jwt.decode(parent.tokens.accessToken);
    const expired = jwt.sign({ sid: decoded.sid, typ: 'parent', sub: decoded.sub, iss: decoded.iss, aud: decoded.aud, exp: Math.floor(Date.now() / 1000) - 10 }, process.env.JWT_ACCESS_SECRET);
    const res = await api().get('/api/v1/auth/me').set('Authorization', `Bearer ${expired}`);
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('TOKEN_EXPIRED');

    const staff = await adminLogin(app, await createAdminUser());
    expect((await api().get('/api/v1/auth/me').set(staff.auth)).status).toBe(401);
  });
});

describe('refresh tokens and sessions', () => {
  it('rotates refresh tokens and detects reuse of an old one', async () => {
    const parent = await registerParent(app);
    const first = parent.tokens.refreshToken;

    const r1 = await api().post('/api/v1/auth/refresh').send({ refreshToken: first });
    expect(r1.status).toBe(200);
    const second = r1.body.tokens.refreshToken;
    expect(second).not.toBe(first);
    expect((await api().get('/api/v1/auth/me').set('Authorization', `Bearer ${r1.body.tokens.accessToken}`)).status).toBe(200);

    // Replaying the old token = theft signal: the session is revoked entirely.
    const replay = await api().post('/api/v1/auth/refresh').send({ refreshToken: first });
    expect(replay.status).toBe(401);
    expect((await api().post('/api/v1/auth/refresh').send({ refreshToken: second })).status).toBe(401);
    const me = await api().get('/api/v1/auth/me').set('Authorization', `Bearer ${r1.body.tokens.accessToken}`);
    expect(me.status).toBe(401);
    expect(me.body.error.code).toBe('SESSION_REVOKED');
  });

  it('logout ends the session immediately (access and refresh)', async () => {
    const parent = await registerParent(app);
    expect((await api().post('/api/v1/auth/logout').set(parent.auth).send({})).status).toBe(204);
    expect((await api().get('/api/v1/auth/me').set(parent.auth)).status).toBe(401);
    expect((await api().post('/api/v1/auth/refresh').send({ refreshToken: parent.tokens.refreshToken })).status).toBe(401);
  });

  it('logout works with only a refresh token', async () => {
    const parent = await registerParent(app);
    expect((await api().post('/api/v1/auth/logout').send({ refreshToken: parent.tokens.refreshToken })).status).toBe(204);
    expect((await api().get('/api/v1/auth/me').set(parent.auth)).status).toBe(401);
    expect((await api().post('/api/v1/auth/logout').send({})).status).toBe(400);
  });

  it('lists sessions, revokes another device, and logs out everywhere', async () => {
    const parent = await registerParent(app);
    const phone2 = await api().post('/api/v1/auth/login').set('User-Agent', 'Tablet').send({ email: parent.email, password: GOOD_PASSWORD });
    const list = await api().get('/api/v1/auth/sessions').set(parent.auth);
    expect(list.body.sessions).toHaveLength(2);
    const other = list.body.sessions.find((s) => !s.current);
    expect(other.userAgent).toBe('Tablet');

    expect((await api().delete(`/api/v1/auth/sessions/${other.id}`).set(parent.auth)).status).toBe(204);
    expect((await api().get('/api/v1/auth/me').set('Authorization', `Bearer ${phone2.body.tokens.accessToken}`)).status).toBe(401);

    const phone3 = await api().post('/api/v1/auth/login').send({ email: parent.email, password: GOOD_PASSWORD });
    expect((await api().post('/api/v1/auth/logout-all').set(parent.auth)).status).toBe(204);
    expect((await api().get('/api/v1/auth/me').set('Authorization', `Bearer ${phone3.body.tokens.accessToken}`)).status).toBe(401);
    expect((await api().get('/api/v1/auth/me').set(parent.auth)).status).toBe(401);
  });

  it('cannot revoke another parent\'s session', async () => {
    const a = await registerParent(app);
    const b = await registerParent(app);
    const bSessions = await api().get('/api/v1/auth/sessions').set(b.auth);
    const res = await api().delete(`/api/v1/auth/sessions/${bSessions.body.sessions[0].id}`).set(a.auth);
    expect(res.status).toBe(404);
    expect((await api().get('/api/v1/auth/me').set(b.auth)).status).toBe(200);
  });
});

describe('forgot and reset password', () => {
  const codeFromEmail = () => getOutbox().at(-1).text.match(/reset code is: ([A-Z0-9]+)/)[1];

  it('responds identically for unknown emails and sends nothing', async () => {
    const res = await api().post('/api/v1/auth/forgot-password').send({ email: 'nobody@example.test' });
    expect(res.status).toBe(202);
    expect(getOutbox()).toHaveLength(0);
  });

  it('resets the password with the emailed code and signs out all sessions', async () => {
    const parent = await registerParent(app);
    const res = await api().post('/api/v1/auth/forgot-password').send({ email: parent.email });
    expect(res.status).toBe(202);
    expect(getOutbox()).toHaveLength(1);
    expect(getOutbox()[0].to).toBe(parent.email);
    const code = codeFromEmail();
    const stored = await prisma.passwordResetCode.findFirst();
    expect(stored.codeHash).not.toContain(code);

    const wrong = await api().post('/api/v1/auth/reset-password').send({ email: parent.email, code: 'AAAAAAAA', password: 'NewPassword2026', passwordConfirmation: 'NewPassword2026' });
    expect(wrong.status).toBe(400);
    expect(wrong.body.error.code).toBe('INVALID_RESET_CODE');

    const ok = await api().post('/api/v1/auth/reset-password').send({ email: parent.email, code: code.toLowerCase(), password: 'NewPassword2026', passwordConfirmation: 'NewPassword2026' });
    expect(ok.status).toBe(200);

    expect((await api().get('/api/v1/auth/me').set(parent.auth)).status).toBe(401);
    expect((await api().post('/api/v1/auth/login').send({ email: parent.email, password: GOOD_PASSWORD })).status).toBe(401);
    expect((await api().post('/api/v1/auth/login').send({ email: parent.email, password: 'NewPassword2026' })).status).toBe(200);

    // single use
    const again = await api().post('/api/v1/auth/reset-password').send({ email: parent.email, code, password: 'Another2026pass', passwordConfirmation: 'Another2026pass' });
    expect(again.status).toBe(400);
  });

  it('invalidates a code after 5 wrong attempts', async () => {
    const parent = await registerParent(app);
    await api().post('/api/v1/auth/forgot-password').send({ email: parent.email });
    const code = codeFromEmail();
    for (let i = 0; i < 5; i++) {
      await api().post('/api/v1/auth/reset-password').send({ email: parent.email, code: 'ZZZZZZZZ', password: 'NewPassword2026', passwordConfirmation: 'NewPassword2026' });
    }
    const res = await api().post('/api/v1/auth/reset-password').send({ email: parent.email, code, password: 'NewPassword2026', passwordConfirmation: 'NewPassword2026' });
    expect(res.status).toBe(400);
  });

  it('a new code replaces the previous one', async () => {
    const parent = await registerParent(app);
    await api().post('/api/v1/auth/forgot-password').send({ email: parent.email });
    const first = codeFromEmail();
    await api().post('/api/v1/auth/forgot-password').send({ email: parent.email });
    const res = await api().post('/api/v1/auth/reset-password').send({ email: parent.email, code: first, password: 'NewPassword2026', passwordConfirmation: 'NewPassword2026' });
    expect(res.status).toBe(400);
  });
});

describe('rate limiting', () => {
  it('limits repeated login attempts for the same email', async () => {
    const limited = createApp({ rateLimits: { login: { limit: 3 } } });
    const { email } = await registerParent(limited);
    const statuses = [];
    for (let i = 0; i < 4; i++) statuses.push((await request(limited).post('/api/v1/auth/login').send({ email, password: 'Wrong-password-1' })).status);
    expect(statuses).toEqual([401, 401, 401, 429]);
    expect((await request(limited).post('/api/v1/auth/login').send({ email, password: GOOD_PASSWORD })).status).toBe(429);
  });

  it('limits password reset requests', async () => {
    const limited = createApp({ rateLimits: { forgotPassword: { limit: 2 } } });
    const email = 'someone@example.test';
    const s = [];
    for (let i = 0; i < 3; i++) s.push((await request(limited).post('/api/v1/auth/forgot-password').send({ email })).status);
    expect(s).toEqual([202, 202, 429]);
  });
});
