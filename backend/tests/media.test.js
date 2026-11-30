import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { resetDb, createAdminUser, adminLogin, createTestApp, makePng, makeWav } from './helpers.js';
import { uploadRoot } from '../src/modules/media/storage.js';

const app = createTestApp();
const api = () => request(app);
let editor, reviewer;

beforeEach(async () => {
  await resetDb();
  editor = await adminLogin(app, await createAdminUser({ role: 'STORY_EDITOR' }));
  reviewer = await adminLogin(app, await createAdminUser({ role: 'CULTURAL_REVIEWER' }));
});
afterAll(() => rm(uploadRoot(), { recursive: true, force: true }));

const upload = (auth, buffer, name, purpose) => api().post('/api/v1/admin/media').set(auth).field('purpose', purpose).attach('file', buffer, name);

describe('media uploads', () => {
  it('converts an illustration to compressed WebP with responsive sizes and serves it', async () => {
    const res = await upload(editor.auth, await makePng(2000, 1250), 'slide.png', 'SLIDE_ILLUSTRATION');
    expect(res.status).toBe(201);
    const a = res.body.asset;
    expect(a).toMatchObject({ kind: 'IMAGE', purpose: 'SLIDE_ILLUSTRATION', mimeType: 'image/webp', width: 2000, height: 1250, originalName: 'slide.png' });
    expect(Object.keys(a.variants).sort()).toEqual(['1600', '480', '960']);
    expect(a.variants['480']).toMatchObject({ width: 480, height: 300 });

    // files exist and are served at /media
    const key = new URL(a.variants['960'].url).pathname.replace('/media/', '');
    expect((await stat(path.join(uploadRoot(), key))).size).toBeGreaterThan(0);
    const served = await api().get(new URL(a.variants['960'].url).pathname);
    expect(served.status).toBe(200);
    expect(served.headers['content-type']).toBe('image/webp');
  });

  it('never upscales small images', async () => {
    const a = (await upload(editor.auth, await makePng(600, 400), 'small.png', 'STORY_COVER')).body.asset;
    expect(Object.keys(a.variants)).toEqual(['480']);
  });

  it('accepts narration audio and reads its duration', async () => {
    const res = await upload(editor.auth, makeWav(2.5), 'narration.wav', 'NARRATION');
    expect(res.status).toBe(201);
    expect(res.body.asset).toMatchObject({ kind: 'AUDIO', mimeType: 'audio/wav', durationMs: 2500 });
  });

  it('rejects files that are not what they claim, tiny images, and wrong purposes', async () => {
    const fake = await upload(editor.auth, Buffer.from('<script>alert(1)</script>'), 'evil.png', 'SLIDE_ILLUSTRATION');
    expect(fake.status).toBe(422);
    expect(fake.body.error.code).toBe('INVALID_MEDIA');
    expect((await upload(editor.auth, await makePng(100, 100), 'icon.png', 'SLIDE_ILLUSTRATION')).status).toBe(422);
    expect((await upload(editor.auth, makeWav(1), 'sound.wav', 'SLIDE_ILLUSTRATION')).status).toBe(422);
    expect((await upload(editor.auth, await makePng(), 'pic.png', 'NARRATION')).status).toBe(422);
    expect((await api().post('/api/v1/admin/media').set(editor.auth).field('purpose', 'GENERAL')).status).toBe(422);
  });

  it('only content writers can upload; staff can list', async () => {
    expect((await upload(reviewer.auth, await makePng(), 'a.png', 'GENERAL')).status).toBe(403);
    await upload(editor.auth, await makePng(), 'a.png', 'STORY_COVER');
    await upload(editor.auth, makeWav(1), 'b.wav', 'NARRATION');
    const list = await api().get('/api/v1/admin/media?kind=AUDIO').set(reviewer.auth);
    expect(list.body.total).toBe(1);
  });
});
