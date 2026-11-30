import { Router } from 'express';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma.js';
import { validate } from '../../middleware/validate.js';
import { requirePermission } from '../../middleware/auth.js';
import { ApiError } from '../../utils/ApiError.js';
import { paginate, paginationFields, boolParam } from '../../lib/pagination.js';
import { LANGS, langSchema, changedLanguages, slugify, slugSchema, toTranslationMap, translationSearch, translationsSchema, writeTranslations } from '../../lib/i18n.js';
import { WORKFLOW_ACTIONS, backToDraftIfReviewed, reviewFields, transition } from '../../lib/workflow.js';
import { PERMISSIONS as P } from '../admin/permissions.js';
import { assertMedia, publicMedia } from '../media/media.service.js';
import { idParams } from '../library/crudFactory.js';
import { GAME_LANG, GAME_TYPES, QUIZ_LANG, gameConfigSchema, gameProblems, languageReportFor, quizProblems } from './education.shared.js';

/*
 * Staff editors for quizzes (/admin/education/quizzes) and games (/admin/education/games).
 * Both are an activity with ordered child rows (questions or items) and per-language versions.
 * Educators write; Cultural Reviewers approve; Language Reviewers approve each language; Content Admins publish.
 */

const STATUSES = ['DRAFT', 'IN_REVIEW', 'APPROVED', 'PUBLISHED', 'ARCHIVED'];
const age = z.coerce.number().int().min(3).max(10);
const nullableId = z.uuid().nullable().optional();
const invalid = (details) => new ApiError(422, 'VALIDATION_ERROR', 'Some fields are invalid', details);
const headerText = { title: z.string().trim().min(1, 'Title is required').max(160), instructions: z.string().trim().max(500).nullable().optional() };

async function uniqueSlug(model, base) {
  const taken = new Set((await prisma[model].findMany({ where: { slug: { startsWith: base } }, select: { slug: true } })).map((s) => s.slug));
  if (!taken.has(base)) return base;
  for (let i = 2; ; i++) if (!taken.has(`${base}-${i}`)) return `${base}-${i}`;
}

async function validateLinks(input) {
  const problems = [];
  if (input.storyId && !(await prisma.story.findUnique({ where: { id: input.storyId } }))) problems.push({ field: 'storyId', message: 'Story not found' });
  if (input.communityId && !(await prisma.culturalCommunity.findUnique({ where: { id: input.communityId } }))) problems.push({ field: 'communityId', message: 'Community not found' });
  if (input.categoryId && !(await prisma.culturalCategory.findUnique({ where: { id: input.categoryId } }))) problems.push({ field: 'categoryId', message: 'Category not found' });
  if (problems.length) throw invalid(problems);
}

/** Records who changed what, and sends reviewed content back for review where needed. */
async function touch(tx, cfg, parent, adminId, { structure = false, langs = [] }) {
  const data = { updatedById: adminId };
  if (structure || langs.includes(parent.originalLanguage)) Object.assign(data, backToDraftIfReviewed(parent.status));
  await tx[cfg.model].update({ where: { id: parent.id }, data });
  if (langs.length) {
    await tx[cfg.translationModel].updateMany({ where: { [cfg.parentKey]: parent.id, language: { in: langs }, status: { not: 'DRAFT' } }, data: { status: 'DRAFT', reviewedAt: null, reviewedById: null } });
  }
}

const pickDefined = (obj, keys) => Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));
/** Prisma needs DbNull to clear a JSON column. */
const dbValues = (data) => ('config' in data && data.config === null ? { ...data, config: Prisma.DbNull } : data);

