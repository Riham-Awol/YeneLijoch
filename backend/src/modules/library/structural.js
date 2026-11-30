import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import { PERMISSIONS as P } from '../admin/permissions.js';
import { slugify, slugSchema, toTranslationMap, translationSearch, translationsSchema } from '../../lib/i18n.js';
import { crudRoutes, pick } from './crudFactory.js';

const name = z.string().trim().min(1, 'Name is required').max(120);
const description = z.string().trim().max(5000).nullable().optional();
const nameDesc = translationsSchema({ name, description });
const partialNameDesc = translationsSchema({ name, description }, { requireOne: false });

/** Slug from the input, or derived from the English (or first) name. */
function slugFrom(input) {
  const t = input.translations || {};
  const base = input.slug || slugify((t.en || t.am || t.om || {}).name);
  if (!base || base.length < 2) {
    throw new ApiError(422, 'VALIDATION_ERROR', 'Some fields are invalid', [{ field: 'slug', message: 'Provide a slug (an English name is used automatically)' }]);
  }
  return base;
}

const searchSlugOr = (q, relation, fields) => (q ? { OR: [{ slug: { contains: q } }, translationSearch(relation, fields, q)] } : {});

/* ── Regions ───────────────────────────────────────────────────────────── */
export const regionRoutes = () =>
  crudRoutes({
    label: 'Region',
    model: 'region',
    translationModel: 'regionTranslation',
    parentKey: 'regionId',
    readPermission: P.CONTENT_READ,
    writePermission: P.CONTENT_MANAGE,
    include: { translations: true, _count: { select: { locations: true, communityLinks: true } } },
    orderBy: { slug: 'asc' },
    createSchema: z.object({ slug: slugSchema.optional(), translations: nameDesc }),
    updateSchema: z.object({ slug: slugSchema.optional(), translations: partialNameDesc.optional() }),
    where: (f) => searchSlugOr(f.q, 'translations', ['name']),
    data: (input, { creating }) => (creating ? { slug: slugFrom(input) } : pick(input, ['slug'])),
    toJson: (r) => ({
      id: r.id,
      slug: r.slug,
      archivedAt: r.archivedAt,
      translations: toTranslationMap(r.translations, ['name', 'description']),
      locationCount: r._count?.locations ?? 0,
      communityCount: r._count?.communityLinks ?? 0,
      updatedAt: r.updatedAt,
    }),
  });

/* ── Geographic locations ──────────────────────────────────────────────── */
const LOCATION_KINDS = ['CITY', 'TOWN', 'ZONE', 'AREA', 'LANDMARK', 'NATURAL_FEATURE'];
const coord = (min, max) => z.coerce.number().min(min).max(max).nullable().optional();

async function assertRegion(regionId) {
  if (!regionId) return;
  const region = await prisma.region.findUnique({ where: { id: regionId } });
  if (!region) throw new ApiError(422, 'VALIDATION_ERROR', 'Some fields are invalid', [{ field: 'regionId', message: 'Region not found' }]);
}

