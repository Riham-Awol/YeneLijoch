import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { validate } from '../../middleware/validate.js';
import { requireParent } from '../../middleware/auth.js';
import { ApiError } from '../../utils/ApiError.js';
import { paginate, paginationFields } from '../../lib/pagination.js';
import { langSchema } from '../../lib/i18n.js';
import { mediaUrl } from '../../lib/requestContext.js';
import { imageForApp } from '../media/media.service.js';
import { ageOf } from '../children/children.service.js';
import { activityAge, bandForAge, gameSettings, starsFor } from './education.shared.js';
import { REWARD_KEYS, recordResult } from './rewards.js';

/*
 * Child-facing activities: /api/v1/children/:childId/{activities,quizzes,games,vocabulary,rewards}.
 * Only PUBLISHED activities for the child's age are shown, in an approved language version.
 * Quizzes include the correct answers so the app can respond instantly; the score is always
 * recalculated here from the child's first answers.
 */

const childParams = z.object({ childId: z.uuid() });
const langQuery = z.object({ lang: langSchema.optional() });
const invalid = (details) => new ApiError(422, 'VALIDATION_ERROR', 'Some fields are invalid', details);

async function ownedChild(req) {
  const child = await prisma.childProfile.findFirst({ where: { id: req.valid.params.childId, parentId: req.auth.parentId } });
  if (!child) throw ApiError.notFound('Child profile not found');
  const age = activityAge(ageOf(child));
  return { child, age, band: bandForAge(age), lang: req.valid.query?.lang ?? child.preferredLanguage };
}

const forAge = (age) => ({ status: 'PUBLISHED', minAge: { lte: age }, maxAge: { gte: age } });
const audioForApp = (m) => (m && !m.archivedAt ? { url: mediaUrl(m.url), mimeType: m.mimeType, durationMs: m.durationMs } : null);

/** Requested language if its version is approved, else the original language. */
function shownLanguage(activity, lang) {
  const ok = activity.translations.some((t) => t.language === lang && t.status === 'APPROVED');
  return ok ? lang : activity.originalLanguage;
}
const textIn = (rows, lang, original) => rows.find((r) => r.language === lang) || rows.find((r) => r.language === original) || rows[0] || null;

async function resultsFor(childId, kind, ids) {
  if (!ids.length) return new Map();
  const rows = await prisma.learningActivityResult.findMany({ where: { childId, kind, activityId: { in: ids } } });
  return new Map(rows.map((r) => [r.activityId, r]));
}
const progressJson = (r) => ({ bestStars: r?.bestStars ?? 0, completions: r?.completions ?? 0 });

const quizInclude = {
  translations: true,
  story: { select: { id: true, slug: true } },
  questions: {
    orderBy: { position: 'asc' },
    include: {
      translations: { include: { promptAudio: true } },
      image: true,
      audio: true,
      options: { orderBy: { position: 'asc' }, include: { translations: true, image: true } },
    },
  },
};
const gameInclude = { translations: true, image: true, story: { select: { id: true, slug: true } }, items: { orderBy: { position: 'asc' }, include: { translations: true, image: true, audio: true } } };

function quizForChild(quiz, lang, age, band) {
  const shown = shownLanguage(quiz, lang);
  const orig = quiz.originalLanguage;
  const header = textIn(quiz.translations, shown, orig);
  return {
    id: quiz.id,
    slug: quiz.slug,
    title: header?.title ?? '',
    instructions: header?.instructions ?? null,
    language: shown,
    isFallback: shown !== lang,
    ageBand: band,
    story: quiz.story,
    questions: quiz.questions
      .filter((q) => q.minAge <= age)
      .map((q) => {
        const t = textIn(q.translations, shown, orig);
        return {
          id: q.id,
          type: q.type,
          prompt: t?.prompt ?? '',
          explanation: t?.explanation ?? null,
          promptAudio: audioForApp(t?.promptAudio),
          image: imageForApp(q.image),
          audio: audioForApp(q.audio),
          answerTrue: q.type === 'TRUE_FALSE' ? q.answerTrue : null,
          options: q.options.map((o) => ({ id: o.id, text: textIn(o.translations, shown, orig)?.text ?? null, image: imageForApp(o.image), isCorrect: o.isCorrect, side: o.side, matchKey: o.matchKey })),
        };
      }),
  };
}