function activityRoutes(cfg) {
  const r = Router();
  const read = requirePermission(P.CONTENT_READ);
  const write = requirePermission(P.EDUCATION_MANAGE);
  const childParams = idParams.extend({ childId: z.uuid() });

  const load = async (id) => {
    const row = await prisma[cfg.model].findUnique({ where: { id }, include: cfg.include });
    if (!row) throw ApiError.notFound(`${cfg.label} not found`);
    return row;
  };
  const editable = (row) => {
    if (row.status === 'ARCHIVED') throw new ApiError(409, 'INVALID_STATUS', 'Restore this item before editing it');
    return row;
  };
  const json = (row) => ({ ...cfg.toJson(row), checklist: cfg.problems(row), languageReport: languageReportFor(row, cfg.lang), ...reviewFields(row) });
  const childOf = (row, childId) => {
    const c = row[cfg.children].find((x) => x.id === childId);
    if (!c) throw ApiError.notFound(`${cfg.childLabel} not found`);
    return c;
  };

  r.get('/', read, validate({ query: z.object({ ...paginationFields, q: z.string().trim().max(100).optional(), status: z.enum(STATUSES).optional(), storyId: z.uuid().optional(), isSample: boolParam, ...cfg.filterSchema }) }), async (req, res) => {
    const f = req.valid.query;
    const where = {
      ...(f.status ? { status: f.status } : { status: { not: 'ARCHIVED' } }),
      ...(f.storyId ? { storyId: f.storyId } : {}),
      ...(f.isSample !== undefined ? { isSample: f.isSample } : {}),
      ...(f.q ? translationSearch('translations', ['title'], f.q) : {}),
      ...(cfg.where?.(f) ?? {}),
    };
    const page = await paginate(prisma, cfg.model, { where, orderBy: { updatedAt: 'desc' }, include: cfg.include, page: f.page, pageSize: f.pageSize });
    res.json({ ...page, items: page.items.map(json) });
  });

  r.get('/:id', read, validate({ params: idParams }), async (req, res) => res.json({ item: json(await load(req.valid.params.id)) }));

  r.post('/', write, validate({ body: cfg.createSchema }), async (req, res) => {
    const input = req.body;
    if (input.minAge > input.maxAge) throw invalid([{ field: 'maxAge', message: 'Maximum age must be at least the minimum age' }]);
    if (!input.translations[input.originalLanguage]) throw invalid([{ field: `translations.${input.originalLanguage}.title`, message: 'Add the title in the original language' }]);
    await validateLinks(input);
    await cfg.validateInfo?.(input);
    const base = input.slug || slugify(input.translations[input.originalLanguage].title) || cfg.model;
    if (input.slug && (await prisma[cfg.model].findUnique({ where: { slug: input.slug } }))) throw new ApiError(409, 'SLUG_TAKEN', 'This slug is already used');
    const slug = input.slug || (await uniqueSlug(cfg.model, base));
    const id = await prisma.$transaction(async (tx) => {
      const row = await tx[cfg.model].create({
        data: { slug, ...dbValues(pickDefined(input, ['originalLanguage', 'storyId', 'communityId', 'categoryId', 'minAge', 'maxAge', ...cfg.infoFields])), createdById: req.admin.id, updatedById: req.admin.id },
      });
      await writeTranslations(tx, cfg.translationModel, cfg.parentKey, row.id, input.translations);
      return row.id;
    });
    res.status(201).json({ item: json(await load(id)) });
  });

  r.patch('/:id', write, validate({ params: idParams, body: cfg.updateSchema }), async (req, res) => {
    const existing = editable(await load(req.valid.params.id));
    const input = req.body;
    if ((input.minAge ?? existing.minAge) > (input.maxAge ?? existing.maxAge)) throw invalid([{ field: 'maxAge', message: 'Maximum age must be at least the minimum age' }]);
    await validateLinks(input);
    await cfg.validateInfo?.(input, existing);
    if (input.slug && input.slug !== existing.slug && (await prisma[cfg.model].findUnique({ where: { slug: input.slug } }))) throw new ApiError(409, 'SLUG_TAKEN', 'This slug is already used');
    if (input.translations?.[existing.originalLanguage] === null) throw invalid([{ field: `translations.${existing.originalLanguage}`, message: 'The original language cannot be removed' }]);
    const langs = input.translations ? changedLanguages(existing.translations, input.translations, ['title', 'instructions']) : [];
    const info = pickDefined(input, ['slug', 'storyId', 'communityId', 'categoryId', 'minAge', 'maxAge', ...cfg.infoFields]);
    const structure = Object.entries(info).some(([k, v]) => JSON.stringify(v ?? null) !== JSON.stringify(existing[k] ?? null)) && !(Object.keys(info).length === 1 && 'slug' in info);
    await prisma.$transaction(async (tx) => {
      await tx[cfg.model].update({ where: { id: existing.id }, data: dbValues(info) });
      if (input.translations) await writeTranslations(tx, cfg.translationModel, cfg.parentKey, existing.id, input.translations);
      await touch(tx, cfg, existing, req.admin.id, { structure, langs });
    });
    res.json({ item: json(await load(existing.id)) });
  });

  /* ── Child rows: questions or items ── */

  r.post(`/:id/${cfg.children}`, write, validate({ params: idParams, body: cfg.childSchema }), async (req, res) => {
    const parent = editable(await load(req.valid.params.id));
    await cfg.validateChild(req.body, parent);
    await prisma.$transaction(async (tx) => {
      const position = parent[cfg.children].length + 1;
      await cfg.writeChild(tx, parent, req.body, null, position);
      await touch(tx, cfg, parent, req.admin.id, { structure: true, langs: LANGS.filter((l) => l !== parent.originalLanguage) });
    });
    res.status(201).json({ item: json(await load(parent.id)) });
  });

  r.patch(`/:id/${cfg.children}/:childId`, write, validate({ params: childParams, body: cfg.childUpdateSchema }), async (req, res) => {
    const parent = editable(await load(req.valid.params.id));
    const child = childOf(parent, req.valid.params.childId);
    await cfg.validateChild(req.body, parent, child);
    await prisma.$transaction(async (tx) => {
      const changes = await cfg.writeChild(tx, parent, req.body, child);
      await touch(tx, cfg, parent, req.admin.id, changes);
    });
    res.json({ item: json(await load(parent.id)) });
  });

  r.delete(`/:id/${cfg.children}/:childId`, write, validate({ params: childParams }), async (req, res) => {
    const parent = editable(await load(req.valid.params.id));
    const child = childOf(parent, req.valid.params.childId);
    await prisma.$transaction(async (tx) => {
      await tx[cfg.childModel].delete({ where: { id: child.id } });
      await renumber(tx, cfg, parent[cfg.children].filter((c) => c.id !== child.id).map((c) => c.id));
      await touch(tx, cfg, parent, req.admin.id, { structure: true });
    });
    res.json({ item: json(await load(parent.id)) });
  });

  r.put(`/:id/${cfg.children}/order`, write, validate({ params: idParams, body: z.object({ ids: z.array(z.uuid()).min(1) }) }), async (req, res) => {
    const parent = editable(await load(req.valid.params.id));
    const ids = req.body.ids;
    const current = parent[cfg.children].map((c) => c.id);
    if (ids.length !== current.length || new Set(ids).size !== ids.length || ids.some((x) => !current.includes(x))) throw invalid([{ field: 'ids', message: `List every ${cfg.childLabel.toLowerCase()} exactly once` }]);
    await prisma.$transaction(async (tx) => {
      await renumber(tx, cfg, ids);
      await touch(tx, cfg, parent, req.admin.id, { structure: true });
    });
    res.json({ item: json(await load(parent.id)) });
  });

  /* ── Language versions ── */

  r.post('/:id/languages/:lang/:decision', validate({ params: idParams.extend({ lang: langSchema, decision: z.enum(['approve', 'reject']) }), body: z.object({ notes: z.string().trim().max(2000).optional() }) }), async (req, res) => {
    if (!req.admin.permissions.includes(P.REVIEW_LANGUAGE)) throw ApiError.forbidden('You need the reviews:language permission');
    const parent = await load(req.valid.params.id);
    const { lang, decision } = req.valid.params;
    const header = parent.translations.find((t) => t.language === lang);
    if (!header) throw new ApiError(409, 'NO_TRANSLATION', `There is no ${lang} version yet. Add a title in ${lang} first.`);
    if (decision === 'reject' && !req.body.notes?.trim()) throw invalid([{ field: 'notes', message: 'Explain what needs to change' }]);
    if (decision === 'approve') {
      const report = languageReportFor(parent, cfg.lang).find((l) => l.language === lang);
      if (!report.complete) throw new ApiError(422, 'CONTENT_INCOMPLETE', `The ${lang} version is not complete yet`, report.missing.map((m) => ({ field: '(content)', message: `Missing: ${m}` })));
    }
    await prisma[cfg.translationModel].update({
      where: { id: header.id },
      data: { status: decision === 'approve' ? 'APPROVED' : 'REJECTED', reviewedById: req.admin.id, reviewedAt: new Date(), reviewNotes: req.body.notes ?? null },
    });
    res.json({ item: json(await load(parent.id)) });
  });

  /* ── Workflow ── */

  r.post('/:id/:action', validate({ params: idParams.extend({ action: z.enum(WORKFLOW_ACTIONS) }), body: z.object({ notes: z.string().trim().max(2000).optional() }) }), async (req, res) => {
    const parent = await load(req.valid.params.id);
    const action = req.valid.params.action;
    const data = transition(parent, action, req.admin, {
      kind: 'education',
      notes: req.body.notes,
      validate: () => {
        const problems = cfg.problems(parent);
        const original = parent.translations.find((t) => t.language === parent.originalLanguage);
        if (action === 'publish' && original?.status !== 'APPROVED') problems.push(`A Language Reviewer must approve the ${parent.originalLanguage} version first`);
        return problems;
      },
    });
    await prisma[cfg.model].update({ where: { id: parent.id }, data });
    res.json({ item: json(await load(parent.id)) });
  });

  return r;
}

