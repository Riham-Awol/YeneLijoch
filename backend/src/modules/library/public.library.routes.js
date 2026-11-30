import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { validate } from '../../middleware/validate.js';
import { requireParent } from '../../middleware/auth.js';
import { ApiError } from '../../utils/ApiError.js';
import { paginate, paginationFields } from '../../lib/pagination.js';
import { langSchema, localize, translationSearch } from '../../lib/i18n.js';

/*
 * Child-facing cultural library: /api/v1/library/*
 * Only PUBLISHED, non-archived content is ever returned.
 */

/** A community is visible when it is not archived and its profile is published. */
export const visibleCommunity = { archivedAt: null, profile: { is: { status: 'PUBLISHED' } } };
export const visibleFact = (age) => ({
  status: 'PUBLISHED',
  translations: { some: { status: 'APPROVED' } },
  category: { archivedAt: null },
  OR: [{ communityId: null }, { community: visibleCommunity }],
  ...(age ? { minAge: { lte: age }, maxAge: { gte: age } } : {}),
});

const baseQuery = { lang: langSchema.default('en'), age: z.coerce.number().int().min(2).max(12).optional() };
const idOrSlug = z.object({ key: z.string().trim().min(1).max(80) });
const whereKey = (key) => (/^[0-9a-f-]{36}$/i.test(key) ? { id: key } : { slug: key });

const name = (rows, lang) => localize(rows, lang, ['name'])?.name ?? null;

function regionsOf(community, lang) {
  const seen = new Map();
  for (const link of community.locations || []) {
    if (link.region.archivedAt) continue;
    const r = seen.get(link.regionId) || { id: link.regionId, slug: link.region.slug, name: name(link.region.translations, lang), locations: [] };
    if (link.location && !link.location.archivedAt) r.locations.push({ id: link.location.id, slug: link.location.slug, kind: link.location.kind, name: name(link.location.translations, lang) });
    seen.set(link.regionId, r);
  }
  return [...seen.values()];
}

const communityInclude = {
  translations: true,
  profile: { include: { translations: true } },
  locations: { orderBy: { position: 'asc' }, include: { region: { include: { translations: true } }, location: { include: { translations: true } } } },
  categories: { where: { category: { archivedAt: null } }, include: { category: { include: { translations: true } } } },
};

function communityCard(c, lang) {
  const t = localize(c.translations, lang, ['name', 'alternativeNames', 'summary']);
  return {
    id: c.id,
    slug: c.slug,
    name: t?.name,
    alternativeNames: t?.alternativeNames,
    summary: t?.summary,
    language: t?.language,
    isFallback: t?.isFallback ?? false,
    isPlaceholder: c.profile?.isPlaceholder ?? false,
    isSample: c.profile?.isSample ?? false,
    regions: regionsOf(c, lang).map(({ id, slug, name: n }) => ({ id, slug, name: n })),
  };
}

function categoryCard(c, lang, counts = {}) {
  const t = localize(c.translations, lang, ['name', 'description']);
  return { id: c.id, slug: c.slug, name: t?.name, description: t?.description, language: t?.language, iconKey: c.iconKey, colorHex: c.colorHex, sortOrder: c.sortOrder, ...counts };
}

function factCard(f, lang) {
  const t = localize(f.translations, lang, ['title', 'body']);
  return {
    id: f.id,
    title: t?.title,
    body: t?.body,
    language: t?.language,
    isFallback: t?.isFallback ?? false,
    isSample: f.isSample,
    minAge: f.minAge,
    maxAge: f.maxAge,
    category: f.category ? { id: f.category.id, slug: f.category.slug, name: name(f.category.translations, lang), iconKey: f.category.iconKey, colorHex: f.category.colorHex } : null,
    community: f.community ? { id: f.community.id, slug: f.community.slug, name: name(f.community.translations, lang) } : null,
    sources: (f.sources || []).map((s) => ({ title: s.source.title, url: s.source.url, citation: s.citation })),
  };
}

const factInclude = { translations: { where: { status: 'APPROVED' } }, category: { include: { translations: true } }, community: { include: { translations: true } }, sources: { include: { source: true } } };

