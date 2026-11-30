import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { rm } from 'node:fs/promises';
import { prisma } from '../src/lib/prisma.js';
import { resetDb, createAdminUser, adminLogin, createTestApp, makePng, makeWav, registerParent } from './helpers.js';
import { uploadRoot } from '../src/modules/media/storage.js';
import { seedLibrary } from '../prisma/seed-data/seedLibrary.js';

const app = createTestApp();
const api = () => request(app);
const S = '/api/v1/admin/stories';
let editor, reviewer, publisher, langA, langB, sup, parent, png, wav;

beforeEach(async () => {
  await resetDb();
  await seedLibrary(prisma, { withSamples: true });
  editor = await adminLogin(app, await createAdminUser({ role: 'STORY_EDITOR' }));
  reviewer = await adminLogin(app, await createAdminUser({ role: 'CULTURAL_REVIEWER' }));
  publisher = await adminLogin(app, await createAdminUser({ role: 'CONTENT_ADMIN' }));
  langA = await adminLogin(app, await createAdminUser({ role: 'LANGUAGE_REVIEWER' }));
  langB = await adminLogin(app, await createAdminUser({ role: 'LANGUAGE_REVIEWER' }));
  sup = await adminLogin(app, await createAdminUser({ role: 'SUPER_ADMIN' }));
  parent = await registerParent(app);
  png ??= await makePng(1000, 625);
  wav ??= makeWav(2);
});
afterAll(() => rm(uploadRoot(), { recursive: true, force: true }));

const media = async (buf, name, purpose) => (await api().post('/api/v1/admin/media').set(editor.auth).field('purpose', purpose).attach('file', buf, name)).body.asset.id;

/** A 3-slide story with English text only. */
async function story() {
  const cat = await prisma.culturalCategory.findUnique({ where: { slug: 'festivals-and-celebrations' } });
  let s = (await api().post(S).set(editor.auth).send({ translations: { en: { title: 'New Year', description: 'A story.' } }, categoryIds: [cat.id], coverAssetId: await media(png, 'c.png', 'STORY_COVER') })).body.story;
  s = (await api().post(`${S}/${s.id}/characters`).set(editor.auth).send({ translations: { en: { name: 'Hana' } } })).body.story;
  for (let i = 1; i <= 3; i++) {
    s = (await api().post(`${S}/${s.id}/slides`).set(editor.auth).send({ illustrationAssetId: await media(png, 'i.png', 'SLIDE_ILLUSTRATION'), translations: { en: { text: `Page ${i}` } }, dialogue: i === 1 ? [{ characterId: s.characters[0].id, translations: { en: { line: 'Hello!' } } }] : [] })).body.story;
  }
  return s;
}

const lang = (s, l) => s.languageReport.languages.find((x) => x.language === l);
const act = (s, l, action, who, body = {}) => api().post(`${S}/${s.id}/languages/${l}/${action}`).set(who.auth).send(body);

/** Adds a full Amharic version (text only). */
async function addAmharic(s) {
  await api().patch(`${S}/${s.id}`).set(editor.auth).send({ translations: { am: { title: 'አዲስ ዓመት', description: 'ታሪክ።' } } });
  await api().patch(`${S}/${s.id}/characters/${s.characters[0].id}`).set(editor.auth).send({ translations: { am: { name: 'ሐና' } } });
  for (const [i, sl] of s.slides.entries()) {
    await api().patch(`${S}/${s.id}/slides/${sl.id}`).set(editor.auth).send({
      translations: { am: { text: `ገጽ ${i + 1}` } },
      ...(i === 0 ? { dialogue: [{ characterId: s.characters[0].id, translations: { en: { line: 'Hello!' }, am: { line: 'ሰላም!' } } }] } : {}),
    });
  }
  return (await api().get(`${S}/${s.id}`).set(editor.auth)).body.story;
}

async function publishEnglish(s) {
  await api().post(`${S}/${s.id}/submit`).set(editor.auth);
  await api().post(`${S}/${s.id}/approve`).set(reviewer.auth);
  await act(s, 'en', 'submit', editor);
  await act(s, 'en', 'approve', langA);
  const res = await api().post(`${S}/${s.id}/publish`).set(publisher.auth);
  expect(res.body.story.status).toBe('PUBLISHED');
  return res.body.story;
}

