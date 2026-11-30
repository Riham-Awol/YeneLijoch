import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { validate } from '../../middleware/validate.js';
import { requirePermission } from '../../middleware/auth.js';
import { ApiError } from '../../utils/ApiError.js';
import { paginate, paginationFields, boolParam } from '../../lib/pagination.js';
import { LANGS, changedLanguages, toTranslationMap, translationsSchema, writeTranslations, translationSearch } from '../../lib/i18n.js';
import { WORKFLOW_ACTIONS, backToDraftIfReviewed, reviewFields, transition } from '../../lib/workflow.js';
import { PERMISSIONS as P } from '../admin/permissions.js';
import { idParams } from './crudFactory.js';

const STATUSES = ['DRAFT', 'IN_REVIEW', 'APPROVED', 'PUBLISHED', 'ARCHIVED'];
const actionBody = z.object({ notes: z.string().trim().max(2000).optional() });
const actionParams = idParams.extend({ action: z.enum(WORKFLOW_ACTIONS) });
const sourceLinks = z.array(z.object({ sourceId: z.uuid(), citation: z.string().trim().max(255).nullable().optional() })).max(30);

async function assertSources(links) {
  if (!links?.length) return;
  const ids = [...new Set(links.map((l) => l.sourceId))];
  if (ids.length !== links.length) throw new ApiError(422, 'VALIDATION_ERROR', 'Some fields are invalid', [{ field: 'sources', message: 'A reference is listed twice' }]);
  const found = await prisma.culturalSource.count({ where: { id: { in: ids }, archivedAt: null } });
  if (found !== ids.length) throw new ApiError(422, 'VALIDATION_ERROR', 'Some fields are invalid', [{ field: 'sources', message: 'Unknown or archived reference' }]);
}

const sourceJson = (links) => links.map((l) => ({ sourceId: l.sourceId, citation: l.citation, title: l.source?.title, url: l.source?.url }));

/** Generic editorial routes (list, get, create, update, workflow actions). */
export function editorialRoutes(cfg) {
  const r = Router();
  const perm = { read: P.CONTENT_READ, write: P.CONTENT_WRITE, ...cfg.permissions };
  const listQuery = z.object({ ...paginationFields, q: z.string().trim().max(100).optional(), status: z.enum(STATUSES).optional(), ...cfg.filterSchema });

  const load = async (id) => {
    const row = await prisma[cfg.model].findUnique({ where: { id }, include: cfg.include });
    if (!row) throw ApiError.notFound(`${cfg.label} not found`);
    return row;
  };

  r.get('/', requirePermission(perm.read), validate({ query: listQuery }), async (req, res) => {
    const f = req.valid.query;
    const where = { ...(f.status ? { status: f.status } : { status: { not: 'ARCHIVED' } }), ...cfg.where(f) };
    const page = await paginate(prisma, cfg.model, { where, orderBy: { updatedAt: 'desc' }, include: cfg.include, page: f.page, pageSize: f.pageSize });
    res.json({ ...page, items: page.items.map(cfg.toJson) });
  });

  r.get('/:id', requirePermission(perm.read), validate({ params: idParams }), async (req, res) => res.json({ item: cfg.toJson(await load(req.valid.params.id)) }));

  r.post('/', requirePermission(perm.write), validate({ body: cfg.createSchema }), async (req, res) => {
    await cfg.validateInput(req.body, null);
    const id = await prisma.$transaction(async (tx) => {
      const row = await tx[cfg.model].create({ data: { ...cfg.data(req.body, true), createdById: req.admin.id, updatedById: req.admin.id } });
      await writeTranslations(tx, cfg.translationModel, cfg.parentKey, row.id, req.body.translations);
      await cfg.afterWrite(tx, row.id, req.body);
      return row.id;
    });
    res.status(201).json({ item: cfg.toJson(await load(id)) });
  });

  r.patch('/:id', requirePermission(perm.write), validate({ params: idParams, body: cfg.updateSchema }), async (req, res) => {
    const existing = await load(req.valid.params.id);
    if (existing.status === 'ARCHIVED') throw new ApiError(409, 'INVALID_STATUS', 'Restore this item before editing it');
    await cfg.validateInput(req.body, existing);
    // What needs re-review: other fields always mean cultural review; text only for the languages that changed.
    const textFields = Object.keys(Object.values(req.body.translations || {}).find(Boolean) || {});
    const changedLangs = req.body.translations ? changedLanguages(existing.translations, req.body.translations, textFields.length ? textFields : ['title']) : [];
    const otherChanges = Object.keys(req.body).some((k) => k !== 'translations');
    // For language-reviewed content, English is the reference text: changing it changes the fact itself.
    const needsCulturalReview = !cfg.languageReview || otherChanges || changedLangs.includes('en');
    await prisma.$transaction(async (tx) => {
      await tx[cfg.model].update({ where: { id: existing.id }, data: { ...cfg.data(req.body, false), ...(needsCulturalReview ? backToDraftIfReviewed(existing.status) : {}), updatedById: req.admin.id } });
      if (req.body.translations) {
        await writeTranslations(tx, cfg.translationModel, cfg.parentKey, existing.id, req.body.translations);
        // Edited language versions must be reviewed again by a Language Reviewer.
        if (cfg.languageReview && changedLangs.length) {
          await tx[cfg.translationModel].updateMany({ where: { [cfg.parentKey]: existing.id, language: { in: changedLangs } }, data: { status: 'DRAFT', reviewedAt: null, reviewedById: null } });
        }
      }
      await cfg.afterWrite(tx, existing.id, req.body);
    });
    const updated = await load(existing.id);
    if (!updated.translations.length) throw ApiError.badRequest('At least one language must remain');
    res.json({ item: cfg.toJson(updated) });
  });

  if (cfg.languageReview) {
    /** Language Reviewers approve or reject each language version separately. */
    r.post('/:id/languages/:lang/:decision', validate({ params: idParams.extend({ lang: z.enum(LANGS), decision: z.enum(['approve', 'reject']) }), body: actionBody }), async (req, res) => {
      if (!req.admin.permissions.includes(P.REVIEW_LANGUAGE)) throw ApiError.forbidden('You need the reviews:language permission');
      const existing = await load(req.valid.params.id);
      const t = existing.translations.find((x) => x.language === req.valid.params.lang);
      if (!t) throw ApiError.notFound('This language version does not exist');
      if (req.valid.params.decision === 'reject' && !req.body.notes?.trim()) throw new ApiError(422, 'VALIDATION_ERROR', 'Some fields are invalid', [{ field: 'notes', message: 'Explain what needs to change' }]);
      await prisma[cfg.translationModel].update({
        where: { id: t.id },
        data: { status: req.valid.params.decision === 'approve' ? 'APPROVED' : 'REJECTED', reviewedById: req.admin.id, reviewedAt: new Date(), reviewNotes: req.body.notes ?? null },
      });
      res.json({ item: cfg.toJson(await load(existing.id)) });
    });
  }

  r.post('/:id/:action', validate({ params: actionParams, body: actionBody }), async (req, res) => {
    const existing = await load(req.valid.params.id);
    const data = transition(existing, req.valid.params.action, req.admin, { notes: req.body.notes, kind: cfg.kind, validate: () => cfg.completeness(existing) });
    await prisma[cfg.model].update({ where: { id: existing.id }, data });
    res.json({ item: cfg.toJson(await load(existing.id)) });
  });

  return r;
}