async function categoryCounts(age) {
  const facts = await prisma.culturalFact.groupBy({ by: ['categoryId'], where: visibleFact(age), _count: { _all: true } });
  const links = await prisma.communityCategory.groupBy({ by: ['categoryId'], where: { community: visibleCommunity }, _count: { _all: true } });
  const out = {};
  for (const f of facts) out[f.categoryId] = { factCount: f._count._all, communityCount: 0 };
  for (const l of links) out[l.categoryId] = { factCount: out[l.categoryId]?.factCount ?? 0, communityCount: l._count._all };
  return out;
}

export function libraryRoutes() {
  const r = Router();
  r.use(requireParent);

  /** Home of the "Explore Ethiopia" page. */
  r.get('/explore', validate({ query: z.object(baseQuery) }), async (req, res) => {
    const { lang, age } = req.valid.query;
    const [communities, categories, regions, counts] = await Promise.all([
      prisma.culturalCommunity.findMany({ where: visibleCommunity, include: communityInclude, orderBy: [{ sortOrder: 'asc' }, { slug: 'asc' }] }),
      prisma.culturalCategory.findMany({ where: { archivedAt: null }, include: { translations: true }, orderBy: [{ sortOrder: 'asc' }, { slug: 'asc' }] }),
      prisma.region.findMany({
        where: { archivedAt: null, communityLinks: { some: { community: visibleCommunity } } },
        include: { translations: true },
        orderBy: { slug: 'asc' },
      }),
      categoryCounts(age),
    ]);
    res.json({
      communities: communities.map((c) => communityCard(c, lang)),
      categories: categories.map((c) => categoryCard(c, lang, counts[c.id] || { factCount: 0, communityCount: 0 })),
      regions: regions.map((rg) => ({ id: rg.id, slug: rg.slug, name: name(rg.translations, lang) })),
    });
  });

  r.get('/communities', validate({ query: z.object({ ...baseQuery, ...paginationFields, q: z.string().trim().max(100).optional(), regionId: z.uuid().optional(), categoryId: z.uuid().optional() }) }), async (req, res) => {
    const f = req.valid.query;
    const where = {
      AND: [
        visibleCommunity,
        f.q ? translationSearch('translations', ['name', 'alternativeNames', 'summary'], f.q) : {},
        f.regionId ? { locations: { some: { regionId: f.regionId } } } : {},
        f.categoryId ? { categories: { some: { categoryId: f.categoryId } } } : {},
      ],
    };
    const page = await paginate(prisma, 'culturalCommunity', { where, include: communityInclude, orderBy: [{ sortOrder: 'asc' }, { slug: 'asc' }], page: f.page, pageSize: f.pageSize });
    res.json({ ...page, items: page.items.map((c) => communityCard(c, f.lang)) });
  });

  r.get('/communities/:key', validate({ params: idOrSlug, query: z.object(baseQuery) }), async (req, res) => {
    const { lang, age } = req.valid.query;
    const c = await prisma.culturalCommunity.findFirst({ where: { ...whereKey(req.valid.params.key), ...visibleCommunity }, include: communityInclude });
    if (!c) throw ApiError.notFound('Community not found');

    const facts = await prisma.culturalFact.findMany({ where: { ...visibleFact(age), communityId: c.id }, include: factInclude, orderBy: { publishedAt: 'asc' } });
    const factCounts = facts.reduce((m, f) => ({ ...m, [f.categoryId]: (m[f.categoryId] || 0) + 1 }), {});
    const regionIds = c.locations.map((l) => l.regionId);
    const categoryIds = c.categories.map((x) => x.categoryId);
    const related = await prisma.culturalCommunity.findMany({
      where: { AND: [visibleCommunity, { id: { not: c.id } }, { OR: [{ locations: { some: { regionId: { in: regionIds } } } }, { categories: { some: { categoryId: { in: categoryIds } } } }] }] },
      include: communityInclude,
      take: 6,
      orderBy: [{ sortOrder: 'asc' }, { slug: 'asc' }],
    });
    const profile = localize(c.profile.translations, lang, ['overview', 'greeting']);

    res.json({
      community: {
        ...communityCard(c, lang),
        overview: profile?.overview ?? null,
        greeting: profile?.greeting ?? null,
        overviewLanguage: profile?.language ?? null,
        regions: regionsOf(c, lang),
        categories: c.categories
          .map((x) => x.category)
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((cat) => categoryCard(cat, lang, { factCount: factCounts[cat.id] || 0 })),
      },
      facts: facts.map((f) => factCard(f, lang)),
      related: related.map((x) => communityCard(x, lang)),
    });
  });

  r.get('/categories', validate({ query: z.object(baseQuery) }), async (req, res) => {
    const { lang, age } = req.valid.query;
    const [categories, counts] = await Promise.all([
      prisma.culturalCategory.findMany({ where: { archivedAt: null }, include: { translations: true }, orderBy: [{ sortOrder: 'asc' }, { slug: 'asc' }] }),
      categoryCounts(age),
    ]);
    res.json({ categories: categories.map((c) => categoryCard(c, lang, counts[c.id] || { factCount: 0, communityCount: 0 })) });
  });

  r.get('/categories/:key', validate({ params: idOrSlug, query: z.object({ ...baseQuery, communityId: z.uuid().optional() }) }), async (req, res) => {
    const { lang, age, communityId } = req.valid.query;
    const cat = await prisma.culturalCategory.findFirst({ where: { ...whereKey(req.valid.params.key), archivedAt: null }, include: { translations: true } });
    if (!cat) throw ApiError.notFound('Category not found');
    const [facts, communities] = await Promise.all([
      prisma.culturalFact.findMany({ where: { ...visibleFact(age), categoryId: cat.id, ...(communityId ? { communityId } : {}) }, include: factInclude, orderBy: { publishedAt: 'asc' } }),
      prisma.culturalCommunity.findMany({ where: { ...visibleCommunity, categories: { some: { categoryId: cat.id } } }, include: communityInclude, orderBy: [{ sortOrder: 'asc' }, { slug: 'asc' }] }),
    ]);
    res.json({ category: categoryCard(cat, lang), facts: facts.map((f) => factCard(f, lang)), communities: communities.map((c) => communityCard(c, lang)) });
  });

  r.get('/facts', validate({ query: z.object({ ...baseQuery, ...paginationFields, q: z.string().trim().max(100).optional(), communityId: z.uuid().optional(), categoryId: z.uuid().optional() }) }), async (req, res) => {
    const f = req.valid.query;
    const where = {
      AND: [visibleFact(f.age), f.q ? { translations: { some: { status: 'APPROVED', OR: [{ title: { contains: f.q } }, { body: { contains: f.q } }] } } } : {}, f.communityId ? { communityId: f.communityId } : {}, f.categoryId ? { categoryId: f.categoryId } : {}],
    };
    const page = await paginate(prisma, 'culturalFact', { where, include: factInclude, orderBy: { publishedAt: 'desc' }, page: f.page, pageSize: f.pageSize });
    res.json({ ...page, items: page.items.map((x) => factCard(x, f.lang)) });
  });

  /** One search box for the whole library. */
  r.get('/search', validate({ query: z.object({ ...baseQuery, q: z.string().trim().min(1, 'Type something to search').max(100) }) }), async (req, res) => {
    const { lang, age, q } = req.valid.query;
    const [communities, facts, categories] = await Promise.all([
      prisma.culturalCommunity.findMany({ where: { AND: [visibleCommunity, translationSearch('translations', ['name', 'alternativeNames', 'summary'], q)] }, include: communityInclude, take: 20 }),
      prisma.culturalFact.findMany({ where: { AND: [visibleFact(age), { translations: { some: { status: 'APPROVED', OR: [{ title: { contains: q } }, { body: { contains: q } }] } } }] }, include: factInclude, take: 30 }),
      prisma.culturalCategory.findMany({ where: { archivedAt: null, ...translationSearch('translations', ['name', 'description'], q) }, include: { translations: true }, take: 14 }),
    ]);
    res.json({ communities: communities.map((c) => communityCard(c, lang)), facts: facts.map((f) => factCard(f, lang)), categories: categories.map((c) => categoryCard(c, lang)) });
  });

  return r;
}
