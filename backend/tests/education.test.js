import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { rm } from 'node:fs/promises';
import { prisma } from '../src/lib/prisma.js';
import { resetDb, createAdminUser, adminLogin, createTestApp, makePng, makeWav, registerParent } from './helpers.js';
import { uploadRoot } from '../src/modules/media/storage.js';
import { bandForAge, starsFor } from '../src/modules/education/education.shared.js';

const app = createTestApp();
const api = () => request(app);
const E = '/api/v1/admin/education';
let educator, editor, reviewer, publisher, langA, parent, png, wav;

beforeEach(async () => {
  await resetDb();
  educator = await adminLogin(app, await createAdminUser({ role: 'EDUCATOR' }));
  editor = await adminLogin(app, await createAdminUser({ role: 'STORY_EDITOR' }));
  reviewer = await adminLogin(app, await createAdminUser({ role: 'CULTURAL_REVIEWER' }));
  publisher = await adminLogin(app, await createAdminUser({ role: 'CONTENT_ADMIN' }));
  langA = await adminLogin(app, await createAdminUser({ role: 'LANGUAGE_REVIEWER' }));
  parent = await registerParent(app);
  png ??= await makePng(600, 600);
  wav ??= makeWav(1);
});
afterAll(() => rm(uploadRoot(), { recursive: true, force: true }));

const media = async (buf, name, purpose = 'ACTIVITY') => (await api().post('/api/v1/admin/media').set(educator.auth).field('purpose', purpose).attach('file', buf, name)).body.asset.id;
const child = async (age, who = parent, preferredLanguage = 'en') => (await api().post('/api/v1/children').set(who.auth).send({ nickname: `Kid${age}`, avatarKey: 'lion', age, preferredLanguage })).body.child;

/** Review, approve the original language, publish. */
async function publish(path, item) {
  expect((await api().post(`${E}/${path}/${item.id}/submit`).set(educator.auth)).status).toBe(200);
  expect((await api().post(`${E}/${path}/${item.id}/approve`).set(reviewer.auth)).status).toBe(200);
  expect((await api().post(`${E}/${path}/${item.id}/languages/en/approve`).set(langA.auth)).status).toBe(200);
  const res = await api().post(`${E}/${path}/${item.id}/publish`).set(publisher.auth);
  expect(res.status).toBe(200);
  return res.body.item;
}

/** A quiz with one question of every type except story comprehension. */
async function fullQuiz() {
  let q = (await api().post(`${E}/quizzes`).set(educator.auth).send({ translations: { en: { title: 'Coffee time', instructions: 'Choose the right answer.' } }, minAge: 3, maxAge: 10 })).body.item;
  const add = async (body) => {
    const res = await api().post(`${E}/quizzes/${q.id}/questions`).set(educator.auth).send(body);
    expect(res.status, JSON.stringify(res.body)).toBe(201);
    q = res.body.item;
  };
  const img = await media(png, 'a.png');
  await add({ type: 'MULTIPLE_CHOICE', translations: { en: { prompt: 'What is the clay coffee pot called?' } }, options: [{ isCorrect: true, translations: { en: { text: 'Jebena' } } }, { translations: { en: { text: 'Mesob' } } }] });
  await add({ type: 'PICTURE_CHOICE', translations: { en: { prompt: 'Which one is the jebena?' } }, options: [{ isCorrect: true, imageAssetId: img }, { imageAssetId: img }] });
  await add({ type: 'TRUE_FALSE', answerTrue: true, translations: { en: { prompt: 'Coffee is served in small cups.' } } });
  await add({ type: 'AUDIO_CHOICE', audioAssetId: await media(wav, 's.wav'), translations: { en: { prompt: 'What makes this sound?' } }, options: [{ isCorrect: true, translations: { en: { text: 'A drum' } } }, { translations: { en: { text: 'A flute' } } }] });
  await add({
    type: 'MATCHING',
    minAge: 6,
    translations: { en: { prompt: 'Match each word with its meaning.' } },
    options: [
      { side: 'LEFT', matchKey: 'a', translations: { en: { text: 'Buna' } } },
      { side: 'RIGHT', matchKey: 'a', translations: { en: { text: 'Coffee' } } },
      { side: 'LEFT', matchKey: 'b', translations: { en: { text: 'Sini' } } },
      { side: 'RIGHT', matchKey: 'b', translations: { en: { text: 'Small cup' } } },
    ],
  });
  return q;
}