describe('language versions', () => {
  it('reports what is missing in each language', async () => {
    const s = await story();
    expect(lang(s, 'en')).toMatchObject({ exists: true, isOriginal: true, textComplete: true, status: 'DRAFT' });
    expect(lang(s, 'am')).toMatchObject({ exists: false, textComplete: false });
    expect(lang(s, 'am').missing).toEqual(expect.arrayContaining(['Title', 'Slide 1 text', 'Slide 1 dialogue', 'A character name']));
    expect(s.languageReport.isFullyMultilingual).toBe(false);
    const am = await addAmharic(s);
    expect(lang(am, 'am')).toMatchObject({ exists: true, textComplete: true, narration: { narrated: 0, total: 3, complete: false } });
  });

  it('reviews each language version independently with the right roles', async () => {
    let s = await story();
    expect((await act(s, 'am', 'submit', editor)).status).toBe(409); // no Amharic yet
    await api().patch(`${S}/${s.id}`).set(editor.auth).send({ translations: { am: { title: 'አዲስ ዓመት' } } });
    const incomplete = await act(s, 'am', 'submit', editor);
    expect(incomplete.status).toBe(422);
    expect(incomplete.body.error.details.map((d) => d.message)).toContain('Missing: Slide 1 text');

    s = await addAmharic(s);
    expect((await act(s, 'am', 'submit', editor)).body.story.languageReport.languages.find((l) => l.language === 'am').status).toBe('IN_REVIEW');
    expect((await act(s, 'am', 'approve', editor)).status).toBe(403); // editors cannot approve
    expect((await act(s, 'am', 'approve', reviewer)).status).toBe(403); // cultural ≠ language review

    // assignment: only the assigned reviewer may decide
    expect((await act(s, 'am', 'assign', editor, { reviewerId: langA.admin.id })).status).toBe(403);
    expect((await act(s, 'am', 'assign', publisher, { reviewerId: reviewer.admin.id })).status).toBe(422); // not a language reviewer
    await act(s, 'am', 'assign', publisher, { reviewerId: langA.admin.id });
    expect((await act(s, 'am', 'approve', langB)).status).toBe(403);
    expect((await act(s, 'am', 'reject', langA)).status).toBe(422); // notes required
    let res = await act(s, 'am', 'reject', langA, { notes: 'Use ሐና consistently' });
    expect(lang(res.body.story, 'am')).toMatchObject({ status: 'REJECTED', reviewNotes: 'Use ሐና consistently', assignedReviewerId: langA.admin.id });

    await act(s, 'am', 'submit', editor);
    res = await act(s, 'am', 'approve', langA);
    expect(lang(res.body.story, 'am').status).toBe('APPROVED');
    // English is untouched by Amharic review
    expect(lang(res.body.story, 'en').status).toBe('DRAFT');

    const reviewers = (await api().get(`${S}/reviewers/language`).set(publisher.auth)).body.reviewers.map((r) => r.id);
    expect(reviewers).toEqual(expect.arrayContaining([langA.admin.id, langB.admin.id, sup.admin.id]));
    expect(reviewers).not.toContain(reviewer.admin.id);
  });

  it('cannot publish until the original language is approved', async () => {
    const s = await story();
    await api().post(`${S}/${s.id}/submit`).set(editor.auth);
    await api().post(`${S}/${s.id}/approve`).set(reviewer.auth);
    const res = await api().post(`${S}/${s.id}/publish`).set(publisher.auth);
    expect(res.status).toBe(422);
    expect(res.body.error.details[0].message).toMatch(/original language version \(en\) must be approved/);
  });

  it('translating a published story never unpublishes it; editing the original does', async () => {
    let s = await story();
    s = await publishEnglish(s);
    s = await addAmharic(s);
    expect(s.status).toBe('PUBLISHED');
    await act(s, 'am', 'submit', editor);
    await act(s, 'am', 'approve', langA);
    // fix a typo in Amharic: only Amharic goes back to draft
    let after = (await api().patch(`${S}/${s.id}/slides/${s.slides[1].id}`).set(editor.auth).send({ translations: { am: { text: 'ገጽ ሁለት' } } })).body.story;
    expect(after.status).toBe('PUBLISHED');
    expect(lang(after, 'am').status).toBe('DRAFT');
    expect(lang(after, 'en').status).toBe('APPROVED');
    // editing English (the original) needs a full re-review
    after = (await api().patch(`${S}/${s.id}/slides/${s.slides[1].id}`).set(editor.auth).send({ translations: { en: { text: 'Page two' } } })).body.story;
    expect(after.status).toBe('DRAFT');
    expect(lang(after, 'en').status).toBe('DRAFT');
  });
});

