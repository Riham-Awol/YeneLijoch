import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { prisma } from '../src/lib/prisma.js';
import { resetDb, registerParent, createTestApp, GOOD_PASSWORD } from './helpers.js';
import { ageOf, birthFields } from '../src/modules/children/children.service.js';

const app = createTestApp();
const api = () => request(app);
const child = (overrides = {}) => ({ nickname: 'Hana', age: 6, avatarKey: 'lion', preferredLanguage: 'am', narrationMode: 'AUTO', ...overrides });

beforeEach(resetDb);

describe('child profiles', () => {
  it('requires a parent token', async () => {
    expect((await api().get('/api/v1/children')).status).toBe(401);
    expect((await api().post('/api/v1/children').send(child())).status).toBe(401);
  });

  it('creates multiple profiles and lists only the parent\'s own', async () => {
    const p = await registerParent(app);
    const other = await registerParent(app);
    const a = await api().post('/api/v1/children').set(p.auth).send(child());
    expect(a.status).toBe(201);
    expect(a.body.child).toMatchObject({ nickname: 'Hana', age: 6, avatarKey: 'lion', preferredLanguage: 'am', narrationMode: 'AUTO' });
    expect(a.body.child.createdAt).toBeTruthy();
    await api().post('/api/v1/children').set(p.auth).send(child({ nickname: 'ዳዊት', age: 9, avatarKey: 'walia', preferredLanguage: 'om', narrationMode: 'ON_TAP' }));
    await api().post('/api/v1/children').set(other.auth).send(child({ nickname: 'Lensa' }));

    const list = await api().get('/api/v1/children').set(p.auth);
    expect(list.body.children.map((c) => c.nickname)).toEqual(['Hana', 'ዳዊት']);
  });

  it('accepts a date of birth but stores only year and month', async () => {
    const p = await registerParent(app);
    const year = new Date().getUTCFullYear() - 7;
    const res = await api().post('/api/v1/children').set(p.auth).send(child({ age: undefined, dateOfBirth: `${year}-01-01` }));
    expect(res.status).toBe(201);
    expect(res.body.child.age).toBe(7);
    const row = await prisma.childProfile.findUnique({ where: { id: res.body.child.id } });
    expect(row).toMatchObject({ birthYear: year, birthMonth: 1 });
    expect(Object.keys(row)).not.toContain('dateOfBirth');
  });

  it.each([
    ['no age or date of birth', { age: undefined }, 'age'],
    ['both age and date of birth', { dateOfBirth: '2019-01-01' }, 'age'],
    ['too young', { age: 1 }, 'age'],
    ['too old', { age: 13 }, 'age'],
    ['unknown avatar', { avatarKey: 'dragon' }, 'avatarKey'],
    ['unsupported language', { preferredLanguage: 'fr' }, 'preferredLanguage'],
    ['bad narration mode', { narrationMode: 'LOUD' }, 'narrationMode'],
    ['empty nickname', { nickname: '   ' }, 'nickname'],
    ['nickname with symbols', { nickname: '<script>' }, 'nickname'],
    ['long nickname', { nickname: 'x'.repeat(31) }, 'nickname'],
  ])('rejects %s', async (_l, override, field) => {
    const p = await registerParent(app);
    const res = await api().post('/api/v1/children').set(p.auth).send(child(override));
    expect(res.status).toBe(422);
    expect(res.body.error.details.map((d) => d.field)).toContain(field);
  });

  it('rejects a date of birth in the future or outside the age range', async () => {
    const p = await registerParent(app);
    const future = await api().post('/api/v1/children').set(p.auth).send(child({ age: undefined, dateOfBirth: '2999-01-01' }));
    expect(future.status).toBe(422);
    const old = await api().post('/api/v1/children').set(p.auth).send(child({ age: undefined, dateOfBirth: '1990-01-01' }));
    expect(old.status).toBe(422);
  });

  it('updates and deletes a profile', async () => {
    const p = await registerParent(app);
    const { body } = await api().post('/api/v1/children').set(p.auth).send(child());
    const upd = await api().patch(`/api/v1/children/${body.child.id}`).set(p.auth).send({ nickname: 'Hanni', age: 7, preferredLanguage: 'en', narrationMode: 'OFF', avatarKey: 'sun' });
    expect(upd.status).toBe(200);
    expect(upd.body.child).toMatchObject({ nickname: 'Hanni', age: 7, preferredLanguage: 'en', narrationMode: 'OFF', avatarKey: 'sun' });
    expect((await api().patch(`/api/v1/children/${body.child.id}`).set(p.auth).send({})).status).toBe(422);

    expect((await api().delete(`/api/v1/children/${body.child.id}`).set(p.auth)).status).toBe(204);
    expect((await api().get(`/api/v1/children/${body.child.id}`).set(p.auth)).status).toBe(404);
  });

  it('never exposes or changes another parent\'s profile', async () => {
    const owner = await registerParent(app);
    const intruder = await registerParent(app);
    const { body } = await api().post('/api/v1/children').set(owner.auth).send(child());
    const id = body.child.id;

    expect((await api().get(`/api/v1/children/${id}`).set(intruder.auth)).status).toBe(404);
    expect((await api().patch(`/api/v1/children/${id}`).set(intruder.auth).send({ nickname: 'Hacked' })).status).toBe(404);
    expect((await api().post(`/api/v1/children/${id}/activate`).set(intruder.auth)).status).toBe(404);
    expect((await api().delete(`/api/v1/children/${id}`).set(intruder.auth)).status).toBe(404);

    const still = await api().get(`/api/v1/children/${id}`).set(owner.auth);
    expect(still.body.child.nickname).toBe('Hana');
  });

  it('switches the active profile per device session', async () => {
    const p = await registerParent(app);
    const a = (await api().post('/api/v1/children').set(p.auth).send(child())).body.child;
    const b = (await api().post('/api/v1/children').set(p.auth).send(child({ nickname: 'Dawit' }))).body.child;

    expect((await api().get('/api/v1/children/active').set(p.auth)).body.child).toBeNull();
    expect((await api().post(`/api/v1/children/${a.id}/activate`).set(p.auth)).body.child.id).toBe(a.id);
    expect((await api().get('/api/v1/children/active').set(p.auth)).body.child.id).toBe(a.id);
    await api().post(`/api/v1/children/${b.id}/activate`).set(p.auth);
    expect((await api().get('/api/v1/children/active').set(p.auth)).body.child.nickname).toBe('Dawit');

    // a second device has its own active profile
    const login2 = await api().post('/api/v1/auth/login').send({ email: p.email, password: GOOD_PASSWORD });
    const auth2 = { Authorization: `Bearer ${login2.body.tokens.accessToken}` };
    expect((await api().get('/api/v1/children/active').set(auth2)).body.child).toBeNull();

    // deleting the active profile clears it
    await api().delete(`/api/v1/children/${b.id}`).set(p.auth);
    expect((await api().get('/api/v1/children/active').set(p.auth)).body.child).toBeNull();

    await api().post(`/api/v1/children/${a.id}/activate`).set(p.auth);
    expect((await api().delete('/api/v1/children/active').set(p.auth)).status).toBe(204);
    expect((await api().get('/api/v1/children/active').set(p.auth)).body.child).toBeNull();
  });

  it('enforces the per-parent profile limit', async () => {
    const p = await registerParent(app);
    const max = Number(process.env.MAX_CHILD_PROFILES || 8);
    for (let i = 0; i < max; i++) expect((await api().post('/api/v1/children').set(p.auth).send(child({ nickname: `Kid ${i}` }))).status).toBe(201);
    const res = await api().post('/api/v1/children').set(p.auth).send(child({ nickname: 'One too many' }));
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('PROFILE_LIMIT_REACHED');
  });

  it('lists the available avatars', async () => {
    const p = await registerParent(app);
    const res = await api().get('/api/v1/children/avatars').set(p.auth);
    expect(res.body.avatars.length).toBeGreaterThanOrEqual(10);
    expect(res.body.avatars[0]).toHaveProperty('key');
  });

  it('rejects malformed ids', async () => {
    const p = await registerParent(app);
    expect((await api().get('/api/v1/children/not-a-uuid').set(p.auth)).status).toBe(422);
  });
});

describe('age helpers', () => {
  const now = new Date(Date.UTC(2026, 5, 15)); // 15 June 2026
  it('computes ages from birth year/month', () => {
    expect(ageOf({ birthYear: 2020, birthMonth: 5 }, now)).toBe(6);
    expect(ageOf({ birthYear: 2020, birthMonth: 7 }, now)).toBe(5);
    expect(ageOf({ birthYear: 2020, birthMonth: null }, now)).toBe(6);
  });
  it('derives birth year from an age', () => {
    expect(birthFields({ age: 5 }, now)).toEqual({ birthYear: 2021, birthMonth: null });
  });
});
