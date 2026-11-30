import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { rm } from 'node:fs/promises';
import { prisma } from '../src/lib/prisma.js';
import { resetDb, createAdminUser, adminLogin, createTestApp, makePng, registerParent } from './helpers.js';
import { uploadRoot } from '../src/modules/media/storage.js';
import { seedLibrary } from '../prisma/seed-data/seedLibrary.js';

const app = createTestApp();
const api = () => request(app);
const S = '/api/v1/admin/stories';
let editor, reviewer, publisher, langReviewer, png;

beforeEach(async () => {
  await resetDb();
  await seedLibrary(prisma, { withSamples: true });
  editor = await adminLogin(app, await createAdminUser({ role: 'STORY_EDITOR' }));
  reviewer = await adminLogin(app, await createAdminUser({ role: 'CULTURAL_REVIEWER' }));
  publisher = await adminLogin(app, await createAdminUser({ role: 'CONTENT_ADMIN' }));
  langReviewer = await adminLogin(app, await createAdminUser({ role: 'LANGUAGE_REVIEWER' }));
  png ??= await makePng(1200, 750);
});
afterAll(() => rm(uploadRoot(), { recursive: true, force: true }));

const image = async (purpose = 'SLIDE_ILLUSTRATION') => (await api().post('/api/v1/admin/media').set(editor.auth).field('purpose', purpose).attach('file', png, 'img.png')).body.asset.id;
const category = (slug) => prisma.culturalCategory.findUnique({ where: { slug } });
const community = (slug) => prisma.culturalCommunity.findUnique({ where: { slug } });

async function newStory(extra = {}) {
  const res = await api().post(S).set(editor.auth).send({
    translations: { en: { title: 'Flowers for the New Year', description: 'Hana and her friends celebrate.', learningObjectives: 'Name the New Year flower\nKnow the month' } },
    categoryIds: [(await category('festivals-and-celebrations')).id],
    communityIds: [(await community('amhara')).id, (await community('oromo')).id],
    minAge: 4, maxAge: 8,
    ...extra,
  });
  expect(res.status).toBe(201);
  return res.body.story;
}

/** Builds a complete story with `n` illustrated slides and returns it. */
async function completeStory(n = 10) {
  let story = await newStory({ coverAssetId: await image('STORY_COVER') });
  story = (await api().post(`${S}/${story.id}/characters`).set(editor.auth).send({ translations: { en: { name: 'Hana', description: 'A curious girl, 6', clothingDescription: 'White dress with a green-yellow-red border' } }, visualNotes: 'Two hair puffs. Always smiling.' })).body.story;
  const hana = story.characters[0].id;
  for (let i = 1; i <= n; i++) {
    story = (await api().post(`${S}/${story.id}/slides`).set(editor.auth).send({
      illustrationAssetId: await image(),
      translations: { en: { text: `Page ${i} text.` } },
      dialogue: i === 2 ? [{ characterId: hana, translations: { en: { line: 'Look at the flowers!' } } }] : [],
    })).body.story;
  }
  return story;
}

async function approveLanguage(storyId, lang) {
  const st = (await api().get(`${S}/${storyId}`).set(editor.auth)).body.story;
  if (st.languageReport.languages.find((l) => l.language === lang).status !== 'IN_REVIEW') {
    expect((await api().post(`${S}/${storyId}/languages/${lang}/submit`).set(editor.auth)).status).toBe(200);
  }
  expect((await api().post(`${S}/${storyId}/languages/${lang}/approve`).set(langReviewer.auth)).status).toBe(200);
}

async function publish(storyId) {
  expect((await api().post(`${S}/${storyId}/submit`).set(editor.auth)).status).toBe(200);
  expect((await api().post(`${S}/${storyId}/approve`).set(reviewer.auth)).status).toBe(200);
  await approveLanguage(storyId, 'en');
  const res = await api().post(`${S}/${storyId}/publish`).set(publisher.auth);
  expect(res.body.story.status).toBe('PUBLISHED');
  return res.body.story;
}