/* ── Community profiles ────────────────────────────────────────────────── */
const profileText = { overview: z.string().trim().min(1, 'Overview is required').max(10000), greeting: z.string().trim().max(200).nullable().optional() };

export const profileRoutes = () =>
  editorialRoutes({
    label: 'Community profile',
    model: 'communityProfile',
    translationModel: 'communityProfileTranslation',
    parentKey: 'profileId',
    include: { translations: true, sources: { include: { source: true } }, community: { include: { translations: true } } },
    filterSchema: { communityId: z.uuid().optional(), isPlaceholder: boolParam },
    createSchema: z.object({ communityId: z.uuid('Choose a community'), isPlaceholder: z.boolean().default(false), translations: translationsSchema(profileText), sources: sourceLinks.default([]) }),
    updateSchema: z.object({ isPlaceholder: z.boolean().optional(), translations: translationsSchema(profileText, { requireOne: false }).optional(), sources: sourceLinks.optional() }),
    where: (f) => ({
      ...(f.communityId ? { communityId: f.communityId } : {}),
      ...(f.isPlaceholder !== undefined ? { isPlaceholder: f.isPlaceholder } : {}),
      ...(f.q ? { OR: [translationSearch('translations', ['overview'], f.q), { community: translationSearch('translations', ['name'], f.q) }] } : {}),
    }),
    async validateInput(input, existing) {
      if (!existing) {
        const community = await prisma.culturalCommunity.findUnique({ where: { id: input.communityId }, include: { profile: true } });
        if (!community) throw new ApiError(422, 'VALIDATION_ERROR', 'Some fields are invalid', [{ field: 'communityId', message: 'Community not found' }]);
        if (community.profile) throw new ApiError(409, 'PROFILE_EXISTS', 'This community already has a profile');
      }
      await assertSources(input.sources);
    },
    data: (input, creating) => ({ ...(creating ? { communityId: input.communityId } : {}), ...(input.isPlaceholder !== undefined ? { isPlaceholder: input.isPlaceholder } : {}) }),
    async afterWrite(tx, id, input) {
      if (!input.sources) return;
      await tx.profileSource.deleteMany({ where: { profileId: id } });
      if (input.sources.length) await tx.profileSource.createMany({ data: input.sources.map((s) => ({ profileId: id, sourceId: s.sourceId, citation: s.citation || null })) });
    },
    completeness(p) {
      const problems = [];
      if (!p.translations.length) problems.push('Add the overview in at least one language');
      if (!p.isPlaceholder && !p.sources.length) problems.push('Cite at least one reference (or mark the profile as a placeholder)');
      return problems;
    },
    toJson: (p) => ({
      id: p.id,
      communityId: p.communityId,
      community: p.community ? { id: p.community.id, slug: p.community.slug, translations: toTranslationMap(p.community.translations, ['name']) } : null,
      isPlaceholder: p.isPlaceholder,
      isSample: p.isSample,
      translations: toTranslationMap(p.translations, ['overview', 'greeting']),
      languages: LANGS.filter((l) => p.translations.some((t) => t.language === l)),
      sources: sourceJson(p.sources),
      ...reviewFields(p),
    }),
  });

