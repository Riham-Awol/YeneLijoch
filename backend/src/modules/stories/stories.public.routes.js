import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { validate } from '../../middleware/validate.js';
import { requireParent } from '../../middleware/auth.js';
import { ApiError } from '../../utils/ApiError.js';
import { paginate, paginationFields, boolParam } from '../../lib/pagination.js';
import { langSchema, localize, translationSearch } from '../../lib/i18n.js';
import { imageForApp } from '../media/media.service.js';
import { mediaUrl } from '../../lib/requestContext.js';
import { LANGS } from '../../lib/i18n.js';

/*
 * Child-facing stories (/api/v1/stories) and per-child reading state (/api/v1/children/:childId/…).
 * Only PUBLISHED stories are visible. Reading state belongs to a child of the signed-in parent.
 */
export const visibleStory = { status: 'PUBLISHED' };

const cardInclude = {
  translations: true,
  cover: true,
  communities: { include: { community: { include: { translations: true } } } },
  categories: { include: { category: { include: { translations: true } } } },
  _count: { select: { slides: true } },
};

/** Language versions children may see: approved by a Language Reviewer. */
export const approvedLanguages = (story) => story.translations.filter((t) => t.status === 'APPROVED' && t.title).map((t) => t.language);

/** The language the story is shown in: the requested one if approved, else the original language. */
export function readingLanguage(story, lang) {
  return approvedLanguages(story).includes(lang) ? lang : story.originalLanguage;
}

const pickIn = (rows, lang, original, fields) => {
  const row = rows.find((r) => r.language === lang) || rows.find((r) => r.language === original) || rows[0];
  return row ? Object.fromEntries(fields.map((f) => [f, row[f] ?? null])) : null;
};

export function storyCard(s, lang) {
  const shown = readingLanguage(s, lang);
  const t = pickIn(s.translations, shown, s.originalLanguage, ['title', 'description']);
  return {
    id: s.id,
    slug: s.slug,
    kind: s.kind,
    title: t?.title,
    description: t?.description,
    language: shown,
    isFallback: shown !== lang,
    availableLanguages: approvedLanguages(s),
    minAge: s.minAge,
    maxAge: s.maxAge,
    isFeatured: s.isFeatured,
    isSample: s.isSample,
    cover: imageForApp(s.cover),
    slideCount: s._count?.slides ?? s.slides?.length ?? 0,
    communities: s.communities.map((x) => ({ id: x.community.id, slug: x.community.slug, name: localize(x.community.translations, lang, ['name'])?.name })),
    categories: s.categories.map((x) => ({ id: x.category.id, slug: x.category.slug, name: localize(x.category.translations, lang, ['name'])?.name, colorHex: x.category.colorHex, iconKey: x.category.iconKey })),
  };
}

const ageWhere = (age) => (age ? { minAge: { lte: age }, maxAge: { gte: age } } : {});
const baseQuery = { lang: langSchema.default('en'), age: z.coerce.number().int().min(2).max(12).optional() };
const keyWhere = (key) => (/^[0-9a-f-]{36}$/i.test(key) ? { id: key } : { slug: key });

/** Full story for the reader: characters and slides in one language (consistent across pages). */
function readerStory(s, lang) {
  const shown = readingLanguage(s, lang);
  const orig = s.originalLanguage;
  const charName = new Map(s.characters.map((c) => [c.id, pickIn(c.translations, shown, orig, ['name'])?.name]));
  const t = pickIn(s.translations, shown, orig, ['title', 'description', 'learningObjectives']);
  const approved = approvedLanguages(s);
  const narrationLanguages = LANGS.filter((l) => approved.includes(l) && s.slides.length > 0 && s.slides.every((sl) => sl.narrations.some((n) => n.language === l)));
  return {
    ...storyCard(s, lang),
    narrationLanguages,
    isFullyMultilingual: LANGS.every((l) => narrationLanguages.includes(l)),
    learningObjectives: (t?.learningObjectives || '').split('\n').map((x) => x.trim()).filter(Boolean),
    characters: s.characters.map((c) => ({
      id: c.id,
      isFictional: c.isFictional,
      ...pickIn(c.translations, shown, orig, ['name', 'description']),
      reference: imageForApp(c.reference),
    })),
    slides: s.slides.map((sl) => ({
      id: sl.id,
      position: sl.position,
      text: pickIn(sl.translations, shown, orig, ['text'])?.text ?? '',
      illustration: imageForApp(sl.illustration),
      dialogue: sl.dialogue.map((d) => ({ id: d.id, characterId: d.characterId, characterName: charName.get(d.characterId), line: pickIn(d.translations, shown, orig, ['line'])?.line ?? '' })),
      narration: (() => {
        const n = sl.narrations.find((x) => x.language === shown);
        return n && !n.audio.archivedAt
          ? { url: mediaUrl(n.audio.url), mimeType: n.audio.mimeType, durationMs: n.audio.durationMs, bytes: n.audio.bytes, timings: Array.isArray(n.timings) && n.timings.length ? n.timings : null }
          : null;
      })(),
      fact:
        sl.fact && sl.fact.status === 'PUBLISHED'
          ? { id: sl.fact.id, isSample: sl.fact.isSample, ...localize(sl.fact.translations.filter((x) => x.status === 'APPROVED'), shown, ['title', 'body']) }
          : null,
    })),
  };
}

