import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { validate } from '../../middleware/validate.js';
import { requirePermission } from '../../middleware/auth.js';
import { ApiError } from '../../utils/ApiError.js';
import { paginate, paginationFields, boolParam } from '../../lib/pagination.js';
import { writeTranslations } from '../../lib/i18n.js';

export const idParams = z.object({ id: z.uuid('Invalid id') });

/**
 * Builds list / get / create / update / archive / restore routes for a structural, soft-archived resource.
 *
 * cfg = {
 *   model, translationModel, parentKey,           Prisma names, e.g. 'region', 'regionTranslation', 'regionId'
 *   include,                                       Prisma include for reads
 *   toJson(row),                                   API shape
 *   createSchema, updateSchema, filterSchema,      Zod schemas
 *   where(filters),                                Prisma where from validated query
 *   orderBy,
 *   data(input, { creating }),                     scalar columns to write
 *   afterWrite?(tx, id, input),                    relations (links) to write
 *   validateInput?(input, existing)                async checks, throw ApiError
 *   readPermission, writePermission
 * }
 */
export function crudRoutes(cfg) {
  const r = Router();
  const listQuery = z.object({ ...paginationFields, q: z.string().trim().max(100).optional(), includeArchived: boolParam, ...(cfg.filterSchema || {}) });

  const load = async (id) => {
    const row = await prisma[cfg.model].findUnique({ where: { id }, include: cfg.include });
    if (!row) throw ApiError.notFound(`${cfg.label} not found`);
    return row;
  };

  r.get('/', requirePermission(cfg.readPermission), validate({ query: listQuery }), async (req, res) => {
    const f = req.valid.query;
    const where = { ...(f.includeArchived ? {} : { archivedAt: null }), ...cfg.where(f) };
    const page = await paginate(prisma, cfg.model, { where, orderBy: cfg.orderBy, include: cfg.include, page: f.page, pageSize: f.pageSize });
    res.json({ ...page, items: page.items.map(cfg.toJson) });
  });

  r.get('/:id', requirePermission(cfg.readPermission), validate({ params: idParams }), async (req, res) => {
    res.json({ item: cfg.toJson(await load(req.valid.params.id)) });
  });

  r.post('/', requirePermission(cfg.writePermission), validate({ body: cfg.createSchema }), async (req, res) => {
    const input = req.body;
    await cfg.validateInput?.(input, null);
    const id = await prisma.$transaction(async (tx) => {
      const row = await tx[cfg.model].create({ data: cfg.data(input, { creating: true }) });
      await writeTranslations(tx, cfg.translationModel, cfg.parentKey, row.id, input.translations);
      await cfg.afterWrite?.(tx, row.id, input);
      return row.id;
    });
    res.status(201).json({ item: cfg.toJson(await load(id)) });
  });

  r.patch('/:id', requirePermission(cfg.writePermission), validate({ params: idParams, body: cfg.updateSchema }), async (req, res) => {
    const existing = await load(req.valid.params.id);
    const input = req.body;
    await cfg.validateInput?.(input, existing);
    await prisma.$transaction(async (tx) => {
      const data = cfg.data(input, { creating: false });
      if (Object.keys(data).length) await tx[cfg.model].update({ where: { id: existing.id }, data });
      if (input.translations) await writeTranslations(tx, cfg.translationModel, cfg.parentKey, existing.id, input.translations);
      await cfg.afterWrite?.(tx, existing.id, input);
    });
    const updated = await load(existing.id);
    if (cfg.translationModel && !updated.translations.length) throw ApiError.badRequest('At least one language must remain');
    res.json({ item: cfg.toJson(updated) });
  });

  r.post('/:id/archive', requirePermission(cfg.writePermission), validate({ params: idParams }), async (req, res) => {
    const row = await load(req.valid.params.id);
    await prisma[cfg.model].update({ where: { id: row.id }, data: { archivedAt: new Date() } });
    res.json({ item: cfg.toJson(await load(row.id)) });
  });

  r.post('/:id/restore', requirePermission(cfg.writePermission), validate({ params: idParams }), async (req, res) => {
    const row = await load(req.valid.params.id);
    await prisma[cfg.model].update({ where: { id: row.id }, data: { archivedAt: null } });
    res.json({ item: cfg.toJson(await load(row.id)) });
  });

  return r;
}

/** Turns a body field that may be absent into a partial Prisma update. */
export const pick = (input, keys) => Object.fromEntries(keys.filter((k) => input[k] !== undefined).map((k) => [k, input[k]]));