describe('story editor (admin)', () => {
  it('step 1: creates a story with basic information and links', async () => {
    const s = await newStory();
    expect(s).toMatchObject({ slug: 'flowers-for-the-new-year', status: 'DRAFT', kind: 'FICTION', originalLanguage: 'en', minAge: 4, maxAge: 8 });
    expect(s.categories.map((c) => c.slug)).toEqual(['festivals-and-celebrations']);
    expect(s.communities.map((c) => c.slug).sort()).toEqual(['amhara', 'oromo']);
    expect((await api().post(S).set(editor.auth).send({ translations: { en: { title: 'X' } }, minAge: 9, maxAge: 4 })).status).toBe(422);
    expect((await api().post(S).set(reviewer.auth).send({ translations: { en: { title: 'X' } } })).status).toBe(403);
  });

  it('step 2: manages characters with reference images and consistency notes', async () => {
    const s = await newStory();
    const ref = await image('CHARACTER_REFERENCE');
    let story = (await api().post(`${S}/${s.id}/characters`).set(editor.auth).send({ referenceAssetId: ref, isFictional: true, visualNotes: 'Round face, two puffs', translations: { en: { name: 'Hana', clothingDescription: 'White dress' }, am: { name: 'ሐና' }, om: { name: 'Haanaa' } } })).body.story;
    const c = story.characters[0];
    expect(c).toMatchObject({ isFictional: true, visualNotes: 'Round face, two puffs', referenceAssetId: ref });
    expect(c.translations).toMatchObject({ en: { name: 'Hana', clothingDescription: 'White dress' }, am: { name: 'ሐና' }, om: { name: 'Haanaa' } });
    story = (await api().patch(`${S}/${s.id}/characters/${c.id}`).set(editor.auth).send({ translations: { en: { name: 'Hana B.' } } })).body.story;
    expect(story.characters[0].translations.en.name).toBe('Hana B.');
    // an audio file cannot be a character reference
    expect((await api().patch(`${S}/${s.id}/characters/${c.id}`).set(editor.auth).send({ referenceAssetId: '00000000-0000-4000-8000-000000000000' })).status).toBe(422);
  });

  it('step 3: adds, inserts, reorders and deletes slides with stable ids and explicit order', async () => {
    const s = await newStory();
    for (const t of ['A', 'B', 'C']) await api().post(`${S}/${s.id}/slides`).set(editor.auth).send({ translations: { en: { text: t } } });
    // insert at position 2
    let story = (await api().post(`${S}/${s.id}/slides`).set(editor.auth).send({ position: 2, translations: { en: { text: 'X' } } })).body.story;
    expect(story.slides.map((x) => [x.position, x.translations.en.text])).toEqual([[1, 'A'], [2, 'X'], [3, 'B'], [4, 'C']]);
    const ids = story.slides.map((x) => x.id);

    // reorder: C, A, X, B
    story = (await api().put(`${S}/${s.id}/slides/order`).set(editor.auth).send({ slideIds: [ids[3], ids[0], ids[1], ids[2]] })).body.story;
    expect(story.slides.map((x) => x.translations.en.text)).toEqual(['C', 'A', 'X', 'B']);
    expect(story.slides.map((x) => x.id)).toEqual([ids[3], ids[0], ids[1], ids[2]]); // ids never change
    expect((await api().put(`${S}/${s.id}/slides/order`).set(editor.auth).send({ slideIds: [ids[0], ids[1]] })).status).toBe(422);

    // delete the second slide: positions close the gap
    story = (await api().delete(`${S}/${s.id}/slides/${ids[0]}`).set(editor.auth)).body.story;
    expect(story.slides.map((x) => [x.position, x.translations.en.text])).toEqual([[1, 'C'], [2, 'X'], [3, 'B']]);
  });

  it('step 3: dialogue must use the story\'s characters, and facts can be attached', async () => {
    const s = await newStory();
    const other = await newStory({ slug: 'other' });
    const foreign = (await api().post(`${S}/${other.id}/characters`).set(editor.auth).send({ translations: { en: { name: 'Stranger' } } })).body.story.characters[0].id;
    const bad = await api().post(`${S}/${s.id}/slides`).set(editor.auth).send({ dialogue: [{ characterId: foreign, translations: { en: { line: 'Hi' } } }] });
    expect(bad.status).toBe(422);
    const fact = await prisma.culturalFact.findFirst({ where: { status: 'PUBLISHED' } });
    const story = (await api().post(`${S}/${s.id}/slides`).set(editor.auth).send({ factId: fact.id, translations: { en: { text: 'T' } } })).body.story;
    expect(story.slides[0].fact).toMatchObject({ id: fact.id, status: 'PUBLISHED' });
  });

  it('step 4: the checklist lists missing content and blocks submitting', async () => {
    const s = await newStory();
    await api().post(`${S}/${s.id}/slides`).set(editor.auth).send({ translations: { en: { text: 'Only text' } } });
    const check = (await api().get(`${S}/${s.id}/checklist`).set(editor.auth)).body;
    expect(check.complete).toBe(false);
    expect(check.problems.map((p) => p.code)).toEqual(expect.arrayContaining(['COVER', 'SLIDES', 'ILLUSTRATION']));
    const res = await api().post(`${S}/${s.id}/submit`).set(editor.auth);
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('CONTENT_INCOMPLETE');
  });

  it('publishes a complete 10-slide illustrated story through review', async () => {
    const story = await completeStory(10);
    expect(story.slides).toHaveLength(10);
    expect(story.checklist).toEqual([]);
    expect((await api().post(`${S}/${story.id}/publish`).set(publisher.auth)).status).toBe(409); // must be reviewed first
    const published = await publish(story.id);
    expect(published.publishedAt).toBeTruthy();
  });

  it('replacing an illustration keeps the slide text; editing text after publishing requires re-review', async () => {
    const story = await completeStory(3);
    await publish(story.id);
    const slide = story.slides[0];
    const newImage = await image();
    const after = (await api().patch(`${S}/${story.id}/slides/${slide.id}`).set(editor.auth).send({ illustrationAssetId: newImage })).body.story;
    expect(after.slides[0]).toMatchObject({ id: slide.id, illustrationAssetId: newImage, translations: { en: { text: 'Page 1 text.' } } });
    expect(after.status).toBe('DRAFT'); // any change is reviewed before children see it
  });

  it('only publishers can feature a story', async () => {
    const s = await newStory();
    expect((await api().patch(`${S}/${s.id}`).set(editor.auth).send({ isFeatured: true })).status).toBe(403);
    expect((await api().patch(`${S}/${s.id}`).set(publisher.auth).send({ isFeatured: true })).body.story.isFeatured).toBe(true);
  });
});