export const locationRoutes = () =>
  crudRoutes({
    label: 'Location',
    model: 'geographicLocation',
    translationModel: 'locationTranslation',
    parentKey: 'locationId',
    readPermission: P.CONTENT_READ,
    writePermission: P.CONTENT_MANAGE,
    include: { translations: true, region: { include: { translations: true } }, _count: { select: { communityLinks: true } } },
    orderBy: { slug: 'asc' },
    filterSchema: { regionId: z.uuid().optional(), kind: z.enum(LOCATION_KINDS).optional() },
    createSchema: z.object({ slug: slugSchema.optional(), regionId: z.uuid('Choose a region'), kind: z.enum(LOCATION_KINDS), latitude: coord(-90, 90), longitude: coord(-180, 180), translations: nameDesc }),
    updateSchema: z.object({ slug: slugSchema.optional(), regionId: z.uuid().optional(), kind: z.enum(LOCATION_KINDS).optional(), latitude: coord(-90, 90), longitude: coord(-180, 180), translations: partialNameDesc.optional() }),
    validateInput: (input) => assertRegion(input.regionId),
    where: (f) => ({ ...searchSlugOr(f.q, 'translations', ['name']), ...(f.regionId ? { regionId: f.regionId } : {}), ...(f.kind ? { kind: f.kind } : {}) }),
    data: (input, { creating }) => ({ ...(creating ? { slug: slugFrom(input) } : {}), ...pick(input, creating ? ['regionId', 'kind', 'latitude', 'longitude'] : ['slug', 'regionId', 'kind', 'latitude', 'longitude']) }),
    toJson: (l) => ({
      id: l.id,
      slug: l.slug,
      kind: l.kind,
      regionId: l.regionId,
      region: l.region ? { id: l.region.id, slug: l.region.slug, translations: toTranslationMap(l.region.translations, ['name']) } : null,
      latitude: l.latitude === null ? null : Number(l.latitude),
      longitude: l.longitude === null ? null : Number(l.longitude),
      archivedAt: l.archivedAt,
      translations: toTranslationMap(l.translations, ['name', 'description']),
      communityCount: l._count?.communityLinks ?? 0,
      updatedAt: l.updatedAt,
    }),
  });

/* ── Categories ────────────────────────────────────────────────────────── */
const colorHex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a colour like #1F8A5B');
const iconKey = z.string().trim().min(1).max(40).regex(/^[a-z0-9_]+$/, 'Icon key: lowercase letters, numbers, underscores');

export const categoryRoutes = () =>
  crudRoutes({
    label: 'Category',
    model: 'culturalCategory',
    translationModel: 'categoryTranslation',
    parentKey: 'categoryId',
    readPermission: P.CONTENT_READ,
    writePermission: P.CONTENT_MANAGE,
    include: { translations: true, _count: { select: { facts: true, communityLinks: true } } },
    orderBy: [{ sortOrder: 'asc' }, { slug: 'asc' }],
    createSchema: z.object({ slug: slugSchema.optional(), sortOrder: z.coerce.number().int().min(0).max(1000).default(0), iconKey, colorHex, translations: nameDesc }),
    updateSchema: z.object({ slug: slugSchema.optional(), sortOrder: z.coerce.number().int().min(0).max(1000).optional(), iconKey: iconKey.optional(), colorHex: colorHex.optional(), translations: partialNameDesc.optional() }),
    where: (f) => searchSlugOr(f.q, 'translations', ['name', 'description']),
    data: (input, { creating }) => ({ ...(creating ? { slug: slugFrom(input) } : {}), ...pick(input, creating ? ['sortOrder', 'iconKey', 'colorHex'] : ['slug', 'sortOrder', 'iconKey', 'colorHex']) }),
    toJson: (c) => ({
      id: c.id,
      slug: c.slug,
      sortOrder: c.sortOrder,
      iconKey: c.iconKey,
      colorHex: c.colorHex,
      archivedAt: c.archivedAt,
      translations: toTranslationMap(c.translations, ['name', 'description']),
      factCount: c._count?.facts ?? 0,
      communityCount: c._count?.communityLinks ?? 0,
      updatedAt: c.updatedAt,
    }),
  });

/* ── Communities ───────────────────────────────────────────────────────── */
const communityText = {
  name,
  alternativeNames: z.string().trim().max(255).nullable().optional(),
  summary: z.string().trim().max(5000).nullable().optional(),
};
const communityLink = z.object({ regionId: z.uuid('Choose a region'), locationId: z.uuid().nullable().optional(), note: z.string().trim().max(255).nullable().optional() });