/** One point per question answered correctly at the first try. Matching needs every pair right. */
function scoreQuiz(questions, answers) {
  const byId = new Map(answers.map((a) => [a.questionId, a]));
  const unknown = answers.find((a) => !questions.some((q) => q.id === a.questionId));
  if (unknown) throw invalid([{ field: 'answers', message: 'An answer is for a question that is not in this quiz' }]);
  const checked = questions.map((q) => {
    const a = byId.get(q.id);
    let correct = false;
    if (a) {
      if (q.type === 'TRUE_FALSE') correct = a.value === q.answerTrue;
      else if (q.type === 'MATCHING') {
        const left = q.options.filter((o) => o.side === 'LEFT');
        const pairs = a.pairs ?? [];
        correct =
          pairs.length === left.length &&
          left.every((l) => {
            const p = pairs.find((x) => x.leftId === l.id);
            const right = p && q.options.find((o) => o.id === p.rightId && o.side === 'RIGHT');
            return !!right && right.matchKey === l.matchKey;
          });
      } else correct = !!q.options.find((o) => o.id === a.optionId)?.isCorrect;
    }
    return { questionId: q.id, answered: !!a, correct };
  });
  return { checked, score: checked.filter((c) => c.correct).length, maxScore: questions.length };
}

const answerSchema = z.object({
  questionId: z.uuid(),
  optionId: z.uuid().optional(),
  value: z.boolean().optional(),
  pairs: z.array(z.object({ leftId: z.uuid(), rightId: z.uuid() })).max(12).optional(),
});