describe('narration', () => {
  it('stores one track per slide and language, validates timings, and resets that language\'s review', async () => {
    let s = await story();
    const audio = await media(wav, 'n.wav', 'NARRATION');
    const N = (sl, l) => `${S}/${s.id}/slides/${sl.id}/narrations/${l}`;
    expect((await api().put(N(s.slides[0], 'en')).set(editor.auth).send({ mediaAssetId: await media(png, 'p.png', 'GENERAL') })).status).toBe(422); // not audio
    // timings must fit the text ("Page 1" = 6 characters) and the 2 s audio
    expect((await api().put(N(s.slides[0], 'en')).set(editor.auth).send({ mediaAssetId: audio, timings: [{ start: 0, end: 50, startMs: 0, endMs: 500 }] })).status).toBe(422);
    expect((await api().put(N(s.slides[0], 'en')).set(editor.auth).send({ mediaAssetId: audio, timings: [{ start: 0, end: 4, startMs: 0, endMs: 9000 }] })).status).toBe(422);
    const ok = await api().put(N(s.slides[0], 'en')).set(editor.auth).send({ mediaAssetId: audio, timings: [{ start: 0, end: 4, startMs: 0, endMs: 700 }, { start: 5, end: 6, startMs: 700, endMs: 1500 }] });
    expect(ok.status).toBe(200);
    s = ok.body.story;
    expect(s.slides[0].narrations.en).toMatchObject({ mediaAssetId: audio, timings: [{ start: 0, end: 4 }, { start: 5, end: 6 }] });
    expect(s.slides[0].narrations.en.audio.durationMs).toBe(2000);
    expect(lang(s, 'en').narration).toEqual({ narrated: 1, total: 3, complete: false });

    for (const sl of s.slides.slice(1)) s = (await api().put(N(sl, 'en')).set(editor.auth).send({ mediaAssetId: audio })).body.story;
    expect(lang(s, 'en').narration.complete).toBe(true);
    s = (await api().delete(N(s.slides[2], 'en')).set(editor.auth)).body.story;
    expect(lang(s, 'en').narration.narrated).toBe(2);
  });
});

describe('reading in three languages', () => {
  const read = (slug, l) => api().get(`/api/v1/stories/${slug}?lang=${l}`).set(parent.auth);

  it('shows only approved language versions, with matching narration, and reports full multilingual status', async () => {
    let s = await story();
    const audio = await media(wav, 'n.wav', 'NARRATION');
    for (const sl of s.slides) await api().put(`${S}/${s.id}/slides/${sl.id}/narrations/en`).set(editor.auth).send({ mediaAssetId: audio });
    s = await publishEnglish(s);
    s = await addAmharic(s);

    // Amharic not approved yet → English with a fallback flag
    let r = (await read(s.slug, 'am')).body.story;
    expect(r).toMatchObject({ title: 'New Year', language: 'en', isFallback: true, availableLanguages: ['en'], narrationLanguages: ['en'], isFullyMultilingual: false });
    expect(r.slides[0].narration).toMatchObject({ mimeType: 'audio/wav', durationMs: 2000 });
    expect(r.slides[0].narration.url).toMatch(/^http:\/\/127\.0\.0\.1:\d+\/media\/narration\//);

    await act(s, 'am', 'submit', editor);
    await act(s, 'am', 'approve', langA);
    r = (await read(s.slug, 'am')).body.story;
    expect(r).toMatchObject({ title: 'አዲስ ዓመት', language: 'am', isFallback: false });
    expect(r.availableLanguages.sort()).toEqual(['am', 'en']);
    expect(r.slides.map((x) => x.text)).toEqual(['ገጽ 1', 'ገጽ 2', 'ገጽ 3']);
    expect(r.slides[0].dialogue[0]).toMatchObject({ characterName: 'ሐና', line: 'ሰላም!' });
    expect(r.slides[0].narration).toBeNull(); // no Amharic narration yet: none is played, never the English one
    expect(r.narrationLanguages).toEqual(['en']);

    // Afaan Oromoo does not exist → original language
    expect((await read(s.slug, 'om')).body.story).toMatchObject({ language: 'en', isFallback: true });
  });

  it('cultural facts appear in a language only after that translation is approved', async () => {
    const fact = await prisma.culturalFact.findFirst({ where: { status: 'PUBLISHED', translations: { some: { title: 'Writing Somali' } } } });
    const F = `/api/v1/admin/library/facts/${fact.id}`;
    await api().patch(F).set(editor.auth).send({ translations: { am: { title: 'ሶማሊኛ መጻፍ (አዲስ)', body: 'አዲስ ጽሑፍ።' } } });
    const editedFact = (await api().get(F).set(editor.auth)).body.item;
    expect(editedFact.languageStatus).toMatchObject({ en: 'APPROVED', am: 'DRAFT' });

    const search = async (l, q) => (await api().get(`/api/v1/library/search?q=${encodeURIComponent(q)}&lang=${l}`).set(parent.auth)).body.facts;
    const shown = (await search('am', 'Somali')).find((f) => f.id === fact.id);
    expect(shown).toMatchObject({ language: 'en', isFallback: true }); // unapproved Amharic hidden
    expect(await search('am', 'አዲስ')).toHaveLength(0);

    expect((await api().post(`${F}/languages/am/approve`).set(editor.auth)).status).toBe(403);
    expect((await api().post(`${F}/languages/am/approve`).set(langA.auth)).body.item.languageStatus.am).toBe('APPROVED');
    expect((await search('am', 'አዲስ'))[0]).toMatchObject({ title: 'ሶማሊኛ መጻፍ (አዲስ)', language: 'am' });
  });
});
