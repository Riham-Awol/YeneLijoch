import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { execFileSync } from 'node:child_process';
import { prisma } from '../src/lib/prisma.js';
import { permissionsFor, ROLE_PERMISSIONS, PERMISSIONS } from '../src/modules/admin/permissions.js';
import { resetDb, registerParent, createAdminUser, adminLogin, createTestApp, ADMIN_HEADER } from './helpers.js';

const app = createTestApp();
const api = () => request(app);

beforeEach(resetDb);

describe('admin authentication (separate from parents)', () => {
  it('logs in, sets an httpOnly refresh cookie scoped to admin auth, and returns permissions', async () => {
    const creds = await createAdminUser({ role: 'STORY_EDITOR' });
    const res = await api().post('/api/v1/admin/auth/login').send({ email: creds.email, password: creds.password });
    expect(res.status).toBe(200);
    expect(res.body.admin).toMatchObject({ role: 'STORY_EDITOR', roleLabel: 'Story Editor' });
    expect(res.body.admin.permissions).toEqual(ROLE_PERMISSIONS.STORY_EDITOR);
    expect(res.body.refreshToken).toBeUndefined(); // never exposed to JavaScript
    const cookie = res.headers['set-cookie'].find((c) => c.startsWith('le_admin_rt='));
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/Path=\/api\/v1\/admin\/auth/);
    expect(cookie).toMatch(/SameSite=Strict/);
  });

  it('rejects wrong passwords and disabled accounts', async () => {
    const creds = await createAdminUser();
    expect((await api().post('/api/v1/admin/auth/login').send({ email: creds.email, password: 'wrong-password-1' })).status).toBe(401);
    const disabled = await createAdminUser({ isActive: false });
    const res = await api().post('/api/v1/admin/auth/login').send({ email: disabled.email, password: disabled.password });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('ACCOUNT_DISABLED');
  });

  it('parent credentials and tokens do not work on admin routes', async () => {
    const parent = await registerParent(app);
    expect((await api().post('/api/v1/admin/auth/login').send({ email: parent.email, password: parent.password })).status).toBe(401);
    expect((await api().get('/api/v1/admin/auth/me').set(parent.auth)).status).toBe(401);
  });

  it('refreshes with the cookie only when the admin client header is present, rotating the cookie', async () => {
    const session = await adminLogin(app, await createAdminUser());
    expect((await api().post('/api/v1/admin/auth/refresh').set('Cookie', session.cookie)).status).toBe(403);

    const res = await api().post('/api/v1/admin/auth/refresh').set('Cookie', session.cookie).set(ADMIN_HEADER);
    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeTruthy();
    const rotated = res.headers['set-cookie'].find((c) => c.startsWith('le_admin_rt=')).split(';')[0];
    expect(rotated).not.toBe(session.cookie);
    expect((await api().get('/api/v1/admin/auth/me').set('Authorization', `Bearer ${res.body.accessToken}`)).status).toBe(200);
  });

  it('logout revokes the session and clears the cookie', async () => {
    const session = await adminLogin(app, await createAdminUser());
    const res = await api().post('/api/v1/admin/auth/logout').set('Cookie', session.cookie).set(ADMIN_HEADER);
    expect(res.status).toBe(204);
    expect(res.headers['set-cookie'][0]).toMatch(/le_admin_rt=;/);
    expect((await api().get('/api/v1/admin/auth/me').set(session.auth)).status).toBe(401);
    expect((await api().post('/api/v1/admin/auth/refresh').set('Cookie', session.cookie).set(ADMIN_HEADER)).status).toBe(401);
  });

  it('limits admin login attempts', async () => {
    const { createApp } = await import('../src/app.js');
    const limited = createApp({ rateLimits: { adminLogin: { limit: 2 } } });
    const creds = await createAdminUser();
    const s = [];
    for (let i = 0; i < 3; i++) s.push((await request(limited).post('/api/v1/admin/auth/login').send({ email: creds.email, password: 'nope-nope-1' })).status);
    expect(s).toEqual([401, 401, 429]);
  });
});