async function validateCommunity(input) {
  if (input.locations) {
    const regionIds = [...new Set(input.locations.map((l) => l.regionId))];
    const locationIds = input.locations.map((l) => l.locationId).filter(Boolean);
    const [regions, locations] = await Promise.all([
      prisma.region.findMany({ where: { id: { in: regionIds } }, select: { id: true } }),
      prisma.geographicLocation.findMany({ where: { id: { in: locationIds } }, select: { id: true, regionId: true } }),
    ]);
    const problems = [];
    input.locations.forEach((l, i) => {
      if (!regions.some((r) => r.id === l.regionId)) problems.push({ field: `locations.${i}.regionId`, message: 'Region not found' });
      if (l.locationId) {
        const loc = locations.find((x) => x.id === l.locationId);
        if (!loc) problems.push({ field: `locations.${i}.locationId`, message: 'Location not found' });
        else if (loc.regionId !== l.regionId) problems.push({ field: `locations.${i}.locationId`, message: 'This location is in a different region' });
      }
    });
    const keys = input.locations.map((l) => `${l.regionId}|${l.locationId || ''}`);
    if (new Set(keys).size !== keys.length) problems.push({ field: 'locations', message: 'The same place is listed twice' });
    if (problems.length) throw new ApiError(422, 'VALIDATION_ERROR', 'Some fields are invalid', problems);
  }
  if (input.categoryIds?.length) {
    const found = await prisma.culturalCategory.count({ where: { id: { in: input.categoryIds } } });
    if (found !== new Set(input.categoryIds).size) throw new ApiError(422, 'VALIDATION_ERROR', 'Some fields are invalid', [{ field: 'categoryIds', message: 'Unknown category' }]);
  }
}

export const communityInclude = {
  translations: true,
  locations: { orderBy: { position: 'asc' }, include: { region: { include: { translations: true } }, location: { include: { translations: true } } } },
  categories: { include: { category: { include: { translations: true } } } },
  profile: { select: { id: true, status: true, isPlaceholder: true, isSample: true } },
  _count: { select: { facts: true } },
};

export const communityRoutes = () =>
  crudRoutes({
    label: 'Community',
    model: 'culturalCommunity',
    translationModel: 'communityTranslation',
    parentKey: 'communityId',
    readPermission: P.CONTENT_READ,
    writePermission: P.CONTENT_MANAGE,
    include: communityInclude,
    orderBy: [{ sortOrder: 'asc' }, { slug: 'asc' }],
    filterSchema: { regionId: z.uuid().optional(), locationId: z.uuid().optional(), categoryId: z.uuid().optional() },
    createSchema: z.object({
      slug: slugSchema.optional(),
      sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
      translations: translationsSchema(communityText),
      locations: z.array(communityLink).max(50).default([]),
      categoryIds: z.array(z.uuid()).max(50).default([]),
    }),
    updateSchema: z.object({
      slug: slugSchema.optional(),
      sortOrder: z.coerce.number().int().min(0).max(1000).optional(),
      translations: translationsSchema(communityText, { requireOne: false }).optional(),
      locations: z.array(communityLink).max(50).optional(),
      categoryIds: z.array(z.uuid()).max(50).optional(),
    }),
    validateInput: validateCommunity,
    where: (f) => ({
      ...searchSlugOr(f.q, 'translations', ['name', 'alternativeNames']),
      ...(f.regionId ? { locations: { some: { regionId: f.regionId } } } : {}),
      ...(f.locationId ? { locations: { some: { locationId: f.locationId } } } : {}),
      ...(f.categoryId ? { categories: { some: { categoryId: f.categoryId } } } : {}),
    }),
    data: (input, { creating }) => ({ ...(creating ? { slug: slugFrom(input) } : {}), ...pick(input, creating ? ['sortOrder'] : ['slug', 'sortOrder']) }),
    afterWrite: async (tx, id, input) => {
      if (input.locations) {
        await tx.communityLocation.deleteMany({ where: { communityId: id } });
        if (input.locations.length) await tx.communityLocation.createMany({ data: input.locations.map((l, position) => ({ communityId: id, regionId: l.regionId, locationId: l.locationId || null, note: l.note || null, position })) });
      }
      if (input.categoryIds) {
        await tx.communityCategory.deleteMany({ where: { communityId: id } });
        if (input.categoryIds.length) await tx.communityCategory.createMany({ data: [...new Set(input.categoryIds)].map((categoryId) => ({ communityId: id, categoryId })) });
      }
    },
    toJson: communityJson,
  });