const readerInclude = {
  ...cardInclude,
  characters: { orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }], include: { translations: true, reference: true } },
  slides: { orderBy: { position: 'asc' }, include: { translations: true, illustration: true, fact: { include: { translations: true } }, dialogue: { orderBy: { position: 'asc' }, include: { translations: true } }, narrations: { include: { audio: true } } } },
};

export function storyRoutes() {
  const r = Router();
  r.use(requireParent);

  r.get('/', validate({ query: z.object({ ...baseQuery, ...paginationFields, q: z.string().trim().max(100).optional(), categoryId: z.uuid().optional(), communityId: z.uuid().optional(), featured: boolParam }) }), async (req, res) => {
    const f = req.valid.query;
    const where = {
      AND: [
        visibleStory,
        ageWhere(f.age),
        f.q ? translationSearch('translations', ['title', 'description'], f.q) : {},
        f.categoryId ? { categories: { some: { categoryId: f.categoryId } } } : {},
        f.communityId ? { communities: { some: { communityId: f.communityId } } } : {},
        f.featured !== undefined ? { isFeatured: f.featured } : {},
      ],
    };
    const page = await paginate(prisma, 'story', { where, include: cardInclude, orderBy: { publishedAt: 'desc' }, page: f.page, pageSize: f.pageSize });
    res.json({ ...page, items: page.items.map((s) => storyCard(s, f.lang)) });
  });

  /** Library home: featured, new, and collections grouped by topic and by community. */
  r.get('/home', validate({ query: z.object(baseQuery) }), async (req, res) => {
    const { lang, age } = req.valid.query;
    const stories = await prisma.story.findMany({ where: { ...visibleStory, ...ageWhere(age) }, include: cardInclude, orderBy: { publishedAt: 'desc' } });
    const cards = stories.map((s) => storyCard(s, lang));
    const group = (keyOf) => {
      const m = new Map();
      for (const c of cards) for (const k of keyOf(c)) (m.get(k.id) || m.set(k.id, { ...k, stories: [] }).get(k.id)).stories.push(c);
      return [...m.values()];
    };
    res.json({
      featured: cards.filter((c) => c.isFeatured),
      newest: cards.slice(0, 10),
      collections: [
        ...group((c) => c.categories).map((g) => ({ type: 'category', id: g.id, slug: g.slug, title: g.name, colorHex: g.colorHex, iconKey: g.iconKey, stories: g.stories })),
        ...group((c) => c.communities).map((g) => ({ type: 'community', id: g.id, slug: g.slug, title: g.name, stories: g.stories })),
      ].filter((g) => g.stories.length),
    });
  });

  r.get('/:key', validate({ params: z.object({ key: z.string().min(1).max(100) }), query: z.object(baseQuery) }), async (req, res) => {
    const s = await prisma.story.findFirst({ where: { ...keyWhere(req.valid.params.key), ...visibleStory }, include: readerInclude });
    if (!s) throw ApiError.notFound('Story not found');
    res.json({ story: readerStory(s, req.valid.query.lang) });
  });

  return r;
}

/* ── Per-child reading state ─────────────────────────────────────────────── */

async function ownedChild(req) {
  const child = await prisma.childProfile.findFirst({ where: { id: req.valid.params.childId, parentId: req.auth.parentId } });
  if (!child) throw ApiError.notFound('Child profile not found');
  return child;
}

async function publishedStory(storyId) {
  const s = await prisma.story.findFirst({ where: { id: storyId, ...visibleStory }, include: { slides: { select: { id: true, position: true }, orderBy: { position: 'asc' } } } });
  if (!s) throw ApiError.notFound('Story not found');
  return s;
}

const childParams = z.object({ childId: z.uuid() });
const childStoryParams = childParams.extend({ storyId: z.uuid() });