describe('reading stories (child-facing)', () => {
  let parent, child, other;
  const kid = () => ({ Authorization: parent.auth.Authorization });
  beforeEach(async () => {
    parent = await registerParent(app);
    child = (await api().post('/api/v1/children').set(parent.auth).send({ nickname: 'Hana', age: 6, avatarKey: 'lion' })).body.child;
    const p2 = await registerParent(app);
    other = { auth: p2.auth, child: (await api().post('/api/v1/children').set(p2.auth).send({ nickname: 'Other', age: 6, avatarKey: 'sun' })).body.child };
  });

  it('only published stories are visible', async () => {
    const draft = await newStory({ slug: 'draft-story' });
    const story = await completeStory(4);
    expect((await api().get('/api/v1/stories').set(kid())).body.total).toBe(0);
    expect((await api().get(`/api/v1/stories/${draft.id}`).set(kid())).status).toBe(404);
    await publish(story.id);
    const list = (await api().get('/api/v1/stories?age=6').set(kid())).body;
    expect(list.items.map((s) => s.slug)).toEqual(['flowers-for-the-new-year']);
    expect((await api().get('/api/v1/stories?age=10').set(kid())).body.total).toBe(0); // story is for 4–8
    expect((await api().get('/api/v1/stories?q=flowers').set(kid())).body.total).toBe(1);
  });

  it('returns the whole story for the reader, with images, dialogue and facts', async () => {
    const story = await completeStory(10);
    const fact = await prisma.culturalFact.findFirst({ where: { status: 'PUBLISHED' }, include: { translations: true } });
    await api().patch(`${S}/${story.id}/slides/${story.slides[2].id}`).set(editor.auth).send({ factId: fact.id });
    await publish(story.id);

    const res = await api().get('/api/v1/stories/flowers-for-the-new-year?lang=am').set(kid());
    const s = res.body.story;
    expect(s).toMatchObject({ title: 'Flowers for the New Year', language: 'en', isFallback: true, slideCount: 10 }); // no Amharic yet
    expect(s.learningObjectives).toEqual(['Name the New Year flower', 'Know the month']);
    expect(s.slides.map((x) => x.position)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(s.slides[0].illustration.variants['480']).toMatch(/\/media\//);
    expect(s.slides[1].dialogue[0]).toMatchObject({ characterName: 'Hana', line: 'Look at the flowers!' });
    expect(s.slides[2].fact.title).toBeTruthy();
    expect(s.characters[0]).toMatchObject({ name: 'Hana', isFictional: true });
  });

  it('home groups stories into featured, newest and collections', async () => {
    const story = await completeStory(3);
    await publish(story.id);
    await api().patch(`${S}/${story.id}`).set(publisher.auth).send({ isFeatured: true });
    const home = (await api().get('/api/v1/stories/home?lang=en').set(kid())).body;
    expect(home.featured.map((s) => s.id)).toEqual([story.id]);
    expect(home.collections.map((c) => `${c.type}:${c.slug}`)).toEqual(expect.arrayContaining(['category:festivals-and-celebrations', 'community:amhara', 'community:oromo']));
  });

  it('saves the reading position, resumes, and records completion', async () => {
    const story = await completeStory(10);
    await publish(story.id);
    const R = `/api/v1/children/${child.id}/reading`;
    expect((await api().get(`${R}/${story.id}`).set(kid())).body.progress).toBeNull();

    await api().put(`${R}/${story.id}`).set(kid()).send({ slideId: story.slides[3].id });
    let p = (await api().get(`${R}/${story.id}`).set(kid())).body.progress;
    expect(p).toMatchObject({ slideId: story.slides[3].id, slidePosition: 4, completed: false });

    // continue reading list
    const list = (await api().get(R).set(kid())).body.items;
    expect(list[0]).toMatchObject({ slidePosition: 4, story: { id: story.id } });

    // completing only counts on the last slide
    await api().put(`${R}/${story.id}`).set(kid()).send({ slideId: story.slides[5].id, completed: true });
    expect((await api().get(`${R}/${story.id}`).set(kid())).body.progress.completed).toBe(false);
    p = (await api().put(`${R}/${story.id}`).set(kid()).send({ slideId: story.slides[9].id, completed: true })).body.progress;
    expect(p).toMatchObject({ completed: true, timesCompleted: 1, slidePosition: 10 });

    // slides of another story are rejected
    const otherStory = await completeStory(3);
    expect((await api().put(`${R}/${story.id}`).set(kid()).send({ slideId: otherStory.slides[0].id })).status).toBe(422);
    // unpublished stories cannot be tracked
    expect((await api().put(`${R}/${otherStory.id}`).set(kid()).send({ slideId: otherStory.slides[0].id })).status).toBe(404);
  });

  it('bookmarks a story on a slide, moves the bookmark, and removes it', async () => {
    const story = await completeStory(5);
    await publish(story.id);
    const B = `/api/v1/children/${child.id}/bookmarks`;
    await api().put(`${B}/${story.id}`).set(kid()).send({ slideId: story.slides[1].id });
    await api().put(`${B}/${story.id}`).set(kid()).send({ slideId: story.slides[3].id });
    const list = (await api().get(B).set(kid())).body.items;
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ slideId: story.slides[3].id, story: { id: story.id } });
    expect((await api().delete(`${B}/${story.id}`).set(kid())).status).toBe(204);
    expect((await api().get(B).set(kid())).body.items).toHaveLength(0);
  });

  it('a parent cannot read or change another family\'s reading state', async () => {
    const story = await completeStory(3);
    await publish(story.id);
    expect((await api().get(`/api/v1/children/${other.child.id}/reading`).set(kid())).status).toBe(404);
    expect((await api().put(`/api/v1/children/${other.child.id}/bookmarks/${story.id}`).set(kid()).send({})).status).toBe(404);
    expect((await api().get('/api/v1/stories')).status).toBe(401);
  });
});