/* ── Cultural facts ────────────────────────────────────────────────────── */
const factText = { title: z.string().trim().min(1, 'Title is required').max(160), body: z.string().trim().min(1, 'Text is required').max(2000) };
const age = z.coerce.number().int().min(2).max(12);

export const factRoutes = () =>
  editorialRoutes({
    label: 'Cultural fact',
    languageReview: true,
    model: 'culturalFact',
    translationModel: 'factTranslation',
    parentKey: 'factId',
    include: {
      translations: true,
      sources: { include: { source: true } },
      community: { include: { translations: true } },
      category: { include: { translations: true } },
    },
    filterSchema: { communityId: z.uuid().optional(), categoryId: z.uuid().optional(), isSample: boolParam },
    createSchema: z
      .object({ communityId: z.uuid().nullable().optional(), categoryId: z.uuid('Choose a category'), minAge: age.default(3), maxAge: age.default(10), translations: translationsSchema(factText), sources: sourceLinks.default([]) })
      .refine((v) => v.minAge <= v.maxAge, { path: ['maxAge'], message: 'Maximum age must be at least the minimum age' }),
    updateSchema: z
      .object({ communityId: z.uuid().nullable().optional(), categoryId: z.uuid().optional(), minAge: age.optional(), maxAge: age.optional(), translations: translationsSchema(factText, { requireOne: false }).optional(), sources: sourceLinks.optional() })
      .refine((v) => v.minAge === undefined || v.maxAge === undefined || v.minAge <= v.maxAge, { path: ['maxAge'], message: 'Maximum age must be at least the minimum age' }),
    where: (f) => ({
      ...(f.communityId ? { communityId: f.communityId } : {}),
      ...(f.categoryId ? { categoryId: f.categoryId } : {}),
      ...(f.isSample !== undefined ? { isSample: f.isSample } : {}),
      ...(f.q ? translationSearch('translations', ['title', 'body'], f.q) : {}),
    }),
    async validateInput(input, existing) {
      const problems = [];
      if (input.categoryId && !(await prisma.culturalCategory.findUnique({ where: { id: input.categoryId } }))) problems.push({ field: 'categoryId', message: 'Category not found' });
      if (input.communityId && !(await prisma.culturalCommunity.findUnique({ where: { id: input.communityId } }))) problems.push({ field: 'communityId', message: 'Community not found' });
      if (existing && (input.minAge ?? existing.minAge) > (input.maxAge ?? existing.maxAge)) problems.push({ field: 'maxAge', message: 'Maximum age must be at least the minimum age' });
      if (problems.length) throw new ApiError(422, 'VALIDATION_ERROR', 'Some fields are invalid', problems);
      await assertSources(input.sources);
    },
    data: (input) => Object.fromEntries(['communityId', 'categoryId', 'minAge', 'maxAge'].filter((k) => input[k] !== undefined).map((k) => [k, input[k]])),
    async afterWrite(tx, id, input) {
      if (!input.sources) return;
      await tx.factSource.deleteMany({ where: { factId: id } });
      if (input.sources.length) await tx.factSource.createMany({ data: input.sources.map((s) => ({ factId: id, sourceId: s.sourceId, citation: s.citation || null })) });
    },
    completeness(f) {
      const problems = [];
      if (!f.translations.length) problems.push('Add the fact in at least one language');
      if (!f.sources.length) problems.push('Cite at least one reference');
      return problems;
    },
    toJson: (f) => ({
      id: f.id,
      communityId: f.communityId,
      community: f.community ? { id: f.community.id, slug: f.community.slug, translations: toTranslationMap(f.community.translations, ['name']) } : null,
      categoryId: f.categoryId,
      category: f.category ? { id: f.category.id, slug: f.category.slug, translations: toTranslationMap(f.category.translations, ['name']) } : null,
      minAge: f.minAge,
      maxAge: f.maxAge,
      isSample: f.isSample,
      translations: toTranslationMap(f.translations, ['title', 'body']),
      languages: LANGS.filter((l) => f.translations.some((t) => t.language === l)),
      languageStatus: Object.fromEntries(LANGS.map((l) => [l, f.translations.find((t) => t.language === l)?.status ?? null])),
      sources: sourceJson(f.sources),
      ...reviewFields(f),
    }),
  });