export function communityJson(c) {
  return {
    id: c.id,
    slug: c.slug,
    sortOrder: c.sortOrder,
    archivedAt: c.archivedAt,
    translations: toTranslationMap(c.translations, ['name', 'alternativeNames', 'summary']),
    locations: (c.locations || []).map((l) => ({
      id: l.id,
      regionId: l.regionId,
      region: l.region ? { id: l.region.id, slug: l.region.slug, translations: toTranslationMap(l.region.translations, ['name']) } : null,
      locationId: l.locationId,
      location: l.location ? { id: l.location.id, slug: l.location.slug, kind: l.location.kind, translations: toTranslationMap(l.location.translations, ['name']) } : null,
      note: l.note,
    })),
    categories: (c.categories || []).map((cc) => ({ id: cc.category.id, slug: cc.category.slug, translations: toTranslationMap(cc.category.translations, ['name']) })),
    profile: c.profile ?? null,
    factCount: c._count?.facts ?? 0,
    updatedAt: c.updatedAt,
  };
}

/* ── Sources (references) ──────────────────────────────────────────────── */
const SOURCE_TYPES = ['BOOK', 'ARTICLE', 'WEBSITE', 'INTERVIEW', 'MUSEUM', 'ARCHIVE', 'OTHER'];
const sourceFields = {
  title: z.string().trim().min(2, 'Title is required').max(300),
  author: z.string().trim().max(200).nullable().optional(),
  publisher: z.string().trim().max(200).nullable().optional(),
  url: z.url('Enter a full URL starting with https://').max(500).nullable().optional(),
  publishedYear: z.coerce.number().int().min(1000).max(2100).nullable().optional(),
  sourceType: z.enum(SOURCE_TYPES).default('OTHER'),
  accessedAt: z.iso.date('Use YYYY-MM-DD').nullable().optional(),
  notes: z.string().trim().max(5000).nullable().optional(),
};
const sourceData = (input) => {
  const d = pick(input, ['title', 'author', 'publisher', 'url', 'publishedYear', 'sourceType', 'notes']);
  if (input.accessedAt !== undefined) d.accessedAt = input.accessedAt ? new Date(input.accessedAt) : null;
  return d;
};

export const sourceRoutes = () =>
  crudRoutes({
    label: 'Reference',
    model: 'culturalSource',
    readPermission: P.CONTENT_READ,
    writePermission: P.CONTENT_WRITE,
    include: { _count: { select: { facts: true, profiles: true } } },
    orderBy: { title: 'asc' },
    filterSchema: { sourceType: z.enum(SOURCE_TYPES).optional() },
    createSchema: z.object(sourceFields),
    updateSchema: z.object(Object.fromEntries(Object.entries(sourceFields).map(([k, v]) => [k, k === 'sourceType' ? z.enum(SOURCE_TYPES).optional() : v.optional()]))),
    where: (f) => ({
      ...(f.q ? { OR: [{ title: { contains: f.q } }, { author: { contains: f.q } }, { publisher: { contains: f.q } }, { url: { contains: f.q } }] } : {}),
      ...(f.sourceType ? { sourceType: f.sourceType } : {}),
    }),
    data: (input) => sourceData(input),
    toJson: (s) => ({
      id: s.id,
      title: s.title,
      author: s.author,
      publisher: s.publisher,
      url: s.url,
      publishedYear: s.publishedYear,
      sourceType: s.sourceType,
      accessedAt: s.accessedAt ? s.accessedAt.toISOString().slice(0, 10) : null,
      notes: s.notes,
      archivedAt: s.archivedAt,
      usage: { facts: s._count?.facts ?? 0, profiles: s._count?.profiles ?? 0 },
      updatedAt: s.updatedAt,
    }),
  });