describe('age bands and stars', () => {
  it('maps ages to the three bands and always rewards finishing', () => {
    expect([2, 3, 5, 6, 8, 9, 10, 12].map(bandForAge)).toEqual(['3-5', '3-5', '3-5', '6-8', '6-8', '9-10', '9-10', '9-10']);
    expect([starsFor(0, 5), starsFor(3, 5), starsFor(5, 5), starsFor(null, null)]).toEqual([1, 2, 3, 3]);
  });
});

describe('quiz editor', () => {
  it('builds a quiz with every question type and enforces the checklist and workflow', async () => {
    expect((await api().post(`${E}/quizzes`).set(editor.auth).send({ translations: { en: { title: 'x' } } })).status).toBe(403);

    let q = (await api().post(`${E}/quizzes`).set(educator.auth).send({ translations: { en: { title: 'Empty' } } })).body.item;
    expect(q.slug).toBe('empty');
    expect(q.checklist).toContain('Add at least one question');
    expect((await api().post(`${E}/quizzes/${q.id}/submit`).set(educator.auth)).status).toBe(422);

    // incomplete question types are reported
    q = (await api().post(`${E}/quizzes/${q.id}/questions`).set(educator.auth).send({ type: 'MULTIPLE_CHOICE', translations: { en: { prompt: 'Pick' } }, options: [{ translations: { en: { text: 'A' } } }, { translations: { en: { text: 'B' } } }] })).body.item;
    expect(q.checklist).toContain('Question 1: mark exactly one correct answer');
    expect((await api().post(`${E}/quizzes/${q.id}/questions`).set(educator.auth).send({ type: 'STORY_COMPREHENSION', translations: { en: { prompt: 'Why?' } } })).status).toBe(422);
    expect((await api().post(`${E}/quizzes/${q.id}/questions`).set(educator.auth).send({ type: 'TRUE_FALSE', translations: { en: { prompt: 'Yes?' } }, options: [{ translations: { en: { text: 'A' } } }] })).status).toBe(422);

    const full = await fullQuiz();
    expect(full.questions.map((x) => x.type)).toEqual(['MULTIPLE_CHOICE', 'PICTURE_CHOICE', 'TRUE_FALSE', 'AUDIO_CHOICE', 'MATCHING']);
    expect(full.checklist).toEqual([]);

    // the educator cannot approve their own quiz; publishing needs the English version approved
    await api().post(`${E}/quizzes/${full.id}/submit`).set(educator.auth);
    expect((await api().post(`${E}/quizzes/${full.id}/approve`).set(educator.auth)).status).toBe(403);
    await api().post(`${E}/quizzes/${full.id}/approve`).set(reviewer.auth);
    const blocked = await api().post(`${E}/quizzes/${full.id}/publish`).set(publisher.auth);
    expect(blocked.status).toBe(422);
    expect(JSON.stringify(blocked.body)).toContain('Language Reviewer must approve the en version');
    expect((await api().post(`${E}/quizzes/${full.id}/languages/en/approve`).set(educator.auth)).status).toBe(403);
    await api().post(`${E}/quizzes/${full.id}/languages/en/approve`).set(langA.auth);
    expect((await api().post(`${E}/quizzes/${full.id}/publish`).set(publisher.auth)).body.item.status).toBe('PUBLISHED');

    // reordering questions is a content change: back to draft
    const ids = full.questions.map((x) => x.id).reverse();
    const reordered = (await api().put(`${E}/quizzes/${full.id}/questions/order`).set(educator.auth).send({ ids })).body.item;
    expect(reordered.questions.map((x) => x.id)).toEqual(ids);
    expect(reordered.status).toBe('DRAFT');
  });

  it('keeps other languages live when only a translation changes', async () => {
    let q = await fullQuiz();
    const mc = q.questions[0];
    // add the Amharic version of the title and the first question only: incomplete
    await api().patch(`${E}/quizzes/${q.id}`).set(educator.auth).send({ translations: { am: { title: 'የቡና ጊዜ' } } });
    q = (await api().patch(`${E}/quizzes/${q.id}/questions/${mc.id}`).set(educator.auth).send({ translations: { am: { prompt: 'የሸክላው የቡና ማፍያ ማን ይባላል?' } } })).body.item;
    const am = q.languageReport.find((l) => l.language === 'am');
    expect(am.complete).toBe(false);
    expect((await api().post(`${E}/quizzes/${q.id}/languages/am/approve`).set(langA.auth)).status).toBe(422);

    q = await publish('quizzes', q);
    // editing Amharic text does not unpublish the quiz
    q = (await api().patch(`${E}/quizzes/${q.id}`).set(educator.auth).send({ translations: { am: { title: 'የቡና ሰዓት' } } })).body.item;
    expect(q.status).toBe('PUBLISHED');
    // editing English text does
    q = (await api().patch(`${E}/quizzes/${q.id}`).set(educator.auth).send({ translations: { en: { title: 'Coffee hour' } } })).body.item;
    expect(q.status).toBe('DRAFT');
    expect(q.languageStatus.en).toBe('DRAFT');
  });
});

