import { Prisma } from '@prisma/client';
import { ApiError } from '../utils/ApiError.js';
import { isProd } from '../config/env.js';

export function notFound(req, _res, next) {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} does not exist`));
}

export function errorHandler(err, req, res, _next) {
  let error = err;

  if (err?.type === 'entity.parse.failed') error = ApiError.badRequest('Request body is not valid JSON');
  else if (err?.type === 'entity.too.large') error = new ApiError(413, 'PAYLOAD_TOO_LARGE', 'Request body is too large');
  else if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') error = ApiError.conflict('That value is already in use');
  else if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') error = ApiError.notFound();
  else if (err instanceof Prisma.PrismaClientInitializationError) error = new ApiError(503, 'SERVICE_UNAVAILABLE', 'Database is unavailable');

  if (!(error instanceof ApiError)) {
    req.log?.error({ err }, 'Unhandled error');
    error = new ApiError(500, 'INTERNAL_ERROR', isProd ? 'Something went wrong' : err?.message || 'Something went wrong');
  } else if (error.status >= 500) {
    req.log?.error({ err }, error.message);
  }

  if (error.headers) res.set(error.headers);
  res.status(error.status).json({
    error: { code: error.code, message: error.message, ...(error.details ? { details: error.details } : {}), requestId: req.id },
  });
}