export function readingRoutes() {
  const r = Router({ mergeParams: true });
  r.use(requireParent);

  /** Continue reading: stories started, most recent first (completed ones last). */
  r.get('/:childId/reading', validate({ params: childParams, query: z.object(baseQuery) }), async (req, res) => {
    const child = await ownedChild(req);
    const rows = await prisma.readingProgress.findMany({
      where: { childId: child.id, story: visibleStory },
      include: { story: { include: cardInclude } },
      orderBy: { lastReadAt: 'desc' },
      take: 30,
    });
    res.json({
      items: rows.map((p) => ({
        story: storyCard(p.story, req.valid.query.lang),
        slideId: p.slideId,
        slidePosition: p.slidePosition,
        completed: !!p.completedAt,
        timesCompleted: p.timesCompleted,
        lastReadAt: p.lastReadAt,
      })),
    });
  });

  r.get('/:childId/reading/:storyId', validate({ params: childStoryParams }), async (req, res) => {
    const child = await ownedChild(req);
    const p = await prisma.readingProgress.findUnique({ where: { childId_storyId: { childId: child.id, storyId: req.valid.params.storyId } } });
    res.json({ progress: p ? { slideId: p.slideId, slidePosition: p.slidePosition, completed: !!p.completedAt, timesCompleted: p.timesCompleted, lastReadAt: p.lastReadAt } : null });
  });

  /** Saves the reading position. `completed: true` on the last slide marks the story as finished. */
  r.put('/:childId/reading/:storyId', validate({ params: childStoryParams, body: z.object({ slideId: z.uuid(), completed: z.boolean().optional() }) }), async (req, res) => {
    const child = await ownedChild(req);
    const story = await publishedStory(req.valid.params.storyId);
    const slide = story.slides.find((s) => s.id === req.body.slideId);
    if (!slide) throw new ApiError(422, 'VALIDATION_ERROR', 'Some fields are invalid', [{ field: 'slideId', message: 'Slide is not part of this story' }]);
    const isLast = slide.id === story.slides.at(-1).id;
    const finishing = req.body.completed === true && isLast;
    const now = new Date();
    const p = await prisma.readingProgress.upsert({
      where: { childId_storyId: { childId: child.id, storyId: story.id } },
      create: { childId: child.id, storyId: story.id, slideId: slide.id, slidePosition: slide.position, lastReadAt: now, ...(finishing ? { completedAt: now, timesCompleted: 1 } : {}) },
      update: { slideId: slide.id, slidePosition: slide.position, lastReadAt: now, ...(finishing ? { completedAt: now, timesCompleted: { increment: 1 } } : {}) },
    });
    res.json({ progress: { slideId: p.slideId, slidePosition: p.slidePosition, completed: !!p.completedAt, timesCompleted: p.timesCompleted, lastReadAt: p.lastReadAt } });
  });

  r.get('/:childId/bookmarks', validate({ params: childParams, query: z.object(baseQuery) }), async (req, res) => {
    const child = await ownedChild(req);
    const rows = await prisma.storyBookmark.findMany({ where: { childId: child.id, story: visibleStory }, include: { story: { include: cardInclude } }, orderBy: { updatedAt: 'desc' } });
    res.json({ items: rows.map((b) => ({ story: storyCard(b.story, req.valid.query.lang), slideId: b.slideId, createdAt: b.createdAt })) });
  });

  /** Adds (or moves) a bookmark. Bookmarked stories are the child's favourites. */
  r.put('/:childId/bookmarks/:storyId', validate({ params: childStoryParams, body: z.object({ slideId: z.uuid().nullable().optional() }) }), async (req, res) => {
    const child = await ownedChild(req);
    const story = await publishedStory(req.valid.params.storyId);
    const slideId = req.body.slideId || null;
    if (slideId && !story.slides.some((s) => s.id === slideId)) throw new ApiError(422, 'VALIDATION_ERROR', 'Some fields are invalid', [{ field: 'slideId', message: 'Slide is not part of this story' }]);
    const b = await prisma.storyBookmark.upsert({
      where: { childId_storyId: { childId: child.id, storyId: story.id } },
      create: { childId: child.id, storyId: story.id, slideId },
      update: { slideId },
    });
    res.json({ bookmark: { storyId: b.storyId, slideId: b.slideId } });
  });

  r.delete('/:childId/bookmarks/:storyId', validate({ params: childStoryParams }), async (req, res) => {
    const child = await ownedChild(req);
    await prisma.storyBookmark.deleteMany({ where: { childId: child.id, storyId: req.valid.params.storyId } });
    res.status(204).end();
  });

  return r;
}