describe('quizzes for children', () => {
  it('adapts questions to age, scores first answers and awards stickers', async () => {
    const q = await publish('quizzes', await fullQuiz());
    const small = await child(4);
    const big = await child(7);

    const list = (await api().get(`/api/v1/children/${small.id}/activities`).set(parent.auth)).body;
    expect(list.ageBand).toBe('3-5');
    expect(list.quizzes[0]).toMatchObject({ id: q.id, questionCount: 4, bestStars: 0 });

    // the matching question is for 6+
    const forSmall = (await api().get(`/api/v1/children/${small.id}/quizzes/${q.id}`).set(parent.auth)).body.quiz;
    expect(forSmall.questions.map((x) => x.type)).not.toContain('MATCHING');
    const quiz = (await api().get(`/api/v1/children/${big.id}/quizzes/${q.id}?lang=am`).set(parent.auth)).body.quiz;
    expect(quiz.questions).toHaveLength(5);
    expect(quiz.isFallback).toBe(true); // no approved Amharic version
    expect(quiz.questions[3].audio.url).toMatch(/^http/);

    const [mc, pic, tf, audio, match] = quiz.questions;
    const left = match.options.filter((o) => o.side === 'LEFT');
    const right = (l) => match.options.find((o) => o.side === 'RIGHT' && o.matchKey === l.matchKey);
    const answers = [
      { questionId: mc.id, optionId: mc.options.find((o) => o.isCorrect).id },
      { questionId: pic.id, optionId: pic.options.find((o) => !o.isCorrect).id }, // wrong first try
      { questionId: tf.id, value: true },
      { questionId: audio.id, optionId: audio.options.find((o) => o.isCorrect).id },
      { questionId: match.id, pairs: left.map((l) => ({ leftId: l.id, rightId: right(l).id })) },
    ];
    const first = await api().post(`/api/v1/children/${big.id}/quizzes/${q.id}/attempts`).set(parent.auth).send({ language: 'en', answers, durationMs: 60000 });
    expect(first.status).toBe(201);
    expect(first.body.attempt).toMatchObject({ score: 4, maxScore: 5, stars: 2 });
    expect(first.body.newRewards).toEqual(['first-quiz']);
    expect(first.body.improved).toBe(false);

    answers[1].optionId = pic.options.find((o) => o.isCorrect).id;
    const second = (await api().post(`/api/v1/children/${big.id}/quizzes/${q.id}/attempts`).set(parent.auth).send({ language: 'en', answers })).body;
    expect(second.attempt.stars).toBe(3);
    expect(second.improved).toBe(true);
    expect(second.newRewards.sort()).toEqual(['getting-better', 'three-stars']);
    expect(second.result).toEqual({ bestStars: 3, completions: 2 });

    // a third, worse try never lowers the best result and earns nothing new
    const third = (await api().post(`/api/v1/children/${big.id}/quizzes/${q.id}/attempts`).set(parent.auth).send({ language: 'en', answers: [] })).body;
    expect(third.attempt).toMatchObject({ score: 0, stars: 1 });
    expect(third.result.bestStars).toBe(3);
    expect(third.newRewards).toEqual([]);

    const rewards = (await api().get(`/api/v1/children/${big.id}/rewards`).set(parent.auth)).body;
    expect(rewards.stickers.filter((s) => s.earned).map((s) => s.key).sort()).toEqual(['first-quiz', 'getting-better', 'three-stars']);
    expect(rewards.totalStars).toBe(3);

    // answers for another quiz's questions are rejected; other parents' children are hidden
    expect((await api().post(`/api/v1/children/${big.id}/quizzes/${q.id}/attempts`).set(parent.auth).send({ language: 'en', answers: [{ questionId: crypto.randomUUID(), value: true }] })).status).toBe(422);
    const other = await registerParent(app);
    expect((await api().get(`/api/v1/children/${big.id}/quizzes/${q.id}`).set(other.auth)).status).toBe(404);
  });

  it('hides drafts and activities outside the child’s age range', async () => {
    const q = await fullQuiz();
    const kid = await child(6);
    expect((await api().get(`/api/v1/children/${kid.id}/quizzes/${q.id}`).set(parent.auth)).status).toBe(404);
    await api().patch(`${E}/quizzes/${q.id}`).set(educator.auth).send({ minAge: 8, maxAge: 10 });
    await publish('quizzes', q);
    expect((await api().get(`/api/v1/children/${kid.id}/activities`).set(parent.auth)).body.quizzes).toEqual([]);
  });
});