/** Positions 1..N in the given order (two passes, so a unique (parent, position) index never clashes). */
async function renumber(tx, cfg, ids) {
  for (const [i, id] of ids.entries()) await tx[cfg.childModel].update({ where: { id }, data: { position: 10000 + i } });
  for (const [i, id] of ids.entries()) await tx[cfg.childModel].update({ where: { id }, data: { position: i + 1 } });
}

const baseInfo = {
  slug: slugSchema.optional(),
  storyId: nullableId,
  communityId: nullableId,
  categoryId: nullableId,
};
const linkJson = (row) => ({
  story: row.story ? { id: row.story.id, slug: row.story.slug, title: row.story.translations?.find((t) => t.language === row.story.originalLanguage)?.title ?? row.story.slug } : null,
  community: row.community ? { id: row.community.id, slug: row.community.slug, translations: toTranslationMap(row.community.translations, ['name']) } : null,
  category: row.category ? { id: row.category.id, slug: row.category.slug, translations: toTranslationMap(row.category.translations, ['name']) } : null,
});
const linkInclude = {
  story: { include: { translations: true } },
  community: { include: { translations: true } },
  category: { include: { translations: true } },
};
const headerJson = (row) => ({
  id: row.id,
  slug: row.slug,
  originalLanguage: row.originalLanguage,
  storyId: row.storyId,
  communityId: row.communityId,
  categoryId: row.categoryId,
  minAge: row.minAge,
  maxAge: row.maxAge,
  isSample: row.isSample,
  translations: toTranslationMap(row.translations, ['title', 'instructions']),
  languageStatus: Object.fromEntries(LANGS.map((l) => [l, row.translations.find((t) => t.language === l)?.status ?? null])),
  ...linkJson(row),
});