describe('role-based authorization', () => {
  it('maps every role to permissions, with Super Administrator holding all of them', () => {
    expect(permissionsFor('SUPER_ADMIN')).toEqual(Object.values(PERMISSIONS));
    expect(permissionsFor('STORY_EDITOR')).not.toContain(PERMISSIONS.STORIES_PUBLISH);
    expect(permissionsFor('CULTURAL_REVIEWER')).toContain(PERMISSIONS.REVIEW_CULTURAL);
    expect(permissionsFor('LANGUAGE_REVIEWER')).toContain(PERMISSIONS.REVIEW_LANGUAGE);
    expect(permissionsFor('EDUCATOR')).toContain(PERMISSIONS.EDUCATION_MANAGE);
    expect(permissionsFor('UNKNOWN')).toEqual([]);
  });

  it('only staff with admin_users:read can list staff', async () => {
    const editor = await adminLogin(app, await createAdminUser({ role: 'STORY_EDITOR' }));
    expect((await api().get('/api/v1/admin/users').set(editor.auth)).status).toBe(403);
    const contentAdmin = await adminLogin(app, await createAdminUser({ role: 'CONTENT_ADMIN' }));
    const list = await api().get('/api/v1/admin/users').set(contentAdmin.auth);
    expect(list.status).toBe(200);
    expect(list.body.users.every((u) => u.passwordHash === undefined)).toBe(true);
  });

  it('only a Super Administrator can create staff and change roles', async () => {
    const contentAdmin = await adminLogin(app, await createAdminUser({ role: 'CONTENT_ADMIN' }));
    const body = { fullName: 'Reviewer One', email: 'reviewer@example.test', role: 'CULTURAL_REVIEWER', password: 'ReviewerPass123' };
    expect((await api().post('/api/v1/admin/users').set(contentAdmin.auth).send(body)).status).toBe(403);

    const sup = await adminLogin(app, await createAdminUser());
    const created = await api().post('/api/v1/admin/users').set(sup.auth).send(body);
    expect(created.status).toBe(201);
    expect(created.body.user).toMatchObject({ role: 'CULTURAL_REVIEWER', isActive: true });
    expect((await api().post('/api/v1/admin/users').set(sup.auth).send(body)).status).toBe(409);
    expect((await api().post('/api/v1/admin/users').set(sup.auth).send({ ...body, email: 'x@example.test', password: 'short' })).status).toBe(422);

    const changed = await api().patch(`/api/v1/admin/users/${created.body.user.id}`).set(sup.auth).send({ role: 'LANGUAGE_REVIEWER' });
    expect(changed.body.user.role).toBe('LANGUAGE_REVIEWER');
  });

  it('role changes and deactivation take effect immediately', async () => {
    const sup = await adminLogin(app, await createAdminUser());
    const editorCreds = await createAdminUser({ role: 'CONTENT_ADMIN' });
    const editor = await adminLogin(app, editorCreds);
    expect((await api().get('/api/v1/admin/users').set(editor.auth)).status).toBe(200);

    await api().patch(`/api/v1/admin/users/${editorCreds.user.id}`).set(sup.auth).send({ role: 'STORY_EDITOR' });
    expect((await api().get('/api/v1/admin/users').set(editor.auth)).status).toBe(403);

    await api().patch(`/api/v1/admin/users/${editorCreds.user.id}`).set(sup.auth).send({ isActive: false });
    expect((await api().get('/api/v1/admin/auth/me').set(editor.auth)).status).toBe(401);
  });

  it('prevents self-demotion and removing the last Super Administrator', async () => {
    const supCreds = await createAdminUser();
    const sup = await adminLogin(app, supCreds);
    expect((await api().patch(`/api/v1/admin/users/${supCreds.user.id}`).set(sup.auth).send({ role: 'EDUCATOR' })).status).toBe(403);

    const second = await createAdminUser();
    const secondSession = await adminLogin(app, second);
    // two supers: demoting one is fine
    expect((await api().patch(`/api/v1/admin/users/${supCreds.user.id}`).set(secondSession.auth).send({ role: 'EDUCATOR' })).status).toBe(200);
    // now 'second' is the last super; nobody else can remove it (and it cannot remove itself)
    expect((await api().patch(`/api/v1/admin/users/${second.user.id}`).set(secondSession.auth).send({ isActive: false })).status).toBe(403);
  });
});

describe('super administrator provisioning CLI', () => {
  const run = (args, password) =>
    execFileSync('node', ['scripts/create-admin.js', ...args], { env: { ...process.env, ADMIN_PASSWORD: password }, encoding: 'utf8', stdio: 'pipe' });

  it('creates the first super admin, refuses a second, and enforces password rules', async () => {
    expect(() => run(['--email', 'weak@example.test', '--name', 'Weak'], 'short')).toThrow();
    const out = run(['--email', 'Founder@Example.test', '--name', 'Founder'], 'FounderPass2026');
    expect(out).toMatch(/Created SUPER_ADMIN founder@example.test/);
    const row = await prisma.adminUser.findUnique({ where: { email: 'founder@example.test' } });
    expect(row.passwordHash).toMatch(/^\$argon2id\$/);

    expect(() => run(['--email', 'another@example.test', '--name', 'Another'], 'AnotherPass2026')).toThrow();
    expect(run(['--email', 'editor@example.test', '--name', 'Editor', '--role', 'STORY_EDITOR'], 'EditorPass2026')).toMatch(/STORY_EDITOR/);

    const login = await api().post('/api/v1/admin/auth/login').send({ email: 'founder@example.test', password: 'FounderPass2026' });
    expect(login.status).toBe(200);
  });
});