describe('games', () => {
  it('validates each game type and adapts settings to the age band', async () => {
    const img = await media(png, 'p.png');
    const sound = await media(wav, 's.wav');
    const make = async (type, extra = {}) => (await api().post(`${E}/games`).set(educator.auth).send({ type, translations: { en: { title: `${type} game` } }, ...extra })).body.item;
    const addItem = async (g, body) => (await api().post(`${E}/games/${g.id}/items`).set(educator.auth).send(body)).body.item;

    let sorting = await make('PICTURE_SORTING');
    expect(sorting.checklist).toContain('Add at least 2 groups');
    sorting = await addItem(sorting, { kind: 'GROUP', groupKey: 'coffee', translations: { en: { label: 'Coffee ceremony' } } });
    sorting = await addItem(sorting, { kind: 'GROUP', groupKey: 'new-year', translations: { en: { label: 'New Year' } } });
    sorting = await addItem(sorting, { imageAssetId: img, groupKey: 'coffee' });
    sorting = await addItem(sorting, { imageAssetId: img, groupKey: 'nowhere' });
    expect(sorting.checklist).toContain('Every picture must belong to one of the groups');
    sorting = (await api().patch(`${E}/games/${sorting.id}/items/${sorting.items[3].id}`).set(educator.auth).send({ groupKey: 'new-year' })).body.item;
    expect(sorting.checklist).toEqual([]);

    let listening = await make('LISTENING');
    listening = await addItem(listening, { imageAssetId: img, translations: { en: { label: 'Kebero' } } });
    listening = await addItem(listening, { imageAssetId: img, audioAssetId: sound, translations: { en: { label: 'Krar' } } });
    expect(listening.checklist).toContain('Every picture needs its sound');

    expect((await api().post(`${E}/games`).set(educator.auth).send({ type: 'COLORING', translations: { en: { title: 'Colour' } }, config: { palette: ['red'] } })).status).toBe(422);
    let coloring = await make('COLORING', { config: { palette: ['#FFD700', '#2E7D32'] } });
    expect(coloring.checklist).toContain('Upload the line-art picture to colour');
    coloring = (await api().patch(`${E}/games/${coloring.id}`).set(educator.auth).send({ imageAssetId: img })).body.item;
    expect(coloring.checklist).toEqual([]);

    let memory = await make('MEMORY_CARDS', { config: { perBand: { '3-5': 2 } } });
    for (let i = 0; i < 3; i++) memory = await addItem(memory, { imageAssetId: img });
    memory = await publish('games', memory);
    coloring = await publish('games', coloring);

    const small = await child(3);
    const big = await child(9);
    const g1 = (await api().get(`/api/v1/children/${small.id}/games/${memory.id}`).set(parent.auth)).body.game;
    const g2 = (await api().get(`/api/v1/children/${big.id}/games/${memory.id}`).set(parent.auth)).body.game;
    expect([g1.settings.count, g2.settings.count]).toEqual([2, 8]); // admin override for 3–5, default for 9–10
    expect(g1.items).toHaveLength(3);
    const c = (await api().get(`/api/v1/children/${small.id}/games/${coloring.id}`).set(parent.auth)).body.game;
    expect(c.settings.palette).toEqual(['#FFD700', '#2E7D32']);
    expect(c.image.url).toMatch(/^http/);

    // unfinished games earn nothing; finishing earns stars and stickers
    const quit = (await api().post(`/api/v1/children/${small.id}/games/${memory.id}/attempts`).set(parent.auth).send({ completed: false })).body;
    expect(quit).toMatchObject({ attempt: { stars: 0 }, newRewards: [] });
    const done = (await api().post(`/api/v1/children/${small.id}/games/${coloring.id}/attempts`).set(parent.auth).send({ completed: true, durationMs: 90000 })).body;
    expect(done.attempt.stars).toBe(3);
    expect(done.newRewards.sort()).toEqual(['colorist', 'first-game', 'three-stars']);
    expect((await api().post(`/api/v1/children/${small.id}/games/${memory.id}/attempts`).set(parent.auth).send({ completed: true, score: 5, maxScore: 3 })).status).toBe(422);
  });
});

