import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { validate } from '../../middleware/validate.js';
import { requireAdmin, requirePermission } from '../../middleware/auth.js';
import { ApiError } from '../../utils/ApiError.js';
import { paginate, paginationFields, boolParam } from '../../lib/pagination.js';
import { LANGS, slugify, slugSchema, translationSearch, translationsSchema, writeTranslations } from '../../lib/i18n.js';
import { WORKFLOW_ACTIONS, backToDraftIfReviewed, transition } from '../../lib/workflow.js';
import { PERMISSIONS as P } from '../admin/permissions.js';
import { assertMedia } from '../media/media.service.js';
import { adminStoryJson, storyChecklist, storyInclude } from './story.shared.js';

const STATUSES = ['DRAFT', 'IN_REVIEW', 'APPROVED', 'PUBLISHED', 'ARCHIVED'];
const age = z.coerce.number().int().min(2).max(12);
const idParams = z.object({ id: z.uuid() });
const invalid = (details) => new ApiError(422, 'VALIDATION_ERROR', 'Some fields are invalid', details);

const storyText = {
  title: z.string().trim().min(1, 'Title is required').max(160),
  description: z.string().trim().max(2000).nullable().optional(),
  learningObjectives: z.string().trim().max(2000).nullable().optional(),
};
const basicFields = {
  slug: slugSchema.optional(),
  kind: z.enum(['FICTION', 'FOLKTALE', 'NONFICTION']).optional(),
  originalLanguage: z.enum(LANGS).optional(),
  coverAssetId: z.uuid().nullable().optional(),
  minAge: age.optional(),
  maxAge: age.optional(),
  isFeatured: z.boolean().optional(),
  communityIds: z.array(z.uuid()).max(10).optional(),
  categoryIds: z.array(z.uuid()).max(14).optional(),
};
const createSchema = z.object({ ...basicFields, translations: translationsSchema(storyText) });
const updateSchema = z.object({ ...basicFields, translations: translationsSchema(storyText, { requireOne: false }).optional() });

const characterText = { name: z.string().trim().min(1, 'Name is required').max(80), description: z.string().trim().max(2000).nullable().optional(), clothingDescription: z.string().trim().max(2000).nullable().optional() };
const characterSchema = (create) =>
  z.object({
    sortOrder: z.coerce.number().int().min(0).max(1000).optional(),
    isFictional: z.boolean().optional(),
    referenceAssetId: z.uuid().nullable().optional(),
    visualNotes: z.string().trim().max(4000).nullable().optional(),
    translations: create ? translationsSchema(characterText) : translationsSchema(characterText, { requireOne: false }).optional(),
  });

const dialogueSchema = z.array(z.object({ characterId: z.uuid(), translations: translationsSchema({ line: z.string().trim().min(1).max(500) }) })).max(10);
const slideSchema = z.object({
  position: z.coerce.number().int().min(1).optional(),
  illustrationAssetId: z.uuid().nullable().optional(),
  factId: z.uuid().nullable().optional(),
  translations: translationsSchema({ text: z.string().trim().min(1).max(3000) }, { requireOne: false }).optional(),
  dialogue: dialogueSchema.optional(),
});

async function uniqueSlug(base) {
  const taken = new Set((await prisma.story.findMany({ where: { slug: { startsWith: base } }, select: { slug: true } })).map((s) => s.slug));
  if (!taken.has(base)) return base;
  for (let i = 2; ; i++) if (!taken.has(`${base}-${i}`)) return `${base}-${i}`;
}

async function loadStory(id) {
  const s = await prisma.story.findUnique({ where: { id }, include: storyInclude });
  if (!s) throw ApiError.notFound('Story not found');
  return s;
}