export function educationRoutes() {
  const r = Router();
  r.use(requireParent);

  /** Everything the child can do now, adapted to their age band. */
  r.get('/:childId/activities', validate({ params: childParams, query: langQuery.extend({ storyId: z.uuid().optional() }) }), async (req, res) => {
    const { child, age, band, lang } = await ownedChild(req);
    const story = req.valid.query.storyId ? { storyId: req.valid.query.storyId } : {};
    const [quizzes, games, vocabularyCount] = await Promise.all([
      prisma.quiz.findMany({ where: { ...forAge(age), ...story }, include: { translations: true, story: { select: { id: true, slug: true } }, questions: { select: { minAge: true } } }, orderBy: { publishedAt: 'desc' } }),
      prisma.game.findMany({ where: { ...forAge(age), ...story }, include: { translations: true, image: true, story: { select: { id: true, slug: true } }, items: { take: 1, orderBy: { position: 'asc' }, include: { image: true } } }, orderBy: { publishedAt: 'desc' } }),
      prisma.vocabularyWord.count({ where: { ...forAge(age), ...story, translations: { some: { status: 'APPROVED' } } } }),
    ]);
    const [qr, gr] = await Promise.all([resultsFor(child.id, 'QUIZ', quizzes.map((q) => q.id)), resultsFor(child.id, 'GAME', games.map((g) => g.id))]);
    res.json({
      ageBand: band,
      quizzes: quizzes
        .map((q) => {
          const shown = shownLanguage(q, lang);
          return { id: q.id, slug: q.slug, title: textIn(q.translations, shown, q.originalLanguage)?.title ?? '', language: shown, story: q.story, questionCount: q.questions.filter((x) => x.minAge <= age).length, ...progressJson(qr.get(q.id)) };
        })
        .filter((q) => q.questionCount > 0),
      games: games.map((g) => {
        const shown = shownLanguage(g, lang);
        return { id: g.id, slug: g.slug, type: g.type, title: textIn(g.translations, shown, g.originalLanguage)?.title ?? '', language: shown, story: g.story, image: imageForApp(g.image ?? g.items[0]?.image), ...progressJson(gr.get(g.id)) };
      }),
      vocabularyCount,
    });
  });

  r.get('/:childId/quizzes/:quizId', validate({ params: childParams.extend({ quizId: z.uuid() }), query: langQuery }), async (req, res) => {
    const { age, band, lang } = await ownedChild(req);
    const quiz = await prisma.quiz.findFirst({ where: { id: req.valid.params.quizId, ...forAge(age) }, include: quizInclude });
    if (!quiz) throw ApiError.notFound('Quiz not found');
    res.json({ quiz: quizForChild(quiz, lang, age, band) });
  });

  r.post(
    '/:childId/quizzes/:quizId/attempts',
    validate({ params: childParams.extend({ quizId: z.uuid() }), body: z.object({ language: langSchema, durationMs: z.number().int().min(0).max(86_400_000).optional(), answers: z.array(answerSchema).max(100) }) }),
    async (req, res) => {
      const { child, age, band } = await ownedChild(req);
      const quiz = await prisma.quiz.findFirst({ where: { id: req.valid.params.quizId, ...forAge(age) }, include: quizInclude });
      if (!quiz) throw ApiError.notFound('Quiz not found');
      const questions = quiz.questions.filter((q) => q.minAge <= age);
      const { checked, score, maxScore } = scoreQuiz(questions, req.body.answers);
      const stars = starsFor(score, maxScore);
      const out = await prisma.$transaction(async (tx) => {
        const attempt = await tx.quizAttempt.create({ data: { childId: child.id, quizId: quiz.id, language: req.body.language, ageBand: band, score, maxScore, stars, answers: req.body.answers, durationMs: req.body.durationMs ?? null } });
        return { attempt, ...(await recordResult(tx, { childId: child.id, kind: 'QUIZ', activityId: quiz.id, stars, score, maxScore })) };
      });
      res.status(201).json({ attempt: { id: out.attempt.id, score, maxScore, stars, questions: checked }, result: progressJson(out.result), improved: out.improved, newRewards: out.newRewards });
    },
  );

  r.get('/:childId/games/:gameId', validate({ params: childParams.extend({ gameId: z.uuid() }), query: langQuery }), async (req, res) => {
    const { age, band, lang } = await ownedChild(req);
    const game = await prisma.game.findFirst({ where: { id: req.valid.params.gameId, ...forAge(age) }, include: gameInclude });
    if (!game) throw ApiError.notFound('Game not found');
    const shown = shownLanguage(game, lang);
    const header = textIn(game.translations, shown, game.originalLanguage);
    res.json({
      game: {
        id: game.id,
        slug: game.slug,
        type: game.type,
        title: header?.title ?? '',
        instructions: header?.instructions ?? null,
        language: shown,
        isFallback: shown !== lang,
        ageBand: band,
        settings: gameSettings(game, band),
        story: game.story,
        image: imageForApp(game.image),
        items: game.items.map((i) => ({ id: i.id, kind: i.kind, groupKey: i.groupKey, label: textIn(i.translations, shown, game.originalLanguage)?.label ?? null, image: imageForApp(i.image), audio: audioForApp(i.audio) })),
      },
    });
  });

  r.post(
    '/:childId/games/:gameId/attempts',
    validate({
      params: childParams.extend({ gameId: z.uuid() }),
      body: z
        .object({ completed: z.boolean(), score: z.number().int().min(0).max(1000).optional(), maxScore: z.number().int().min(1).max(1000).optional(), durationMs: z.number().int().min(0).max(86_400_000).optional() })
        .refine((v) => (v.score === undefined) === (v.maxScore === undefined) && (v.score ?? 0) <= (v.maxScore ?? 0), { path: ['score'], message: 'Send score and maxScore together, with score ≤ maxScore' }),
    }),
    async (req, res) => {
      const { child, age, band } = await ownedChild(req);
      const game = await prisma.game.findFirst({ where: { id: req.valid.params.gameId, ...forAge(age) } });
      if (!game) throw ApiError.notFound('Game not found');
      const { completed, score = null, maxScore = null, durationMs = null } = req.body;
      const stars = completed ? starsFor(score, maxScore) : 0;
      const out = await prisma.$transaction(async (tx) => {
        const attempt = await tx.gameAttempt.create({ data: { childId: child.id, gameId: game.id, ageBand: band, completed, score, maxScore, stars, durationMs } });
        return { attempt, ...(await recordResult(tx, { childId: child.id, kind: 'GAME', activityId: game.id, stars, score, maxScore, completed })) };
      });
      res.status(201).json({ attempt: { id: out.attempt.id, completed, score, maxScore, stars }, result: progressJson(out.result), improved: out.improved, newRewards: out.newRewards });
    },
  );

  /** Words with a picture, the word in every approved language, and pronunciation where recorded. */
  r.get('/:childId/vocabulary', validate({ params: childParams, query: langQuery.extend({ ...paginationFields, storyId: z.uuid().optional(), communityId: z.uuid().optional() }) }), async (req, res) => {
    const { child, age, lang } = await ownedChild(req);
    const f = req.valid.query;
    const page = await paginate(prisma, 'vocabularyWord', {
      where: { ...forAge(age), translations: { some: { status: 'APPROVED' } }, ...(f.storyId ? { storyId: f.storyId } : {}), ...(f.communityId ? { communityId: f.communityId } : {}) },
      include: { image: true, translations: { where: { status: 'APPROVED' }, include: { pronunciation: true } } },
      orderBy: { slug: 'asc' },
      page: f.page,
      pageSize: f.pageSize,
    });
    const explored = await resultsFor(child.id, 'VOCABULARY', page.items.map((w) => w.id));
    const word = (t) => ({ language: t.language, word: t.word, transliteration: t.transliteration, definition: t.definition, example: t.example, pronunciation: audioForApp(t.pronunciation) });
    res.json({
      ...page,
      items: page.items.map((w) => {
        const main = w.translations.find((t) => t.language === lang) || w.translations.find((t) => t.language === 'en') || w.translations[0];
        return { id: w.id, slug: w.slug, image: imageForApp(w.image), ...word(main), isFallback: main.language !== lang, otherLanguages: w.translations.filter((t) => t !== main).map(word), explored: explored.has(w.id) };
      }),
    });
  });

  r.post('/:childId/vocabulary/:wordId/explored', validate({ params: childParams.extend({ wordId: z.uuid() }) }), async (req, res) => {
    const { child, age } = await ownedChild(req);
    const w = await prisma.vocabularyWord.findFirst({ where: { id: req.valid.params.wordId, ...forAge(age), translations: { some: { status: 'APPROVED' } } } });
    if (!w) throw ApiError.notFound('Word not found');
    const out = await prisma.$transaction((tx) => recordResult(tx, { childId: child.id, kind: 'VOCABULARY', activityId: w.id, stars: 0 }));
    const wordsExplored = await prisma.learningActivityResult.count({ where: { childId: child.id, kind: 'VOCABULARY' } });
    res.json({ wordsExplored, newRewards: out.newRewards });
  });

  /** The sticker book: every sticker, earned or still to discover. */
  r.get('/:childId/rewards', validate({ params: childParams }), async (req, res) => {
    const { child } = await ownedChild(req);
    const [owned, results] = await Promise.all([
      prisma.childReward.findMany({ where: { childId: child.id } }),
      prisma.learningActivityResult.findMany({ where: { childId: child.id, completions: { gt: 0 } }, select: { kind: true, bestStars: true } }),
    ]);
    const earned = new Map(owned.map((o) => [o.rewardKey, o.earnedAt]));
    res.json({
      stickers: REWARD_KEYS.map((key) => ({ key, earned: earned.has(key), earnedAt: earned.get(key) ?? null })),
      totalStars: results.reduce((s, x) => s + x.bestStars, 0),
      completed: { quizzes: results.filter((x) => x.kind === 'QUIZ').length, games: results.filter((x) => x.kind === 'GAME').length, words: results.filter((x) => x.kind === 'VOCABULARY').length },
    });
  });

  return r;
}