describe('vocabulary', () => {
  it('shows only approved languages, with pronunciation, and rewards exploring', async () => {
    const img = await media(png, 'w.png', 'VOCABULARY');
    const audio = await media(wav, 'jebena.wav', 'VOCABULARY');
    const words = [];
    for (let i = 0; i < 5; i++) {
      const res = await api()
        .post(`${E}/vocabulary`)
        .set(educator.auth)
        .send({ imageAssetId: img, translations: { en: { word: `Word ${i}`, definition: 'A thing.' }, am: { word: `ቃል ${i}`, transliteration: `qal ${i}`, definition: 'ነገር።', pronunciationAssetId: audio } } });
      expect(res.status, JSON.stringify(res.body)).toBe(201);
      words.push(res.body.item);
    }
    expect(words[0].slug).toBe('word-0');
    expect(words[0].pronunciation.am.url).toMatch(/^http/);

    const w = words[0];
    await api().post(`${E}/vocabulary/${w.id}/submit`).set(educator.auth);
    await api().post(`${E}/vocabulary/${w.id}/approve`).set(reviewer.auth);
    await api().post(`${E}/vocabulary/${w.id}/publish`).set(publisher.auth);
    const kid = await child(5, parent, 'am');
    // no language version approved yet: hidden
    expect((await api().get(`/api/v1/children/${kid.id}/vocabulary`).set(parent.auth)).body.items).toEqual([]);
    await api().post(`${E}/vocabulary/${w.id}/languages/am/approve`).set(langA.auth);
    const list = (await api().get(`/api/v1/children/${kid.id}/vocabulary`).set(parent.auth)).body.items;
    expect(list[0]).toMatchObject({ language: 'am', word: 'ቃል 0', transliteration: 'qal 0', otherLanguages: [], explored: false });
    expect(list[0].pronunciation.url).toMatch(/^http/);
    await api().post(`${E}/vocabulary/${w.id}/languages/en/approve`).set(langA.auth);
    expect((await api().get(`/api/v1/children/${kid.id}/vocabulary`).set(parent.auth)).body.items[0].otherLanguages.map((o) => o.word)).toEqual(['Word 0']);

    for (const x of words.slice(1)) {
      await prisma.vocabularyWord.update({ where: { id: x.id }, data: { status: 'PUBLISHED' } });
      await prisma.vocabularyTranslation.updateMany({ where: { wordId: x.id }, data: { status: 'APPROVED' } });
    }
    let last;
    for (const x of words) last = (await api().post(`/api/v1/children/${kid.id}/vocabulary/${x.id}/explored`).set(parent.auth)).body;
    expect(last).toEqual({ wordsExplored: 5, newRewards: ['word-explorer'] });
    // exploring the same word again is not new progress
    expect((await api().post(`/api/v1/children/${kid.id}/vocabulary/${w.id}/explored`).set(parent.auth)).body).toEqual({ wordsExplored: 5, newRewards: [] });
  });
});

describe('sample activities seed', () => {
  it('seeds complete, published activities that children can open', async () => {
    const { seedLibrary } = await import('../prisma/seed-data/seedLibrary.js');
    const { seedStories } = await import('../prisma/seed-data/seedStories.js');
    const { seedActivities } = await import('../prisma/seed-data/seedActivities.js');
    const { quizProblems, gameProblems } = await import('../src/modules/education/education.shared.js');
    await seedLibrary(prisma, { withSamples: true });
    await seedStories(prisma, { withSamples: true });
    expect(await seedActivities(prisma, { withSamples: true })).toEqual({ words: 10, quizzes: 2, games: 6 });
    expect(await seedActivities(prisma, { withSamples: true })).toEqual({ words: 0, quizzes: 0, games: 0 });

    const quizzes = await prisma.quiz.findMany({ include: { translations: true, questions: { include: { translations: true, options: { include: { translations: true } } } } } });
    for (const q of quizzes) expect(quizProblems(q), q.slug).toEqual([]);
    const games = await prisma.game.findMany({ include: { translations: true, items: { include: { translations: true } } } });
    for (const g of games) expect(gameProblems(g), g.slug).toEqual([]);

    // matching and sorting games start at age 4
    const kid = await child(3);
    const acts = (await api().get(`/api/v1/children/${kid.id}/activities`).set(parent.auth)).body;
    expect(acts.quizzes).toHaveLength(2);
    expect(acts.vocabularyCount).toBe(10);
    expect(acts.games.map((g) => g.type).sort()).toEqual(['COLORING', 'MEMORY_CARDS', 'STORY_PUZZLE', 'STORY_PUZZLE']);
    const puzzle = acts.games.find((g) => g.type === 'STORY_PUZZLE');
    const game = (await api().get(`/api/v1/children/${kid.id}/games/${puzzle.id}`).set(parent.auth)).body.game;
    expect(game.settings).toMatchObject({ count: 3, unit: 'pictures' });
    expect(game.items.length).toBeGreaterThanOrEqual(5);
  });
});