async function validateLinks(input) {
  const problems = [];
  if (input.communityIds?.length && (await prisma.culturalCommunity.count({ where: { id: { in: input.communityIds }, archivedAt: null } })) !== new Set(input.communityIds).size) problems.push({ field: 'communityIds', message: 'Unknown or archived community' });
  if (input.categoryIds?.length && (await prisma.culturalCategory.count({ where: { id: { in: input.categoryIds }, archivedAt: null } })) !== new Set(input.categoryIds).size) problems.push({ field: 'categoryIds', message: 'Unknown or archived category' });
  if (problems.length) throw invalid(problems);
  if (input.coverAssetId) await assertMedia(input.coverAssetId, { kind: 'IMAGE', field: 'coverAssetId' });
}

/** Any change to a story's content means it must be reviewed again. */
async function touch(tx, story, adminId) {
  await tx.story.update({ where: { id: story.id }, data: { ...backToDraftIfReviewed(story.status), updatedById: adminId } });
}

function assertEditable(story) {
  if (story.status === 'ARCHIVED') throw new ApiError(409, 'INVALID_STATUS', 'Restore this story before editing it');
}

/** /api/v1/admin/stories */
export function adminStoryRoutes() {
  const r = Router();
  r.use(requireAdmin);
  const read = requirePermission(P.STORIES_READ);
  const write = requirePermission(P.STORIES_WRITE);

  r.get('/', read, validate({ query: z.object({ ...paginationFields, q: z.string().trim().max(100).optional(), status: z.enum(STATUSES).optional(), communityId: z.uuid().optional(), categoryId: z.uuid().optional(), isFeatured: boolParam }) }), async (req, res) => {
    const f = req.valid.query;
    const where = {
      AND: [
        f.status ? { status: f.status } : { status: { not: 'ARCHIVED' } },
        f.q ? { OR: [{ slug: { contains: f.q } }, translationSearch('translations', ['title', 'description'], f.q)] } : {},
        f.communityId ? { communities: { some: { communityId: f.communityId } } } : {},
        f.categoryId ? { categories: { some: { categoryId: f.categoryId } } } : {},
        f.isFeatured !== undefined ? { isFeatured: f.isFeatured } : {},
      ],
    };
    const page = await paginate(prisma, 'story', {
      where,
      orderBy: { updatedAt: 'desc' },
      include: { translations: true, cover: true, communities: { include: { community: { include: { translations: true } } } }, categories: { include: { category: { include: { translations: true } } } }, _count: { select: { slides: true } } },
      page: f.page,
      pageSize: f.pageSize,
    });
    res.json({ ...page, items: page.items.map(adminStoryJson) });
  });

  r.get('/:id', read, validate({ params: idParams }), async (req, res) => res.json({ story: adminStoryJson(await loadStory(req.valid.params.id)) }));

  r.get('/:id/checklist', read, validate({ params: idParams }), async (req, res) => {
    const problems = storyChecklist(await loadStory(req.valid.params.id));
    res.json({ complete: problems.length === 0, problems });
  });

  // ── Step 1: basic information ──
  r.post('/', write, validate({ body: createSchema }), async (req, res) => {
    const input = req.body;
    await validateLinks(input);
    let base = input.slug || slugify(input.translations[input.originalLanguage || 'en']?.title || Object.values(input.translations).find(Boolean)?.title);
    if (!base || base.length < 2) throw invalid([{ field: 'slug', message: 'Provide a slug' }]);
    if (!input.slug) base = await uniqueSlug(base); // explicit slugs must be unique (409); generated ones get -2, -3…
    const minAge = input.minAge ?? 3;
    const maxAge = input.maxAge ?? 10;
    if (minAge > maxAge) throw invalid([{ field: 'maxAge', message: 'Maximum age must be at least the minimum age' }]);
    const id = await prisma.$transaction(async (tx) => {
      const s = await tx.story.create({
        data: {
          slug: base,
          kind: input.kind || 'FICTION',
          originalLanguage: input.originalLanguage || 'en',
          coverAssetId: input.coverAssetId || null,
          minAge,
          maxAge,
          isFeatured: input.isFeatured ?? false,
          createdById: req.admin.id,
          updatedById: req.admin.id,
          communities: { create: (input.communityIds || []).map((communityId) => ({ communityId })) },
          categories: { create: (input.categoryIds || []).map((categoryId) => ({ categoryId })) },
        },
      });
      await writeTranslations(tx, 'storyTranslation', 'storyId', s.id, input.translations);
      return s.id;
    });
    res.status(201).json({ story: adminStoryJson(await loadStory(id)) });
  });

  r.patch('/:id', write, validate({ params: idParams, body: updateSchema }), async (req, res) => {
    const story = await loadStory(req.valid.params.id);
    assertEditable(story);
    const input = req.body;
    await validateLinks(input);
    if ((input.minAge ?? story.minAge) > (input.maxAge ?? story.maxAge)) throw invalid([{ field: 'maxAge', message: 'Maximum age must be at least the minimum age' }]);
    // Featuring is a publishing decision, not a content edit.
    const contentChanged = Object.keys(input).some((k) => k !== 'isFeatured');
    if (input.isFeatured !== undefined && !req.admin.permissions.includes(P.STORIES_PUBLISH)) throw ApiError.forbidden('Only publishers can feature stories');
    await prisma.$transaction(async (tx) => {
      const data = Object.fromEntries(['slug', 'kind', 'originalLanguage', 'coverAssetId', 'minAge', 'maxAge', 'isFeatured'].filter((k) => input[k] !== undefined).map((k) => [k, input[k]]));
      if (Object.keys(data).length) await tx.story.update({ where: { id: story.id }, data });
      if (input.translations) await writeTranslations(tx, 'storyTranslation', 'storyId', story.id, input.translations);
      if (input.communityIds) {
        await tx.storyCommunity.deleteMany({ where: { storyId: story.id } });
        await tx.storyCommunity.createMany({ data: [...new Set(input.communityIds)].map((communityId) => ({ storyId: story.id, communityId })) });
      }
      if (input.categoryIds) {
        await tx.storyCategory.deleteMany({ where: { storyId: story.id } });
        await tx.storyCategory.createMany({ data: [...new Set(input.categoryIds)].map((categoryId) => ({ storyId: story.id, categoryId })) });
      }
      if (contentChanged) await touch(tx, story, req.admin.id);
    });
    const updated = await loadStory(story.id);
    if (!updated.translations.length) throw ApiError.badRequest('At least one language must remain');
    res.json({ story: adminStoryJson(updated) });
  });

  // ── Step 2: characters ──
  r.post('/:id/characters', write, validate({ params: idParams, body: characterSchema(true) }), async (req, res) => {
    const story = await loadStory(req.valid.params.id);
    assertEditable(story);
    if (req.body.referenceAssetId) await assertMedia(req.body.referenceAssetId, { kind: 'IMAGE', field: 'referenceAssetId' });
    await prisma.$transaction(async (tx) => {
      const c = await tx.storyCharacter.create({
        data: { storyId: story.id, sortOrder: req.body.sortOrder ?? story.characters.length, isFictional: req.body.isFictional ?? true, referenceAssetId: req.body.referenceAssetId || null, visualNotes: req.body.visualNotes || null },
      });
      await writeTranslations(tx, 'characterTranslation', 'characterId', c.id, req.body.translations);
      await touch(tx, story, req.admin.id);
    });
    res.status(201).json({ story: adminStoryJson(await loadStory(story.id)) });
  });

  const characterParams = z.object({ id: z.uuid(), characterId: z.uuid() });
  r.patch('/:id/characters/:characterId', write, validate({ params: characterParams, body: characterSchema(false) }), async (req, res) => {
    const story = await loadStory(req.valid.params.id);
    assertEditable(story);
    const c = story.characters.find((x) => x.id === req.valid.params.characterId);
    if (!c) throw ApiError.notFound('Character not found');
    if (req.body.referenceAssetId) await assertMedia(req.body.referenceAssetId, { kind: 'IMAGE', field: 'referenceAssetId' });
    await prisma.$transaction(async (tx) => {
      const data = Object.fromEntries(['sortOrder', 'isFictional', 'referenceAssetId', 'visualNotes'].filter((k) => req.body[k] !== undefined).map((k) => [k, req.body[k]]));
      if (Object.keys(data).length) await tx.storyCharacter.update({ where: { id: c.id }, data });
      if (req.body.translations) await writeTranslations(tx, 'characterTranslation', 'characterId', c.id, req.body.translations);
      await touch(tx, story, req.admin.id);
    });
    res.json({ story: adminStoryJson(await loadStory(story.id)) });
  });

  r.delete('/:id/characters/:characterId', write, validate({ params: characterParams }), async (req, res) => {
    const story = await loadStory(req.valid.params.id);
    assertEditable(story);
    const c = story.characters.find((x) => x.id === req.valid.params.characterId);
    if (!c) throw ApiError.notFound('Character not found');
    if (story.slides.some((s) => s.dialogue.some((d) => d.characterId === c.id))) {
      throw new ApiError(409, 'CHARACTER_IN_USE', 'This character speaks on a slide. Remove their dialogue first.');
    }
    await prisma.$transaction(async (tx) => {
      await tx.storyCharacter.delete({ where: { id: c.id } });
      await touch(tx, story, req.admin.id);
    });
    res.json({ story: adminStoryJson(await loadStory(story.id)) });
  });

  // ── Step 3: slides ──
  async function validateSlide(story, input) {
    if (input.illustrationAssetId) await assertMedia(input.illustrationAssetId, { kind: 'IMAGE', field: 'illustrationAssetId' });
    if (input.factId && !(await prisma.culturalFact.findUnique({ where: { id: input.factId } }))) throw invalid([{ field: 'factId', message: 'Cultural fact not found' }]);
    if (input.dialogue) {
      const ids = new Set(story.characters.map((c) => c.id));
      const bad = input.dialogue.findIndex((d) => !ids.has(d.characterId));
      if (bad >= 0) throw invalid([{ field: `dialogue.${bad}.characterId`, message: 'Choose a character from this story' }]);
    }
  }

  async function writeDialogue(tx, slideId, dialogue) {
    await tx.slideDialogue.deleteMany({ where: { slideId } });
    for (const [position, d] of dialogue.entries()) {
      const row = await tx.slideDialogue.create({ data: { slideId, characterId: d.characterId, position } });
      await writeTranslations(tx, 'dialogueTranslation', 'dialogueId', row.id, d.translations);
    }
  }

  /** Moves slides with position >= from by +delta without breaking the unique (storyId, position) index. */
  async function shift(tx, storyId, from, delta) {
    await tx.storySlide.updateMany({ where: { storyId, position: { gte: from } }, data: { position: { increment: 100000 } } });
    await tx.storySlide.updateMany({ where: { storyId, position: { gte: from + 100000 } }, data: { position: { increment: delta - 100000 } } });
  }

  r.post('/:id/slides', write, validate({ params: idParams, body: slideSchema }), async (req, res) => {
    const story = await loadStory(req.valid.params.id);
    assertEditable(story);
    await validateSlide(story, req.body);
    const count = story.slides.length;
    const position = Math.min(req.body.position ?? count + 1, count + 1);
    if (count >= 60) throw new ApiError(409, 'TOO_MANY_SLIDES', 'A story can have at most 60 slides');
    let slideId;
    await prisma.$transaction(async (tx) => {
      if (position <= count) await shift(tx, story.id, position, 1);
      const s = await tx.storySlide.create({ data: { storyId: story.id, position, illustrationAssetId: req.body.illustrationAssetId || null, factId: req.body.factId || null } });
      slideId = s.id;
      if (req.body.translations) await writeTranslations(tx, 'slideTranslation', 'slideId', s.id, req.body.translations);
      if (req.body.dialogue) await writeDialogue(tx, s.id, req.body.dialogue);
      await touch(tx, story, req.admin.id);
    });
    res.status(201).json({ slideId, story: adminStoryJson(await loadStory(story.id)) });
  });

  const slideParams = z.object({ id: z.uuid(), slideId: z.uuid() });
  r.patch('/:id/slides/:slideId', write, validate({ params: slideParams, body: slideSchema.omit({ position: true }) }), async (req, res) => {
    const story = await loadStory(req.valid.params.id);
    assertEditable(story);
    const slide = story.slides.find((s) => s.id === req.valid.params.slideId);
    if (!slide) throw ApiError.notFound('Slide not found');
    await validateSlide(story, req.body);
    // Replacing only the illustration is a visual change: the slide text is untouched.
    await prisma.$transaction(async (tx) => {
      const data = Object.fromEntries(['illustrationAssetId', 'factId'].filter((k) => req.body[k] !== undefined).map((k) => [k, req.body[k]]));
      if (Object.keys(data).length) await tx.storySlide.update({ where: { id: slide.id }, data });
      if (req.body.translations) await writeTranslations(tx, 'slideTranslation', 'slideId', slide.id, req.body.translations);
      if (req.body.dialogue) await writeDialogue(tx, slide.id, req.body.dialogue);
      await touch(tx, story, req.admin.id);
    });
    res.json({ story: adminStoryJson(await loadStory(story.id)) });
  });

  r.delete('/:id/slides/:slideId', write, validate({ params: slideParams }), async (req, res) => {
    const story = await loadStory(req.valid.params.id);
    assertEditable(story);
    const slide = story.slides.find((s) => s.id === req.valid.params.slideId);
    if (!slide) throw ApiError.notFound('Slide not found');
    await prisma.$transaction(async (tx) => {
      await tx.storySlide.delete({ where: { id: slide.id } });
      await shift(tx, story.id, slide.position + 1, -1);
      await touch(tx, story, req.admin.id);
    });
    res.json({ story: adminStoryJson(await loadStory(story.id)) });
  });

  r.put('/:id/slides/order', write, validate({ params: idParams, body: z.object({ slideIds: z.array(z.uuid()).min(1).max(60) }) }), async (req, res) => {
    const story = await loadStory(req.valid.params.id);
    assertEditable(story);
    const current = new Set(story.slides.map((s) => s.id));
    const next = req.body.slideIds;
    if (next.length !== current.size || new Set(next).size !== next.length || next.some((id) => !current.has(id))) {
      throw invalid([{ field: 'slideIds', message: 'Send every slide of this story exactly once' }]);
    }
    await prisma.$transaction(async (tx) => {
      await tx.storySlide.updateMany({ where: { storyId: story.id }, data: { position: { increment: 100000 } } });
      for (const [i, id] of next.entries()) await tx.storySlide.update({ where: { id }, data: { position: i + 1 } });
      await touch(tx, story, req.admin.id);
    });
    res.json({ story: adminStoryJson(await loadStory(story.id)) });
  });

  // ── Step 4: review and publishing ──
  r.post('/:id/:action', validate({ params: idParams.extend({ action: z.enum(WORKFLOW_ACTIONS) }), body: z.object({ notes: z.string().trim().max(2000).optional() }) }), async (req, res) => {
    const story = await loadStory(req.valid.params.id);
    const data = transition(story, req.valid.params.action, req.admin, { kind: 'story', notes: req.body.notes, validate: () => storyChecklist(story).map((p) => p.message) });
    await prisma.story.update({ where: { id: story.id }, data });
    res.json({ story: adminStoryJson(await loadStory(story.id)) });
  });

  return r;
}
