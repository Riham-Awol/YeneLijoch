import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { validate } from '../../middleware/validate.js';
import { requireAdmin } from '../../middleware/auth.js';
import { ApiError } from '../../utils/ApiError.js';
import { paginate, paginationFields } from '../../lib/pagination.js';
import { env } from '../../config/env.js';
import { PERMISSIONS as P } from '../admin/permissions.js';
import { publicMedia, storeUpload } from './media.service.js';

const PURPOSES = ['STORY_COVER', 'SLIDE_ILLUSTRATION', 'CHARACTER_REFERENCE', 'NARRATION', 'VOCABULARY', 'ACTIVITY', 'GENERAL'];
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: Math.max(env.MAX_IMAGE_MB, env.MAX_AUDIO_MB) * 1024 * 1024, files: 1 } });

/** Any staff member who can write content can upload media. */
const canUpload = (req, _res, next) => {
  const p = req.admin.permissions;
  if (![P.STORIES_WRITE, P.CONTENT_WRITE, P.EDUCATION_MANAGE].some((x) => p.includes(x))) throw ApiError.forbidden();
  next();
};

/** /api/v1/admin/media */
export function mediaRoutes() {
  const r = Router();
  r.use(requireAdmin);

  r.post('/', canUpload, (req, res, next) =>
    upload.single('file')(req, res, (err) => {
      if (err?.code === 'LIMIT_FILE_SIZE') return next(new ApiError(413, 'PAYLOAD_TOO_LARGE', 'This file is too large'));
      if (err) return next(new ApiError(400, 'BAD_REQUEST', 'Upload failed'));
      next();
    }),
  async (req, res) => {
    if (!req.file) throw new ApiError(422, 'VALIDATION_ERROR', 'Some fields are invalid', [{ field: 'file', message: 'Choose a file to upload' }]);
    const purpose = z.enum(PURPOSES).safeParse(req.body.purpose || 'GENERAL');
    if (!purpose.success) throw new ApiError(422, 'VALIDATION_ERROR', 'Some fields are invalid', [{ field: 'purpose', message: 'Unknown purpose' }]);
    const asset = await storeUpload({ buffer: req.file.buffer, originalName: req.file.originalname, purpose: purpose.data, uploadedById: req.admin.id });
    res.status(201).json({ asset: publicMedia(asset) });
  });

  r.get('/', validate({ query: z.object({ ...paginationFields, purpose: z.enum(PURPOSES).optional(), kind: z.enum(['IMAGE', 'AUDIO']).optional() }) }), async (req, res) => {
    const f = req.valid.query;
    const page = await paginate(prisma, 'mediaAsset', { where: { archivedAt: null, ...(f.purpose ? { purpose: f.purpose } : {}), ...(f.kind ? { kind: f.kind } : {}) }, orderBy: { createdAt: 'desc' }, page: f.page, pageSize: f.pageSize });
    res.json({ ...page, items: page.items.map(publicMedia) });
  });

  r.get('/:id', validate({ params: z.object({ id: z.uuid() }) }), async (req, res) => {
    const m = await prisma.mediaAsset.findUnique({ where: { id: req.valid.params.id } });
    if (!m) throw ApiError.notFound('Media not found');
    res.json({ asset: publicMedia(m) });
  });

  r.post('/:id/archive', canUpload, validate({ params: z.object({ id: z.uuid() }) }), async (req, res) => {
    const m = await prisma.mediaAsset.update({ where: { id: req.valid.params.id }, data: { archivedAt: new Date() } });
    res.json({ asset: publicMedia(m) });
  });

  return r;
}