/* ── Quizzes ───────────────────────────────────────────────────────────── */

const QUESTION_TYPES = ['MULTIPLE_CHOICE', 'PICTURE_CHOICE', 'TRUE_FALSE', 'AUDIO_CHOICE', 'MATCHING', 'STORY_COMPREHENSION'];
const questionText = { prompt: z.string().trim().min(1, 'Write the question').max(300), explanation: z.string().trim().max(500).nullable().optional(), promptAudioAssetId: nullableId };
const optionSchema = z.object({
  id: z.uuid().optional(),
  isCorrect: z.boolean().default(false),
  side: z.enum(['LEFT', 'RIGHT']).nullable().optional(),
  matchKey: z.string().trim().max(40).nullable().optional(),
  imageAssetId: nullableId,
  translations: translationsSchema({ text: z.string().trim().min(1).max(200) }, { requireOne: false }).optional(),
});
const questionFields = {
  type: z.enum(QUESTION_TYPES),
  minAge: age.default(3),
  imageAssetId: nullableId,
  audioAssetId: nullableId,
  answerTrue: z.boolean().nullable().optional(),
  translations: translationsSchema(questionText, { requireOne: false }),
  options: z.array(optionSchema).max(12).default([]),
};

const quizInclude = {
  translations: true,
  ...linkInclude,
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

async function checkQuestionMedia(q) {
  await assertMedia(q.imageAssetId, { kind: 'IMAGE', field: 'imageAssetId' });
  await assertMedia(q.audioAssetId, { kind: 'AUDIO', field: 'audioAssetId' });
  for (const l of LANGS) await assertMedia(q.translations?.[l]?.promptAudioAssetId, { kind: 'AUDIO', field: `translations.${l}.promptAudioAssetId` });
  for (const [i, o] of (q.options || []).entries()) await assertMedia(o.imageAssetId, { kind: 'IMAGE', field: `options.${i}.imageAssetId` });
}

/** Writes a question and its options. Returns what changed, for re-review. */
async function writeQuestion(tx, quiz, input, existing, position) {
  const fields = pickDefined(input, ['type', 'minAge', 'imageAssetId', 'audioAssetId', 'answerTrue']);
  let structure = !existing || Object.entries(fields).some(([k, v]) => (v ?? null) !== (existing[k] ?? null));
  const langs = new Set(existing && input.translations ? changedLanguages(existing.translations, input.translations, ['prompt', 'explanation', 'promptAudioAssetId']) : []);
  const q = existing
    ? await tx.quizQuestion.update({ where: { id: existing.id }, data: fields })
    : await tx.quizQuestion.create({ data: { quizId: quiz.id, position, ...fields } });
  if (input.translations) await writeTranslations(tx, 'questionTranslation', 'questionId', q.id, input.translations);

  if (input.options !== undefined) {
    const before = existing?.options ?? [];
    const keep = new Set(input.options.map((o) => o.id).filter(Boolean));
    if (input.options.some((o) => o.id && !before.some((b) => b.id === o.id))) throw invalid([{ field: 'options', message: 'Unknown answer id' }]);
    const removed = before.filter((b) => !keep.has(b.id));
    if (removed.length) {
      structure = true;
      await tx.questionOption.deleteMany({ where: { id: { in: removed.map((b) => b.id) } } });
    }
    for (const [i, o] of input.options.entries()) {
      const data = { position: i + 1, isCorrect: o.isCorrect, side: o.side ?? null, matchKey: o.matchKey || null, imageAssetId: o.imageAssetId ?? null };
      const prev = o.id && before.find((b) => b.id === o.id);
      if (prev) {
        if (['position', 'isCorrect', 'side', 'matchKey', 'imageAssetId'].some((k) => (data[k] ?? null) !== (prev[k] ?? null))) structure = true;
        await tx.questionOption.update({ where: { id: prev.id }, data });
        if (o.translations) {
          for (const l of changedLanguages(prev.translations, o.translations, ['text'])) langs.add(l);
          await writeTranslations(tx, 'optionTranslation', 'optionId', prev.id, o.translations);
        }
      } else {
        structure = true;
        const row = await tx.questionOption.create({ data: { questionId: q.id, ...data } });
        if (o.translations) await writeTranslations(tx, 'optionTranslation', 'optionId', row.id, o.translations);
      }
    }
  }
  // A new question needs text in every language version: they all have to be reviewed again.
  return { structure, langs: existing ? [...langs] : LANGS };
}

const questionJson = (q) => ({
  id: q.id,
  position: q.position,
  type: q.type,
  minAge: q.minAge,
  answerTrue: q.answerTrue,
  imageAssetId: q.imageAssetId,
  image: publicMedia(q.image),
  audioAssetId: q.audioAssetId,
  audio: publicMedia(q.audio),
  translations: toTranslationMap(q.translations, ['prompt', 'explanation', 'promptAudioAssetId']),
  promptAudio: Object.fromEntries(LANGS.map((l) => [l, publicMedia(q.translations.find((t) => t.language === l)?.promptAudio)])),
  options: q.options.map((o) => ({ id: o.id, position: o.position, isCorrect: o.isCorrect, side: o.side, matchKey: o.matchKey, imageAssetId: o.imageAssetId, image: publicMedia(o.image), translations: toTranslationMap(o.translations, ['text']) })),
});

export const quizAdminRoutes = () =>
  activityRoutes({
    label: 'Quiz',
    childLabel: 'Question',
    model: 'quiz',
    translationModel: 'quizTranslation',
    parentKey: 'quizId',
    children: 'questions',
    childModel: 'quizQuestion',
    include: quizInclude,
    infoFields: [],
    filterSchema: {},
    createSchema: z.object({ ...baseInfo, originalLanguage: langSchema.default('en'), minAge: age.default(3), maxAge: age.default(10), translations: translationsSchema(headerText) }),
    updateSchema: z.object({ ...baseInfo, minAge: age.optional(), maxAge: age.optional(), translations: translationsSchema(headerText, { requireOne: false }).optional() }),
    childSchema: z.object(questionFields),
    childUpdateSchema: z.object({ ...questionFields, type: questionFields.type.optional(), minAge: age.optional(), translations: questionFields.translations.optional(), options: questionFields.options.unwrap().optional() }),
    async validateChild(input, quiz, existing) {
      await checkQuestionMedia(input);
      const type = input.type ?? existing?.type;
      if (type === 'TRUE_FALSE' && (input.options?.length ?? 0) > 0) throw invalid([{ field: 'options', message: 'True or false questions have no answer list' }]);
      if (type === 'STORY_COMPREHENSION' && !quiz.storyId) throw invalid([{ field: 'type', message: 'Link the quiz to a story first' }]);
      if (type === 'MATCHING' && input.options?.some((o) => !o.side || !o.matchKey)) throw invalid([{ field: 'options', message: 'Every matching card needs a side and a pair key' }]);
    },
    writeChild: writeQuestion,
    problems: quizProblems,
    lang: QUIZ_LANG,
    toJson: (q) => ({ ...headerJson(q), questions: q.questions.map(questionJson) }),
  });

/* ── Games ─────────────────────────────────────────────────────────────── */

const itemFields = {
  kind: z.enum(['ITEM', 'GROUP']).default('ITEM'),
  groupKey: z.string().trim().max(40).nullable().optional(),
  imageAssetId: nullableId,
  audioAssetId: nullableId,
  translations: translationsSchema({ label: z.string().trim().min(1).max(120) }, { requireOne: false }).optional(),
};

async function writeItem(tx, game, input, existing, position) {
  const fields = pickDefined(input, ['kind', 'groupKey', 'imageAssetId', 'audioAssetId']);
  if ('groupKey' in fields) fields.groupKey = fields.groupKey || null;
  const structure = !existing || Object.entries(fields).some(([k, v]) => (v ?? null) !== (existing[k] ?? null));
  const langs = existing && input.translations ? changedLanguages(existing.translations, input.translations, ['label']) : LANGS;
  const item = existing ? await tx.gameItem.update({ where: { id: existing.id }, data: fields }) : await tx.gameItem.create({ data: { gameId: game.id, position, ...fields } });
  if (input.translations) await writeTranslations(tx, 'gameItemTranslation', 'itemId', item.id, input.translations);
  return { structure, langs: existing && !input.translations ? [] : langs };
}

const gameInclude = {
  translations: true,
  image: true,
  ...linkInclude,
  items: { orderBy: { position: 'asc' }, include: { translations: true, image: true, audio: true } },
};

export const gameAdminRoutes = () =>
  activityRoutes({
    label: 'Game',
    childLabel: 'Item',
    model: 'game',
    translationModel: 'gameTranslation',
    parentKey: 'gameId',
    children: 'items',
    childModel: 'gameItem',
    include: gameInclude,
    infoFields: ['type', 'imageAssetId', 'config'],
    filterSchema: { type: z.enum(GAME_TYPES).optional() },
    where: (f) => (f.type ? { type: f.type } : {}),
    createSchema: z.object({ ...baseInfo, type: z.enum(GAME_TYPES), originalLanguage: langSchema.default('en'), imageAssetId: nullableId, config: gameConfigSchema.nullable().optional(), minAge: age.default(3), maxAge: age.default(10), translations: translationsSchema(headerText) }),
    updateSchema: z.object({ ...baseInfo, imageAssetId: nullableId, config: gameConfigSchema.nullable().optional(), minAge: age.optional(), maxAge: age.optional(), translations: translationsSchema(headerText, { requireOne: false }).optional() }),
    async validateInfo(input) {
      await assertMedia(input.imageAssetId, { kind: 'IMAGE', field: 'imageAssetId' });
    },
    childSchema: z.object(itemFields),
    childUpdateSchema: z.object({ ...itemFields, kind: itemFields.kind.unwrap().optional() }),
    async validateChild(input) {
      await assertMedia(input.imageAssetId, { kind: 'IMAGE', field: 'imageAssetId' });
      await assertMedia(input.audioAssetId, { kind: 'AUDIO', field: 'audioAssetId' });
    },
    writeChild: writeItem,
    problems: gameProblems,
    lang: GAME_LANG,
    toJson: (g) => ({
      ...headerJson(g),
      type: g.type,
      imageAssetId: g.imageAssetId,
      image: publicMedia(g.image),
      config: g.config ?? null,
      items: g.items.map((i) => ({ id: i.id, position: i.position, kind: i.kind, groupKey: i.groupKey, imageAssetId: i.imageAssetId, image: publicMedia(i.image), audioAssetId: i.audioAssetId, audio: publicMedia(i.audio), translations: toTranslationMap(i.translations, ['label']) })),
    }),
  });
